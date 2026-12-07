# 001 — Comparador de jogadores: requisitos

**Status:** aprovada (PR #1) · **Origem:** [99Freelas #803144](https://www.99freelas.com.br/project/implementar-comparacao-de-jogadores-no-ultimate-team-803144) · **Estimativa do freela:** 8–12 h (só a comparação; a base é custo extra deste repositório)

## Problema

Quem monta um elenco no Ultimate Team precisa decidir entre cartas: qual contratar, qual vender, qual escalar. Hoje o catálogo mostra uma carta por vez, e comparar exige memorizar números ou alternar entre telas.

## Objetivo

Permitir que o usuário compare **duas cartas lado a lado**, vendo de imediato quem é melhor em cada atributo e por quanto.

## Fora de escopo

- Comparar três ou mais cartas.
- Histórico de preços, química, estatísticas avançadas (sub-atributos).
- Salvar comparações no banco. (O link da comparação pode ser compartilhado, ver RF-09.)
- Telas de gestão de tenants, usuários ou cartas (cadastro/edição).
- Alterar a estrutura de tabelas da base para atender à comparação.

## Glossário

| Termo | Significado |
| --- | --- |
| **Jogador** | A pessoa (ex.: "Rafael Antunes"). Pode ter várias cartas. |
| **Carta** | Uma versão do jogador, com raridade, overall e atributos próprios (ex.: Ouro, Herói). É o que se compara. |
| **Atributos de face** | Os seis atributos da carta: Ritmo (PAC), Finalização (SHO), Passe (PAS), Drible (DRI), Defesa (DEF), Físico (PHY). |
| **Tenant** | Uma organização isolada. Cada usuário vê só as cartas dos tenants a que pertence. |
| **Base** | Catálogo e componente de carta que simulam o código existente do cliente. |

## Requisitos funcionais

### Base (simula o código existente)

- **RF-B1** — O catálogo lista as cartas do tenant ativo em grade, usando o componente de carta.
- **RF-B2** — O catálogo permite buscar cartas pelo nome do jogador.
- **RF-B3** — O componente de carta mostra foto, nome, overall, posição, nacionalidade, clube, raridade e os seis atributos de face, com visual que varia por raridade.

### Comparação (escopo do freela)

- **RF-01** — O catálogo tem a opção **"Comparar jogadores"**, que ativa o modo de seleção para comparação.
- **RF-02** — No modo de seleção, o usuário marca **até duas cartas** ao mesmo tempo. Com duas marcadas, as demais não podem ser marcadas até que uma seja desmarcada, e a interface diz por quê.
- **RF-03** — A mesma carta não pode ocupar as duas posições. **Duas cartas diferentes do mesmo jogador podem** ser comparadas.
- **RF-04** — A tela de comparação exibe, para cada carta: foto e carta, nome, overall, posição, nacionalidade, clube e liga, raridade e os seis atributos de face (PAC, SHO, PAS, DRI, DEF, PHY).
- **RF-05** — Em cada atributo numérico comparado (overall e os seis de face), o valor **maior** é destacado em **verde** e o **menor** em **vermelho**. Em caso de **empate**, os dois recebem um destaque **cinza neutro**, mais discreto que o verde e o vermelho.
- **RF-06** — Em cada atributo numérico comparado, a interface exibe a **diferença numérica**: cada lado mostra seu valor relativo ao outro (`+3` / `−3`); empate mostra `=`.
- **RF-07** — O usuário pode **remover** uma carta da comparação. A posição fica vazia, com um convite para escolher outra carta.
- **RF-08** — O usuário pode **substituir** uma carta da comparação por outra, escolhida numa busca dentro da própria tela de comparação, sem voltar ao catálogo.
- **RF-09** — A comparação tem um endereço próprio (URL) com as cartas escolhidas: recarregar a página ou abrir o link mantém a comparação.
- **RF-10** — A funcionalidade funciona em **celular** (a partir de 375 px de largura) e em **desktop**.

### Acesso e demonstração (MVP)

- **RF-11** — No modo Supabase, o acesso é como **convidado**: o botão "Entrar como convidado" cria uma sessão anônima, que só enxerga o tenant de demonstração. Não há cadastro nem login com e-mail neste MVP.
- **RF-12** — Existe uma **demonstração pública no GitHub Pages**, atualizada a cada merge na `main`.

## Requisitos técnicos

- **RT-01** — Usar componentes existentes do shadcn/ui.
- **RT-02** — Manter o padrão visual do Ultimate Team definido pela base (cores por raridade, tipografia da carta).
- **RT-03** — Reutilizar o componente de carta da base, sem duplicá-lo.
- **RT-04** — Ler os dados já disponíveis (Supabase ou mock) pelo `CardRepository`, sem consultas novas que exijam mudar o schema.
- **RT-05** — Respeitar as regras de acesso e o isolamento entre tenants: uma carta de outro tenant não aparece no catálogo **nem** pode ser aberta na comparação, mesmo com o ID na URL.
- **RT-06** — Nenhuma alteração na estrutura do banco motivada pela comparação.
- **RT-07** — Responsivo e compatível com TypeScript estrito; `build` e `tsc --noEmit` passam.

## Critérios de aceitação

Cada critério é verificável e será coberto por teste automatizado (unidade, componente ou E2E), indicado em [tarefas.md](tarefas.md).

| ID | Critério | Requisitos |
| --- | --- | --- |
| **CA-01** | É possível selecionar duas cartas no catálogo e abrir a comparação. Uma terceira não pode ser selecionada enquanto houver duas. | RF-01, RF-02 |
| **CA-02** | Todos os campos de RF-04 aparecem corretamente para as duas cartas. | RF-04 |
| **CA-03** | As diferenças são calculadas automaticamente: para A = 85 e B = 82, A mostra `+3` em verde e B mostra `−3` em vermelho; para 80 × 80, ambos mostram `=` com destaque cinza neutro. | RF-05, RF-06 |
| **CA-04** | Duas cartas diferentes do mesmo jogador podem ser comparadas; a mesma carta duas vezes, não. | RF-03 |
| **CA-05** | É possível remover uma carta e substituir outra; os destaques e diferenças se atualizam na hora. | RF-07, RF-08 |
| **CA-06** | A interface funciona sem rolagem horizontal e com todos os controles utilizáveis em 375 px e em 1280 px. | RF-10 |
| **CA-07** | Recarregar a página de comparação mantém as mesmas cartas. IDs inválidos ou de outro tenant mostram a posição vazia com aviso, sem erro de tela. | RF-09, RT-05 |
| **CA-08** | Não há regressões: catálogo, busca e componente de carta seguem funcionando (testes da base continuam passando). | RF-B1–B3 |
| **CA-09** | O projeto passa em `lint`, `typecheck`, testes e `build` no CI. | RT-07 |
| **CA-10** | Com Supabase configurado, um convidado vê só as cartas do tenant de demonstração, e um usuário do tenant A não vê nem compara cartas do tenant B (teste de RLS). | RT-05, RF-11 |
| **CA-11** | A demonstração no GitHub Pages abre o catálogo e a comparação, inclusive por link direto para a comparação com cartas na URL. | RF-12 |

## Entrega (do freela)

O PR final da funcionalidade traz a implementação, **evidências visuais** (capturas em desktop e celular) e **instruções para validar**.
