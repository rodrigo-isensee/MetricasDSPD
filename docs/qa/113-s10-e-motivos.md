---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-s10-e-motivos
commit: 7f1510a8
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA - S10 abre na prioridade com dado e frases dos motivos (113, E18.65)

Diff `4bcb89d..7f1510a` (1 commit; `sustentacao.tsx`, `fraseDoMotivo.ts` e dois testes). Sem PR: a suíte inteira fica para o CI do PR; não afirmo CI verde.

## Critério -> teste -> resultado

| Critério (decisão 40a e pedido) | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Sem filtro, S10 abre na primeira prioridade com dado (P1 vazia, P3 com 30) | `ramos.test.tsx` "S10 com P1 vazia abre na primeira prioridade..." | P1 com n=0 | passa; mutantes M1, M2 morrem |
| Linha-resumo explica que incidente raramente passa pela fila e traz o n por prioridade | mesmo teste (`resumo-S10`) | texto e n de cada prioridade | passa; M3, M4 morrem |
| Todas vazias: explicação da fila aparece e abre na primeira | ad hoc na cópia (não commitado) | todas com n=0 | passa; sem teste no branch (A1) |
| Troca de prioridade por teclado e leitor de tela | ad hoc: S10 abre na P2, ArrowRight vai à P3 (foco e aria-selected), ArrowLeft volta; `componentes.test.tsx` cobre setas, Home, End e a região aria-live do `SeletorLocal` (intocado no diff) | pontas, circulação | passa |
| Frase do motivo O22 (aguardando a carga) | `fraseDoMotivo.test.ts`, texto literal | n/a | passa; M6 morre |
| Frase do motivo O12 (responsabilidade do atraso) | `fraseDoMotivo.test.ts` "todo MOTIVO_ ... tem frase própria" (mínimo de 10 motivos afirmado) | export novo do contrato | passa; M5 morre |

## Execução

- `vitest run --maxWorkers=2 src/features/complementares/ramos.test.tsx src/lib/fraseDoMotivo.test.ts` na worktree: 2 arquivos, 57 testes passam.
- Vermelho antes do verde: o teste novo do S10 cai com a mudança revertida (M1, equivale ao código da base): FAIL em "S10 com P1 vazia abre na primeira prioridade com dado...". O `forge-testes --vermelho` não se aplica a este repositório; a prova foi a reversão na cópia.
- Mutação (cópia por git archive em pasta mktemp -d, 6 mutantes, todos mortos): M1 tira o find(n>0); M2 troca n>0 por n>99; M3 troca o texto da fila; M4 tira o n por prioridade; M5 tira a frase do O12; M6 troca a frase do O22.
- A frase do O12 cita "16/11/2026" fixo; o teste de varredura só exige frase própria, não o conteúdo. O conteúdo é decisão de texto, sem defeito.

## Achados

- A1 (recomendado) web/src/features/complementares/ramos.test.tsx:781 · falta teste commitado para S10 com todas as prioridades vazias (resumo aparece, abre na P1) e para a troca por teclado dentro do S10; o QA provou os dois numa cópia (passam). Vira cartão depois do merge.
