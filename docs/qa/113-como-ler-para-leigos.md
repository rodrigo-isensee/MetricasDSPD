---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-amostra-pequena-l1
commit: b6a0eeb2aae3153969b2b6c3f2d3f243f55cdd19
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# QA: 113-como-ler-para-leigos (K-592 L1, contrato da amostra pequena)

Lote L1 do ADR 0039 (decisões 4a e 11a): só contrato (`packages/contratos`) e o ajuste de tipo do O8. Sem interface neste lote, então sem E2E nem acessibilidade.

## Achados

- A1 (recomendado) packages/metricas/src/businessmap/o8.test.ts:132 · nenhum teste fixa a forma do `estatistica` insuficiente do O8 (só status, n, minimo, janela); a igualdade ao de antes foi conferida por leitura e passou.

## Critério → teste → resultado

| Critério                                             | Teste                                                                                          | Fronteira protegida                                     | Resultado |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------- |
| insuficiente aceita com e sem `valor`, recusa n = 20 | contratos.test.ts "insuficiente aceita valor opcional..."                                      | n = 19 aceita, n = 20 recusa; valor malformado recusado | passou    |
| amostraPequenaSchema aceita 1 a 19, recusa 0 e 20    | "amostraPequenaSchema aceita n de PISO_AMOSTRA a 19..."                                        | 0, 1, 19, 20; sem `valor` recusa                        | passou    |
| piso 1 e limite 20                                   | "o piso é 1 e o limite do aviso segue 20"                                                      | constantes                                              | passou    |
| `pct` opcional na taxa                               | "taxa insuficiente aceita pct opcional" (o teste antigo sem pct segue verde)                   | com e sem pct                                           | passou    |
| `pct` opcional em pctDiasUteis                       | "pctDiasUteisSchema insuficiente aceita pct opcional"                                          | com e sem pct; bloqueios = 20 recusa                    | passou    |
| O8 insuficiente sai igual ao de antes                | `o8.ts` lido (objeto com os 4 campos que `estatistica()` já devolvia), suíte businessmap verde | n/a (ver A1)                                            | passou    |

## Cenários e resultado real

- `packages/contratos` (vitest, 2 workers, carga 2,0): 13 arquivos, 249 testes passaram.
- `packages/metricas/src/businessmap` (2 workers): 33 arquivos, 510 testes passaram.
- `pnpm -r run typecheck`: todos os pacotes "Done", sem erro.
- Mutantes (cópia por `git archive` em pasta de `mktemp -d`, worktree intocada):
  - M1 `PISO_AMOSTRA = 0`: morreu (2 falhas: "o piso é 1..." e "amostraPequenaSchema aceita n de PISO_AMOSTRA a 19...").
  - M2 `amostraPequenaSchema` com `.max(MINIMO_AMOSTRA)` (aceita n = 20): morreu (1 falha, "amostraPequenaSchema aceita n de PISO_AMOSTRA a 19...").
- Vermelho antes do verde (`forge-testes --vermelho`) e o check-run `bateria` do sha não foram rodados aqui; o brief pediu só os cenários locais.
- Sem bugs.
