# 001 — Comparador de jogadores: tarefas

**Status:** aprovada (PR #1) · [Requisitos](requisitos.md) · [Design](design.md)

Cada tarefa é **um PR**, em branch `feat/001-tN-descricao`, aberto só depois do merge da anterior (salvo indicação). Todo PR passa no CI (lint, typecheck, testes, build) e segue o template de PR.

Legenda: ☐ a fazer · ◐ em PR · ☑ concluída

## Fase 0 — Fundação

### ☐ T1 · Scaffold do projeto
- Vite + React + TypeScript estrito, Tailwind v4, shadcn/ui inicializado, React Router, ESLint, Vitest + Testing Library, Playwright (projetos desktop e mobile).
- Scripts `dev`, `build`, `preview`, `lint`, `typecheck`, `test`, `test:e2e`.
- GitHub Actions: lint → typecheck → test → build → e2e.
- `.env.example` com as variáveis do Supabase (vazias).
- Rotas em hash (`createHashRouter`) e `base` do Vite para o Pages.
- Workflow `deploy-pages.yml` publicando no GitHub Pages a cada push na `main`; Pages do repositório configurado com fonte "GitHub Actions".
- **Verificar:** CI verde; `npm run dev` abre uma página inicial; após o merge, a demo responde em https://thiagoafrocha.github.io/comparador-jogadores-ultimate-team/.
- **Atende:** RT-07, RF-12, CA-09 (infra), CA-11 (infra)

## Fase 1 — Base (simula o código existente)

### ☐ T2 · Domínio, repositório e dados fictícios
- Tipos de `domain/` (design › Modelo de domínio).
- Interface `CardRepository` e `MockCardRepository` (busca por nome, `getCardsByIds` ignorando ausentes).
- `seed-data.ts`: ~16 cartas, 2 tenants, todas as raridades, um jogador com duas cartas.
- Seleção mock/Supabase por variáveis de ambiente (Supabase ainda como stub).
- **Testes:** unidade do repositório mock (busca, ids ausentes, isolamento por tenant no mock).
- **Atende:** RT-04, base de CA-04 e CA-07

### ☐ T3 · Supabase: schema, RLS e seed
- Migration com tabelas (incl. `tenants.is_demo`), checks, índices, view `card_details` (`security_invoker`), função `is_tenant_member`, políticas RLS e gatilho que associa usuários anônimos ao tenant de demonstração.
- Script que gera `supabase/seed.sql` a partir de `seed-data.ts` (tenant de demonstração + tenant B, 2 usuários de teste).
- `SupabaseCardRepository` + tela de acesso com "Entrar como convidado" e "Sair" (só no modo Supabase).
- Teste pgTAP: convidado lê só o tenant de demonstração; usuário do tenant A não lê cartas do tenant B; `anon` sem sessão não lê nada; ninguém escreve.
- README: como subir o Supabase local (`supabase start`), ativar *Anonymous sign-ins*, rodar os testes de banco e ligar a demo do Pages ao Supabase (variables do repositório).
- **Pode rodar em paralelo a T4** (não toca nos mesmos arquivos).
- **Atende:** RF-11, RT-04, RT-05, RT-06, CA-10

### ☐ T4 · Componente de carta e catálogo
- `PlayerCard` com visual por raridade, avatar por iniciais, variantes `size="md"` (padrão) e `size="sm"`.
- `CatalogPage` com grade responsiva e busca por nome; estados de carregamento e vazio.
- **Testes:** componente (`PlayerCard` mostra todos os campos; busca filtra); E2E de fumaça do catálogo.
- **Atende:** RF-B1, RF-B2, RF-B3, base de CA-08

## Fase 2 — Comparação (escopo do freela)

### ☐ T5 · Lógica de comparação
- `compareCards` e `formatDelta` em `features/compare/lib`, puros.
- **Testes:** maior/menor/empate (empate → `better: null`) em cada atributo; overall incluído; deltas `+3`, `−3`, `=`; mesmo jogador com cartas diferentes.
- **Atende:** RF-05, RF-06, CA-03 (lógica), CA-04 (lógica)

### ☐ T6 · Seleção no catálogo
- `useCompareSelection` sobre a URL (add, remove, replace, clear, posições estáveis).
- Botão "Comparar jogadores", caixas de seleção, bloqueio da terceira carta com explicação, barra de seleção e "Ver comparação".
- Única mudança na base: inserir o ponto de entrada no `CatalogPage`.
- **Testes:** unidade do hook; componente do modo seleção (2 no máximo, mesma carta não duplica, sair limpa).
- **Atende:** RF-01, RF-02, RF-03, RF-09, CA-01

### ☐ T7 · Tela de comparação
- Rota `#/comparar`, duas posições com `PlayerCard`, linhas informativas e tabela de atributos com destaque (verde, vermelho, cinza neutro no empate) e delta.
- Remover, substituir (seletor com busca: `Dialog`/`Drawer` + `Command`), posição vazia, ID inválido/inacessível com aviso, `Skeleton`.
- **Testes:** componente (todos os campos de RF-04; atualizar ao substituir/remover; ID inválido).
- **Atende:** RF-04, RF-05, RF-06, RF-07, RF-08, RF-09, RT-01, RT-02, RT-03, CA-02, CA-03, CA-05, CA-07

### ☐ T8 · Responsividade, E2E e entrega
- Ajustes de layout em 375 px e 1280 px; navegação por teclado e rótulos para leitores de tela.
- E2E Playwright do fluxo completo nos dois tamanhos, incluindo checagem de rolagem horizontal e abertura da comparação por link direto.
- Conferir a demo publicada no Pages (catálogo, comparação, link direto).
- Capturas de tela geradas pelo Playwright (catálogo em seleção, comparação, empate, posição vazia — desktop e celular) em `docs/evidencias/`.
- README: como rodar, como validar cada critério de aceitação, modos mock e Supabase.
- **Atende:** RF-10, CA-06, CA-08, CA-11 e o item "Entrega" dos requisitos

## Rastreabilidade

| Critério | Tarefas | Teste |
| --- | --- | --- |
| CA-01 | T6, T8 | componente + E2E |
| CA-02 | T7 | componente |
| CA-03 | T5, T7 | unidade + componente |
| CA-04 | T2, T5, T6 | unidade |
| CA-05 | T7, T8 | componente + E2E |
| CA-06 | T8 | E2E (2 tamanhos) |
| CA-07 | T2, T7, T8 | componente + E2E |
| CA-08 | T4, T8 | suíte da base |
| CA-09 | T1 | CI |
| CA-10 | T3 | pgTAP |
| CA-11 | T1, T8 | E2E (link direto) + conferência da demo |
