# Especificações

Este projeto segue **spec-driven development (SDD)**: nenhuma linha de código de produto entra sem uma especificação aprovada que a justifique.

## Fluxo

```
requisitos.md  →  design.md  →  tarefas.md  →  implementação (1 PR por tarefa)
   (o quê)          (como)       (em que ordem)
```

1. **Especificar.** Cada funcionalidade ganha uma pasta `NNN-nome/` com três documentos:
   - `requisitos.md`: o problema, os requisitos numerados (`RF-xx`, `RT-xx`) e os critérios de aceitação (`CA-xx`), escritos de forma verificável.
   - `design.md`: arquitetura, modelo de dados, contratos, decisões e alternativas descartadas.
   - `tarefas.md`: a quebra em tarefas pequenas, cada uma do tamanho de um PR, com os requisitos que atende e como verificar.
2. **Validar a spec.** A spec entra por PR próprio. O código só começa depois do merge.
3. **Implementar.** Cada tarefa vira uma branch `feat/NNN-tX-descricao` e um PR que cita os IDs que atende (ex.: `Atende: RF-04, CA-03`).
4. **Manter a spec viva.** Se a implementação revelar que a spec estava errada, a spec é corrigida **no mesmo PR**, com a mudança explicada na descrição.

## Índice

| Nº | Funcionalidade | Status |
| --- | --- | --- |
| — | [Princípios do projeto](principios.md) | Aprovado |
| 001 | [Comparador de jogadores](001-comparador-jogadores/requisitos.md) | Spec aprovada · implementação a iniciar |
