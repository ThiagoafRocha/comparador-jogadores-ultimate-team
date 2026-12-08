# 001 — Comparador de jogadores: design

**Status:** aprovada (PR #1) · Requisitos: [requisitos.md](requisitos.md)

## Visão geral

```
┌──────────────── Base (simula o código do cliente) ────────────────┐
│  CatalogPage ──usa──▶ PlayerCard          CardRepository (interface)│
│      │                                     ├─ MockCardRepository    │
│      │ ponto de entrada (única mudança)    └─ SupabaseCardRepository│
└──────┼─────────────────────────────────────────────▲──────────────┘
       ▼                                             │
┌──────────────── Feature: src/features/compare ─────┼──────────────┐
│  CompareToggle + SelectionBar  ──▶  /comparar?a=…&b=…              │
│  ComparePage ──usa──▶ PlayerCard, CompareTable, CardPicker         │
│  useCompareSelection (estado na URL)                               │
│  compareCards() — lógica pura, sem React                           │
└────────────────────────────────────────────────────────────────────┘
```

A feature mora em `src/features/compare/` e depende da base só por três contratos: o tipo `Card`, o componente `PlayerCard` e o `CardRepository`. Para portar ao repositório do cliente, basta trocar esses três imports (RT-03, RT-04, princípio 6).

## Estrutura de pastas

```
src/
  app/                    # rotas, providers, layout
  components/ui/          # gerados pelo shadcn/ui
  domain/                 # tipos e regras puras (Card, Attribute…)
  data/
    card-repository.ts    # interface
    mock/                 # implementação em memória + seed fictício
    supabase/             # cliente e implementação Supabase
  features/
    catalog/              # base: CatalogPage, PlayerCard
    compare/              # feature: tudo da comparação
supabase/
  migrations/             # schema + RLS
  seed.sql                # dados fictícios, 2 tenants
e2e/                      # Playwright
```

## Modelo de domínio

```ts
type Position = 'GK' | 'CB' | 'LB' | 'RB' | 'CDM' | 'CM' | 'CAM' | 'LM' | 'RM' | 'LW' | 'RW' | 'ST';
type Rarity = 'bronze' | 'silver' | 'gold' | 'rare_gold' | 'hero' | 'icon';

type FaceStats = { pac: number; sho: number; pas: number; dri: number; def: number; phy: number };

interface Card {
  id: string;            // id da carta (o que se compara)
  playerId: string;      // id do jogador (várias cartas por jogador)
  playerName: string;
  imageUrl: string | null;
  overall: number;       // 1–99
  position: Position;
  nation: { name: string; code: string };   // code ISO-3166 alfa-2, p/ bandeira
  club: { name: string };
  league: { name: string };
  rarity: Rarity;
  stats: FaceStats;      // cada valor 1–99
}
```

Goleiros usam os mesmos seis rótulos (simplificação aceita: o freela lista só os seis atributos de face).

## Dados

### Repositório

```ts
interface CardRepository {
  listCards(params?: { search?: string }): Promise<Card[]>;   // só do tenant ativo
  getCardsByIds(ids: string[]): Promise<Card[]>;               // ignora ids inexistentes ou de outro tenant
}
```

`getCardsByIds` **não lança** para IDs inacessíveis: simplesmente não os retorna. A tela de comparação trata o ausente como posição vazia com aviso (CA-07). Isso não vaza se o ID existe em outro tenant.

A implementação é escolhida na inicialização: se `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` existem, usa Supabase; senão, mock. A tela mostra um selo discreto "Dados de demonstração" no modo mock.

### Schema Supabase (base — a feature não o altera)

```
tenants          (id uuid pk, name text, slug text unique, is_demo boolean default false)
                  -- índice único parcial: no máximo um tenant com is_demo = true
tenant_members   (tenant_id fk, user_id fk auth.users, role text, pk(tenant_id, user_id))
nations          (id uuid pk, name text, code char(2))
leagues          (id uuid pk, name text)
clubs            (id uuid pk, name text, league_id fk)
players          (id uuid pk, tenant_id fk, name text, nation_id fk)
cards            (id uuid pk, tenant_id fk, player_id fk, club_id fk,
                  rarity text check, overall smallint check 1–99, position text check,
                  pac, sho, pas, dri, def, phy smallint check 1–99,
                  image_url text null, created_at timestamptz)
```

- `nations`, `leagues`, `clubs`: dados de referência globais, leitura para `authenticated`.
- `players`, `cards`: por tenant. Índices em `cards(tenant_id)` e `players(tenant_id)`.
- View `card_details` (`security_invoker = true`) junta carta, jogador, nação, clube e liga no formato de `Card`, para uma consulta só. Com `security_invoker`, a RLS das tabelas de origem vale para quem consulta.

### RLS (isolamento entre tenants)

Função auxiliar `public.is_tenant_member(t uuid)` (`security definer`, `stable`, `search_path` fixo) que verifica `tenant_members` para `auth.uid()`.

| Tabela | Política |
| --- | --- |
| `tenants` | `select` se `is_tenant_member(id)` |
| `tenant_members` | `select` das próprias linhas (`user_id = auth.uid()`) |
| `players`, `cards` | `select` se `is_tenant_member(tenant_id)` |
| referência | `select` para `authenticated` |

Sem políticas de escrita: o app só lê. `anon` não lê nada.

**Tenant ativo:** o primeiro tenant do usuário (por nome). Troca de tenant está fora de escopo; um usuário com dois tenants veria as cartas de ambos pela RLS, então o repositório filtra também por `tenant_id` do tenant ativo. Esse filtro é conveniência de UI; a barreira de segurança é a RLS.

### Acesso como convidado (só no modo Supabase) — RF-11

- Sem sessão, o app mostra uma tela com o botão **"Entrar como convidado"**, que chama `supabase.auth.signInAnonymously()`. A sessão fica guardada no navegador; "Sair" encerra.
- Um gatilho em `auth.users` (`after insert`, `security definer`) inclui todo usuário com `is_anonymous = true` em `tenant_members` do tenant com `is_demo = true`, com papel `guest`. Assim o convidado entra pela **mesma RLS** de qualquer membro, sem política especial.
- O convidado só lê: não há políticas de escrita para ninguém.
- Configuração exigida no projeto Supabase: *Anonymous sign-ins* ativado. Recomendado: CAPTCHA (Turnstile/hCaptcha) e limite de taxa para sessões anônimas, para evitar abuso. Fica documentado no README; o CAPTCHA não entra neste MVP.
- Para CA-10, o `seed.sql` também cria dois usuários de teste (um no tenant de demonstração, outro no tenant B), usados só nos testes de RLS.
- No modo mock não há tela de acesso: o app abre direto no catálogo do tenant de demonstração.

### Dados fictícios

Seed com ~16 cartas em 2 tenants (um deles o de demonstração, com a maioria das cartas), cobrindo todas as raridades, posições variadas e **pelo menos um jogador com duas cartas** (ex.: versão Ouro e versão Herói) para CA-04. Imagens: avatar gerado com as iniciais sobre o fundo da raridade (sem fotos reais). Mock e `seed.sql` usam os mesmos dados, gerados de uma fonte única (`src/data/mock/seed-data.ts` → script que escreve `supabase/seed.sql`).

## Lógica de comparação (pura)

```ts
type CompareKey = 'overall' | keyof FaceStats;
type Side = 'a' | 'b';

interface AttributeComparison {
  key: CompareKey;
  a: number;
  b: number;
  diff: number;            // a - b
  better: Side | null;     // null = empate
}

function compareCards(a: Card, b: Card): AttributeComparison[];  // ordem: overall, pac, sho, pas, dri, def, phy
function formatDelta(own: number, other: number): string;        // "+3", "−3" (sinal de menos U+2212), "="
```

A UI deriva cor e texto só desses resultados: `better === side` → verde; `better` do outro lado → vermelho; `null` → cinza neutro nos dois lados (RF-05, RF-06). Com uma só carta, nenhuma comparação é calculada.

## Estado da seleção

A seleção vive na **URL**, fonte única de verdade (RF-09):

- Catálogo em modo comparação: `#/?comparar=1&a=<cardId>&b=<cardId>`
- Tela de comparação: `#/comparar?a=<cardId>&b=<cardId>`

As rotas usam *hash* (`createHashRouter`) porque o GitHub Pages não reescreve caminhos para o `index.html`: com hash, o link direto para a comparação funciona sem truques (CA-11).

Hook `useCompareSelection()` expõe `{ a, b, isFull, add(id), remove(side), replace(side, id), clear() }` sobre `useSearchParams`. Regras: `add` preenche a primeira posição vazia; ignora se cheio ou se o ID já está selecionado (RF-02, RF-03). Ao remover A com B preenchido, B **fica em B** (posições estáveis, para o usuário não perder a referência visual).

## Interface

### Catálogo — ponto de entrada (RF-01, RF-02)

- Botão **"Comparar jogadores"** (shadcn `Toggle`/`Button`) na barra do catálogo. Ativo: cada carta ganha uma caixa de seleção (`Checkbox`) no canto e o clique na carta passa a marcar/desmarcar.
- Com duas marcadas, as demais ficam desabilitadas, com `Tooltip` (desktop) e texto na barra (celular): "Remova uma carta para escolher outra".
- **Barra de seleção** fixa no rodapé: duas miniaturas (ou posições vazias), botão de remover em cada uma e **"Ver comparação"** (habilitado com duas). Em celular ocupa a largura toda.
- Sair do modo limpa a seleção.

### Tela de comparação (RF-04 a RF-08)

Desktop (≥ 768 px):

```
┌──────────────────────────────────────────────────────────┐
│ ← Catálogo                       Comparar jogadores      │
├───────────────┬──────────────────────┬───────────────────┤
│  [PlayerCard] │                      │  [PlayerCard]     │
│  Substituir · Remover               │ Substituir · Remover│
├───────────────┴──────────────────────┴───────────────────┤
│  Nome / Posição / Nacionalidade / Clube e liga / Raridade │  ← linhas informativas
├──────────────────────────────────────────────────────────┤
│   85  +3  │        Overall        │  −3  82              │  ← verde | rótulo | vermelho
│   91  +12 │      Ritmo (PAC)      │ −12  79              │
│   …                                                      │
└──────────────────────────────────────────────────────────┘
```

Celular (375 px): as duas cartas lado a lado em tamanho compacto (o `PlayerCard` ganha a variante `size="sm"`, aditiva, sem mudar o padrão), ações em menu (`DropdownMenu`) e, abaixo, a mesma tabela de três colunas, com o rótulo abreviado (PAC, SHO…) e o nome completo para leitores de tela.

- Destaque: fundo e texto verdes (melhor) e vermelhos (pior) com contraste AA, **mais** o delta com sinal (princípio 9). Empate: fundo cinza claro e texto em cinza médio, com `=`, visivelmente mais discreto que verde e vermelho.
- Tokens de cor próprios (`--compare-better`, `--compare-worse`, `--compare-tie`), para ajustar o tom num lugar só.
- Posição vazia: `Card` tracejado com "Escolher carta", que abre o seletor.
- **Seletor de carta** (`Dialog` no desktop, `Drawer` no celular, com `Command` para busca): lista as cartas do tenant, desabilita a que já está na outra posição, permite outra carta do mesmo jogador.
- ID inválido ou inacessível na URL: posição vazia + `Alert` "Carta não encontrada ou sem acesso".
- Carregamento: `Skeleton` nas posições.

### Componentes shadcn/ui previstos

`Button`, `Toggle`, `Checkbox`, `Card`, `Badge`, `Tooltip`, `Dialog`, `Drawer`, `Command`, `DropdownMenu`, `Alert`, `Skeleton`, `Input`, `Separator`.

## Testes

| Nível | Ferramenta | Cobre |
| --- | --- | --- |
| Unidade | Vitest | `compareCards`, `formatDelta`, regras do `useCompareSelection` (CA-03, CA-04) |
| Componente | Testing Library | Catálogo em modo seleção, tela de comparação, seletor (CA-01, CA-02, CA-05, CA-07) |
| E2E | Playwright, projetos `desktop` (1280×800) e `mobile` (375×812) | fluxo completo, ausência de rolagem horizontal, capturas para o PR (CA-01, CA-05, CA-06, CA-07) |
| Banco | SQL contra Supabase local (`supabase test db` / pgTAP) | RLS entre tenants e acesso do convidado (CA-10) |

O CI roda lint, typecheck, unidade/componente, build e E2E no modo mock. O teste de RLS roda localmente com Supabase CLI (exige Docker); no CI é opcional nesta fase.

## Decisões e alternativas

| Decisão | Alternativa descartada | Motivo |
| --- | --- | --- |
| Comparação em rota própria | Modal sobre o catálogo | URL compartilhável e recarregável (RF-09); melhor no celular |
| Estado na URL | Zustand/Context | Uma fonte de verdade, sobrevive a recarregar, sem dependência extra |
| Overall entra no destaque e no delta | Só os seis atributos | Validado no PR #1: é o número que mais pesa na decisão |
| Delta com sinal em cada lado | Coluna central com a diferença absoluta | Mais legível no celular e dá sinal além da cor |
| Empate em cinza neutro nos dois lados | Sem destaque / ambos verdes | Validado no PR #1: sinaliza o empate sem competir com verde e vermelho |
| Convidado via sessão anônima + gatilho de membership | Política RLS especial para anônimos | Validado no PR #1: o convidado passa pela mesma RLS de qualquer membro |
| GitHub Pages com rotas em hash | `BrowserRouter` + cópia do `index.html` para `404.html` | O Pages não tem reescrita de rotas; com hash o link direto funciona sem responder 404 |
| Repositório + mock | Exigir Supabase | Roda e testa sem configuração; CI simples |
| View `security_invoker` | RPC `security definer` | A RLS continua sendo aplicada a quem consulta |

## Demonstração no GitHub Pages — RF-12

- Endereço: **https://thiagoafrocha.github.io/comparador-jogadores-ultimate-team/**
- Workflow `deploy-pages.yml`: em todo push na `main`, roda o build e publica `dist/` com `actions/upload-pages-artifact` + `actions/deploy-pages`. O Pages do repositório usa a fonte "GitHub Actions".
- `vite.config.ts` define `base: '/comparador-jogadores-ultimate-team/'` no build de produção; assets e imagens usam caminhos relativos a esse `base`.
- Modo de dados da demo: **mock** por padrão. Se o repositório tiver as *variables* `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (a anon key é pública por natureza; a proteção é a RLS), o build usa Supabase com acesso de convidado. Nunca a `service_role`.
- A demo entra no ar já na T1 (página inicial) e evolui a cada merge, para você acompanhar.

## Decisões validadas no PR #1

1. **Overall** recebe destaque e delta, como os seis atributos.
2. **Acesso como convidado** (sessão anônima) no modo Supabase; sem login com e-mail neste MVP.
3. **Empate** em cinza neutro nos dois lados, mais discreto que verde e vermelho.
4. **Demonstração pública** no GitHub Pages.
