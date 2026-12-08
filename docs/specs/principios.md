# Princípios do projeto

Regras que valem para todas as funcionalidades. Uma spec pode pedir exceção, desde que a justifique.

## Contexto

O freela original ([99Freelas #803144](https://www.99freelas.com.br/project/implementar-comparacao-de-jogadores-no-ultimate-team-803144)) pede a comparação de jogadores **dentro de um codebase existente** de um módulo "Ultimate Team" (catálogo de cartas, componentes de carta, Supabase multi-tenant). Como não temos acesso a esse código, este repositório:

- reconstrói o **mínimo** desse módulo (catálogo + componente de carta + dados no Supabase) como **base**, tratada como "código existente";
- implementa a **comparação** sobre essa base, seguindo à risca os requisitos e critérios do freela;
- mantém a comparação **desacoplada** da base, para ser portada ao repositório do cliente com o mínimo de atrito.

## Princípios

1. **Spec antes de código.** Ver [README](README.md).
2. **TypeScript estrito.** `strict: true`, sem `any` implícito, sem `@ts-ignore` sem justificativa em comentário. `npm run typecheck` e `npm run build` passam em todo PR.
3. **Lógica pura e testada.** Regras de negócio (ex.: quem é melhor em cada atributo, diferenças) ficam em funções puras, sem React, com testes unitários.
4. **Dados atrás de uma interface.** A UI nunca chama o Supabase direto: fala com um repositório (`CardRepository`). Há duas implementações: **mock** (padrão, roda sem nada configurado) e **Supabase** (ativada por variáveis de ambiente).
5. **Segurança no banco, não no cliente.** Isolamento entre tenants é garantido por **RLS** no Postgres. O cliente nunca filtra tenant "na mão" como única barreira.
6. **Mudanças mínimas na base.** A feature de comparação só toca o código da base onde é inevitável (o ponto de entrada no catálogo), espelhando o requisito "evitar alterações desnecessárias".
7. **shadcn/ui primeiro.** Componentes de UI vêm do shadcn/ui; componente próprio só quando não houver equivalente.
8. **Mobile e desktop.** Toda tela é verificada em 375 px e em 1280 px de largura.
9. **Acessível por padrão.** Cor nunca é o único sinal: destaque em verde/vermelho vem acompanhado de texto ou ícone (ex.: `+3`, `−3`). Tudo operável por teclado.
10. **Dados fictícios.** Nenhum nome, escudo, foto ou arte real de jogadores, clubes, ligas ou da EA/FIFA. Imagens são geradas (iniciais/avatares) ou placeholders.
11. **PR verificável.** Todo PR traz: o que mudou, IDs da spec atendidos, evidências visuais quando houver UI e passos para validar (ver template de PR).

## Stack

| Camada | Escolha |
| --- | --- |
| Build | Vite 8 |
| UI | React 19 + TypeScript 7 |
| Estilo/componentes | Tailwind CSS v4 + shadcn/ui (estilo radix-nova) |
| Rotas | React Router 8 (roteador de hash) |
| Dados | `@supabase/supabase-js` (modo Supabase) / dados em memória (modo mock) |
| Banco | Supabase (Postgres) com migrations versionadas em `supabase/migrations` |
| Testes | Vitest + Testing Library (unidade/componente), Playwright (E2E e capturas de tela) |
| Qualidade | oxlint, `tsc -b` (sem emissão), GitHub Actions rodando lint, typecheck, testes e build |
| Pacotes | npm |
