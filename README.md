# Comparador de Jogadores — Ultimate Team

Funcionalidade de **comparação de cartas de jogadores lado a lado**, no estilo Ultimate Team, construída com React, TypeScript, shadcn/ui e Supabase.

O projeto segue **spec-driven development**: toda mudança começa por uma especificação em [`docs/specs`](docs/specs/README.md), validada em Pull Request antes da implementação.

> Todos os jogadores, clubes e cartas usados aqui são fictícios.

## Demonstração

🔗 https://thiagoafrocha.github.io/comparador-jogadores-ultimate-team/ — publicada a cada merge na `main`.

## Status

🚧 Em implementação — ver o [plano de tarefas](docs/specs/001-comparador-jogadores/tarefas.md).

## Como rodar

Requer Node.js na versão de [`.nvmrc`](.nvmrc).

```bash
npm ci
npm run dev          # http://localhost:5173
```

Sem configuração, o app usa **dados de demonstração** (modo mock). Para usar o Supabase, copie `.env.example` para `.env.local` e preencha as variáveis (o modo Supabase chega na tarefa T3).

## Scripts

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Typecheck + build de produção em `dist/` (caminho base do GitHub Pages) |
| `npm run preview` | Serve o build em `http://localhost:4173/comparador-jogadores-ultimate-team/` |
| `npm run lint` | oxlint (falha com avisos) |
| `npm run typecheck` | TypeScript estrito, sem emitir arquivos |
| `npm test` | Testes de unidade e componente (Vitest) |
| `npm run test:e2e` | E2E com Playwright em desktop (1280 px) e celular (375 px). Na primeira vez: `npx playwright install chromium` |

## Rotas

As rotas usam hash (`/#/…`) para que links diretos funcionem no GitHub Pages.
