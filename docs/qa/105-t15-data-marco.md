---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feat/105-k412-k414-k415-porte
commit: e171fe25570d48c1ffb7dd72a0e9ea2ddfe0f64f
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# QA: data do T15 pela P-110-33 (E2.255)

parecer: aprovado. Delta `e171fe25` (3 arquivos: `criterios.ts`, `criterios.marco-zero.test.ts`, `docs/api/metricas.md`) confere com a P-110-33: o T15 conta a partir de 19/11, junto do marco zero, sem marcação nos gráficos; as demais métricas seguem a P-110-29 (`>=` marco marca). Sem PR e sem CI: não afirmo suíte inteira verde; só os testes abaixo, rodados um de cada vez na worktree (`TZ=UTC`). O e2e de métricas roda o assistente, não este parecer.

## Critério, teste e resultado
Sem `CA-n` de UX: as obrigações são a P-110-33, a P-110-29 e a T2.6.

| Obrigação | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| T15 de 19/11 não marca, com e sem a versão na lista | `criterios.marco-zero.test.ts` "a T15 de 19/11 faz parte do marco zero..." | verde | data igual ao marco, exceção nominal |
| Versão de 19/11 de outra métrica marca; a de 20/11 também | `criterios.marco-zero.test.ts` "versão de fixture de 19/11 de outra métrica marca..." | verde | `>=` no marco |
| Anterior ao marco não marca; no marco e depois marca; mistura em ordem | `criterios.marco-zero.test.ts` (outros 5) | verde (7/7) | antes do marco |
| Critério habilitador e T15 sem regressão | `criterios.habilitador.test.ts`, `t15.test.ts` | verde (3 e 4) | n/a |

## Provas executadas
Comando: `TZ=UTC pnpm exec vitest run <arquivo>` em `packages/metricas` da worktree, head `e171fe25`.

- `src/core/criterios.marco-zero.test.ts`: `Test Files 1 passed (1)`, `Tests 7 passed (7)`, rc=0.
- `src/core/criterios.habilitador.test.ts`: `Tests 3 passed (3)`, rc=0.
- `src/businessmap/t15.test.ts`: `Tests 4 passed (4)`, rc=0.

## Mutação (cópia em TMPDIR; a worktree não foi tocada)
Cópia de `packages/metricas` sem alterar a árvore do autor, com links para `node_modules`, `contratos` e `mock`. Rodados `criterios.marco-zero.test.ts` e `t15.test.ts`.

- M1, tirar a T15 de `VERSOES_DO_MARCO_ZERO` (`['criterio-2026-11-19-t15-tamanho-sprint']` vira `[]`): morreu. `× a T15 de 19/11 faz parte do marco zero e não marca (P-110-33)`, `AssertionError: expected [ { …(3) } ] to deeply equal []`, `Tests 1 failed | 10 passed (11)`, rc=1.
- M2, trocar `>= marco` por `> marco` no filtro: morreu em 3 testes. `versão no marco e depois do marco marca` (`expected [ 'depois' ] to deeply equal [ 'no-marco', 'depois' ]`), `mistura...` e `versão de fixture de 19/11 de outra métrica marca; a de 20/11 também` (`expected [ 'de-20' ] to deeply equal [ 'de-19', 'de-20' ]`), `Tests 3 failed | 8 passed (11)`, rc=1. A versão de 19/11 de outra métrica precisa marcar, e marca.

Duas tentativas anteriores de rodar a cópia falharam por carga (sem `tsconfig.base.json`, depois sem o pacote `contratos`): sem veredito, descartadas; os rc=1 acima vêm de asserção, não de carga.

## Observações
- Vermelho antes do verde do teste novo: M1 reproduz a base sem a exceção (a lista vazia equivale ao `>=` anterior) e o teste cai; vale como prova de vermelho, sem `forge-testes --vermelho` (pedido de projeto, não de controle do Forge).
- Limite: a lista nominal depende do id exato da versão; renomear o id sem atualizar a lista derruba o teste da T15 (o teste usa a constante `VERSAO_CRITERIO_T15_TAMANHO_SPRINT`), então a guarda é real.
