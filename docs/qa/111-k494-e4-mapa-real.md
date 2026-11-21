---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k494-e4-mapa-real
commit: 97d7554a375ddea57353da4fcc48ac1dc6e0bdf3
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# QA: 111-k494-e4-mapa-real (etapa E4.70)

Escopo: K-494, o E4 entra em `METRICAS_ORIGEM_REAL` e sai de `COM_EXTENSAO_MOCK`; head b905ff64, diff contra 63304172 (10 arquivos, 23 linhas: 2 de código, o restante teste, doc e changelog). API e cálculo iguais, sem versão de critério nova. Sem PR: a suíte inteira fica para o CI do PR; não afirmo CI verde. Sem pg e sem e2e, como pedido.

## Critério (E4.64, Q-9, Q-13, Q-13b) → teste → resultado

| Critério                                                            | Teste                                                                         | Fronteira protegida                      | Resultado |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------- | --------- |
| E4 é origem real, sem motivo de dado fictício                       | packages/contratos origem.test.ts (E4 é real pelas fatias do T3)              | mapa real: pertence ou não               | passou    |
| O conjunto real é exatamente a lista (E4 incluído, nada mais mudou) | origem.test.ts (lista exata) e qa-f6-painel.test.ts (reais e `T\|E` sem dado) | conjunto fechado, nenhuma métrica a mais | passou    |
| E4 sai do mock; E6, E8, O22, O26, T13, T14, S8 seguem mock          | cartoes.test.ts (catálogo e COM_EXTENSAO_MOCK)                                | permanência das demais no mock           | passou    |
| API devolve E4 calculado na base real, sem `x-estado-dado`          | painel-real-f6.test.ts (origens do mapa decidem)                              | origem real sem seed                     | passou    |
| Versão de critério L5 do E4 segue afetando só o E4                  | criterios.te-lotes.test.ts (L5)                                               | escopo da versão                         | passou    |

## Execução

- `packages/contratos`: `npx vitest run --maxWorkers=2`: 13 arquivos, 243 testes passaram.
- `server`: `npx vitest run tests/qa-f6-painel.test.ts tests/painel-real-f6.test.ts --maxWorkers=2`: 2 arquivos, 74 testes passaram.
- `forge-check docs` na worktree: rc=0 (só o aviso sobre a branch `forge/upgrade-0.47.12`, alheio a este pedido).

## Mutante (tirar o E4 do mapa real)

Removida a linha `'E4',` de `METRICAS_ORIGEM_REAL` em `packages/contratos/src/origem.ts` (1 deleção); arquivo restaurado depois, árvore limpa.

- contratos `origem.test.ts`: 2 falharam, 25 passaram (lista exata das reais e "E4 é real pelas fatias do T3").
- server `qa-f6-painel.test.ts`: 1 falhou, 5 passaram (conjunto exato das reais).

Mutante morto por 3 testes; sem sobrevivente. Não é pedido de controle do Forge, então sem `forge-mutante`.

## Provas

- PQ-1: `test -e .../packages/contratos/src/origem.ts`: existe.
- PQ-N: `forge-check docs`: rc=0.

## Revalidação (E4.73)

Head novo: 97d7554a375ddea57353da4fcc48ac1dc6e0bdf3 (o `commit:` do frontmatter passa a esse sha na gravação do assistente). Delta b905ff64..97d7554a (`forge-check parecer delta`): só `e2e/tests/complementares.spec.ts`, 1 linha: o E4 saiu do conjunto à mão `MOCK` (linha 8), o A1 do review E4.69. Código de produção igual; as outras listas do e2e já estavam certas.

- Execução: `E2E_PORTA=4395 E2E_SEM_ALT=1 pnpm exec playwright test tests/complementares.spec.ts` (direto, sem pronto, sem suite-unica, sem pg): 30 passed (1.1m).
- COMP-01 `/estrategico` (6 cartões, selo fictício só onde `status` é mock, axe AA) verde a 1280 e a 375 px, com o E4 fora dos fictícios. Conjunto MOCK agora: O22, O26, T13, T14, E6, E8, S8.
- Sem PR: a suíte inteira fica para o CI do PR; não afirmo CI verde. Parecer segue aprovado, sem bugs novos nem achados.
