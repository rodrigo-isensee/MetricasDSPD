---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k584-frase-comum
commit: ce224f155aa3b41de36a4157ba1d259767d51eee
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA - K-584, frase comum do motivo de sem dado real no front (E1.552)

Escopo: o front no head real 2d886d8e (worktree `/home/rodrigoisensee/MetricasDSPD-wt/front-k584`; o `Revisar-sha` do brief, ce224f15, é o carimbo no back). `web/src/lib/fraseDoMotivo.ts` e os seis lugares que o usam (NumeroChave, TendenciaFluxo, TendenciaSustentacao, CartaoMetrica, O8 e O17 em `complementares`), Visão geral e exportar. Sem pronto nem e2e (ordem do brief). Carga de 1 minuto: ~4,0 na rodada de 40 arquivos, 6,6 a 7,8 nos mutantes (de 1 a 2 workers, rodadas curtas).

## Critério -> teste -> resultado

| Obrigação                                                                    | Evidência                                                                                                                                        | Fronteira protegida           | Resultado                                                             |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- | --------------------------------------------------------------------- |
| Cada um dos 10 motivos mostra a frase certa                                  | `fraseDoMotivo.test.ts` afirma o texto literal só de ALVOS e O17 e que O8 difere do cru; os outros testes usam `fraseDoMotivo(...)` como oráculo | texto de cada entrada do mapa | **falha parcial (A1)**: 7 dos 10 sem texto literal; mutante sobrevive |
| Motivo desconhecido cai na frase genérica                                    | `fraseDoMotivo.test.ts` "motivo fora do mapa"                                                                                                    | motivo fora do mapa           | ok                                                                    |
| `constructor` (e `toString`, `__proto__`, `hasOwnProperty`) caem na genérica | `fraseDoMotivo.test.ts` laço de 4 nomes                                                                                                          | protótipo de objeto           | ok (mutante Map -> objeto morre)                                      |
| Exportar leva a mesma frase                                                  | `exportar/modelo.test.ts` (usa `fraseDoMotivo`)                                                                                                  | exportar divergir da tela     | ok, mas pelo oráculo circular: não pega frase errada                  |
| Seis lugares usam a frase comum, sem texto técnico                           | `componentes.test.tsx` (resumo, ui), `complementares/ramos.test.tsx`, `visao-geral/ramos.test.tsx`, `painel-sem-dado-real.test.tsx`              | texto cru do servidor na tela | ok                                                                    |

## Execução

- `cd web && npx vitest run --maxWorkers=2 src/lib src/features/operacional/resumo src/components/ui/componentes.test.tsx src/features/complementares src/features/visao-geral src/features/exportar src/app/painel-sem-dado-real.test.tsx` -> rc=0: `Test Files  40 passed (40)`, `Tests  742 passed (742)`.
- Vermelho antes do verde: não rodado (`forge-testes` é do Forge; aqui o brief pediu só o vitest e o mutante).

## Mutação (cópia por `git archive` em `/tmp/claude-1000/tmp.7y9FiCoZFE`, `node_modules` por link; nada na worktree)

- M1, Map trocado por objeto (`Object.fromEntries` + `[motivo]`): MORREU. `fraseDoMotivo.test.ts`: `1 failed | 2 passed`; esperava a genérica e recebeu `[Function Object]`.
- M2, frase de `MOTIVO_FLUXOS_PROC_NAO_CARREGADOS` trocada pela de ALVOS: SOBREVIVEU. `vitest run --maxWorkers=2 src/lib src/features/exportar src/features/visao-geral src/features/complementares src/components/ui` -> `Test Files 42 passed`, `Tests 731 passed`.

## Specs de e2e que citam essas frases (para o lote)

- `e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts`: **vai quebrar**. Repete `FRASE_ESCALA` = "...ainda não está disponível; por isso este indicador não é calculado por prioridade." e a espera em `Motivo: ${FRASE_ESCALA}`; o mapa novo dá "A escala de prioridade (P1 a P5) dos chamados ainda não foi calculada na base." (A2).
- Outros que tratam motivo e devem rodar no lote: `sem-dado-real-099.spec.ts`, `bloqueio-sem-dado-065.spec.ts`, `o17-sistema-qa.spec.ts`, `tatico-011-lote2.spec.ts`, `motivo-nao-classificado-075-l5a.spec.ts`, `tests/resumo-equipe.spec.ts`, `tests/b12-fluxo.spec.ts`. Não rodei (fora do brief).

## Revalidação no head 3013dc22 (delta: só teste)

Delta desde 2d886d8: `web/src/lib/fraseDoMotivo.test.ts` e `e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts` (mais docs de review e QA); nenhum código de produção mudou.

- A1: `fraseDoMotivo.test.ts` agora afirma o texto literal das 10 entradas. `cd web && npx vitest run --maxWorkers=2 src/lib/fraseDoMotivo.test.ts` -> `Tests 13 passed (13)`.
- M2 refeito (cópia por `git archive` do head em `/tmp/claude-1000/tmp.ueVmiGXPJ6`, nada na worktree): frase de FLUXOS_PROC trocada pela de ALVOS -> MORREU: `FAIL ... FLUXOS_PROC_NAO_CARREGADOS mostra o texto literal esperado`, `Tests 1 failed | 12 passed (13)`.
- A2: `FRASE_ESCALA` do e2e k466 agora é "A escala de prioridade (P1 a P5) dos chamados ainda não foi calculada na base.", igual a `fraseDoMotivo.ts`. `E2E_API_URL=http://127.0.0.1:3199 pnpm exec playwright test --project=chromium-api --workers=1 tests-api/visao-geral-sem-dado-real-k466.spec.ts` -> `2 passed (7.7s)` (1280x800 e 375x667, axe incluso).
  Ambiente: sem Postgres nem `com-api-mock.sh` na sessão; usei um stub HTTP mínimo só de `/api/v1/referencia`. A spec simula a Visão geral por `page.route`, então a frase verificada é a do front real. Playwright do `e2e/node_modules` do repositório principal, por link na cópia.
- Não rodado: os outros specs de e2e que tratam motivo (lista acima), que seguem para o lote.

## Achados

Nenhum aberto. A1 e A2 resolvidos.

## Bugs

- docs/qa/bugs/ não criado: sem defeito aberto.

## Resultado

Aprovado no head 3013dc22: A1 e A2 resolvidos, mutante FLUXOS_PROC x ALVOS morto, e2e k466 verde.
