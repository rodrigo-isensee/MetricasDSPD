---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/112-k492-prettier-e2e
commit: efb699a88cf54ca81deb42ac0982ba6e4cdbb1e4
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA do K-492: formatação de e2e/ (classe N, sem mudança de comportamento)

Sem especificação de UX nem contrato novo. Diff contra a base `9084c835`: `package.json` (`format` e `format:check` passam a incluir `e2e`) e 56 arquivos de `e2e/` só reformatados. Sem PR: a suíte inteira fica para o CI do PR; não se afirma CI verde.

## Obrigação → teste → resultado

| Obrigação                                | Teste                                                                                                     | Fronteira protegida                         | Resultado                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `format:check` cobre `e2e` e passa       | `pnpm run format:check`                                                                                   | n/a                                         | verde: "All matched files use Prettier code style!"                                                                                                                                                                                                                                                                                     |
| Mudança só de formato, sem comportamento | cada um dos 56 arquivos: base passada pelo prettier == arquivo do head                                    | arquivo novo ou apagado (nenhum: todos `M`) | 51 idênticos em 1 passada; 5 (`perf/perf.spec.ts`, `tests-api/tatico-011-lote2.spec.ts`, `tests/intensivo-filtros.spec.ts`, `tests/intensivo-sistemico.spec.ts`, `tests/sustentacao-no-operacional.spec.ts`) idênticos em 2 passadas (a cadeia de métodos do prettier não é idempotente em 1 passada). Os 56 são saída pura do prettier |
| Lint e tipos do e2e seguem verdes        | eslint em `e2e`; `tsc --noEmit -p e2e/tsconfig.json`                                                      | n/a                                         | rc 0 e rc 0                                                                                                                                                                                                                                                                                                                             |
| Specs formatados ainda rodam             | playwright `--project=chromium --workers=1` em `shell`, `resumo-equipe`, `filtros` (carga < 4 na largada) | n/a                                         | 30 de 31 verdes; 1 falha (A1)                                                                                                                                                                                                                                                                                                           |

Vermelho antes do verde e mutação: não se aplicam (nenhum teste novo, nenhuma regra de código).

## Achados

- A1 (recomendado) e2e/tests/resumo-equipe.spec.ts:121 · CA-6 falha: "a semente tem de ter uma equipe com menos de 20 itens". Não vem do K-492 (arquivo só reformatado, equivalência provada acima); não rodei a base por carga alta. Confirmar no CI da develop; se cair lá, vira cartão.

## Resultado da execução

Worktree k492-prettier-e2e, head `efb699a8`, WSL, 1 worker. Nenhum bug novo registrado em docs/qa/bugs.
