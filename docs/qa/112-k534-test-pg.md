---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k534-test-pg-sem-env
commit: 3869405b7eb502c7844393059b5ec156138d27e8
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# QA: K-534, test:pg sem ler o .env

Escopo: `scripts/test-pg.sh` (diff contra a base 4e87eb65: o script e o texto da regra "Prova de banco" em `docs/engineering/praticas.md`). Provado pelo comportamento, sem o `.env` real, sem Postgres e sem `test:pg` real.

Obrigações testadas (regra "Prova de banco" do dono, pedido 112):

- O1: nenhum valor do `.env` chega ao compose nem ao processo dos testes.
- O2: com `PG_TESTE_URL` no ambiente, o compose não é chamado.
- O3: sem `PG_TESTE_URL`, o compose sobe e derruba com `--env-file /dev/null`, com senhas fixas do script.

## Método

Numa pasta temporária (`mktemp -d`) montei `scripts/test-pg.sh` (cópia do head), o `docker-compose.yml` real do head e um `.env` falso com nomes óbvios (`ENV_FALSO_*` em POSTGRES_PASSWORD, nove `DSPD_PWD_*`, WEBHOOK_BM_SEGREDO, PG_TESTE_URL, COMPOSE_PROJECT_NAME). Um `docker` de fachada no PATH registra os argumentos e, no `up`, troca `up ...` por `config` e chama o `/usr/bin/docker compose` real com os mesmos flags (a função `dc` do script, então); um `pnpm` de fachada registra `PG_TESTE_URL` e as variáveis `ENV_FALSO` que recebeu. Nenhum contêiner sobe. O harness fica em `/tmp/claude-1000/.../scratchpad/prova.sh` (fora do repositório).

## Critério → teste → resultado

| Critério | Teste                                                                                                              | Fronteira protegida                                                                                           | Resultado                                                                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| O1       | A: head, sem URL no ambiente, `.env` falso na pasta; `docker compose --env-file /dev/null config` pela função `dc` | `.env` presente na pasta (WEBHOOK_BM_SEGREDO e COMPOSE_PROJECT_NAME, que o script não exporta, são o canário) | passou: 0 ocorrências de `ENV_FALSO` no config e 0 no ambiente do pnpm; config com `coletor_dev`, `migrador_dev`, projeto `metricasdspd-teste-<id>` |
| O2       | B: head, `PG_TESTE_URL=postgres://ci_ambiente` no ambiente                                                         | caminho da CI                                                                                                 | passou: nenhuma chamada a docker; pnpm recebeu `postgres://ci_ambiente`                                                                             |
| O3       | A: argumentos registrados                                                                                          | `up` e `down`                                                                                                 | passou: `docker compose --env-file /dev/null up -d --wait postgres` e `... down -v --remove-orphans`; `PG_TESTE_URL` montada com `migrador_dev`     |
| Controle | base 4e87eb65 no mesmo harness                                                                                     | prova que o harness enxerga o vazamento                                                                       | passou (acusa): 14 ocorrências de `ENV_FALSO` no config, 10 no pnpm, URL com `ENV_FALSO_MIGRADOR`                                                   |

## Mutantes (cópias temporárias do script do head, mesmo harness)

| Mutante | Mudança                                                     | Acusado por                                                                         | Resultado |
| ------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------- |
| M1      | `dc()` sem `--env-file /dev/null`                           | A: 1 ocorrência de `ENV_FALSO` no config (WEBHOOK_BM_SEGREDO) e chamadas sem o flag | morreu    |
| M2      | volta a carga `[ -f .env ] && set -a && . ./.env && set +a` | A: pnpm recebeu 4 variáveis `ENV_FALSO` e `PG_TESTE_URL=postgres://ENV_FALSO_URL`   | morreu    |
| M3      | `if true` no lugar do teste de `PG_TESTE_URL`               | B: docker chamado com URL no ambiente                                               | morreu    |

## Resultado real

- Os três caminhos se comportam como a regra pede; nenhum bug.
- Limite da prova: a fachada executa `config`, não `up`; que o Postgres real inicializa com as senhas fixas depende do `test:pg` real (autorização do dono) e do job `banco` do pipeline, fora deste parecer.
- Suíte e e2e: sem PR; ficam para o CI do PR.

## Revalidação (delta eac9aced..5e038f5e)

Delta: scripts/test-pg.test.sh novo e ligado ao test:trava (package.json); server/tests/coleta-bm-sinal.pg.test.ts (filho com --import sem-env.mjs que anula process.loadEnvFile; a entrada coleta-businessmap.ts:20 chama de fato process.loadEnvFile); uma linha em praticas.md.

- O teste versionado cobre os dois casos do meu harness: sem PG_TESTE_URL (up e down com --env-file /dev/null, config do compose e ambiente do pnpm sem ENV_FALSO, URL com migrador_dev) e com PG_TESTE_URL (docker não chamado, URL repassada). Verde no head: `test-pg.test: ok`, rc=0.
- Mutantes via SCRIPT_SOB_TESTE, os mesmos M1 a M3: M1 (sem --env-file) morreu, 3 falhas; M2 (volta a carga do .env) morreu, 8 falhas; M3 (PG_TESTE_URL ignorada) morreu, 2 falhas. Nenhum sobrevivente.
- O teste do filho do coleta-bm-sinal não foi rodado (exige PG, fora do escopo); a leitura do diff confere o stub e o ponto de chamada.
- Suíte inteira e e2e: sem PR; ficam para o CI do PR.

## Revalidação 2 (delta 5e038f5e..8bd3c6bc)

Delta: stub compartilhado `server/tests/fixtures/sem-env.mjs` e helpers `sem-env.ts`; `ref-sync-tudo.pg.test.ts` com `NODE_OPTIONS=--import=<stub>` (o filho `ref-sync-apontamento` herda por `server/src/plataforma/job.ts:108`, `env: process.env`); `coleta-bm-sinal.pg.test.ts` passa a usar `importSemEnv`; varredura estática `varredura-env.ts` com `varredura-env.test.ts`; texto de `praticas.md:67`.

- `varredura-env.test.ts`: 8 testes passam (4 da varredura, 4 do mecanismo do stub, inclusive o neto: sem stub `valor-de-teste`, com `NODE_OPTIONS` do stub `nao-carregou`). `scripts/test-pg.test.sh`: `test-pg.test: ok`, rc=0.
- Mutantes numa cópia fora do repositório, com os 66 `*.pg.test.ts`: (a) sem `nodeOptionsSemEnv` no `ref-sync-tudo`: a varredura acusa `ref-sync-tudo.pg.test.ts -> src/entradas/ref-sync-apontamento.ts:19`; (b) sem `importSemEnv` no `coleta-bm-sinal`, uso e import removidos: acusa `coleta-businessmap.ts:20`. Mortos.
- Mutante que sobrevive: tirar só o uso `...importSemEnv` do `spawn` do `coleta-bm-sinal` e deixar o import. A varredura não acusa, porque `STUB` casa o nome em qualquer ponto do texto do teste, inclusive no `import`, e o leitor volta sem stub. Vira o A1.
- Limites que a varredura declara (regex estática, nome montado em tempo de execução) estão em `praticas.md:67`; o `test:pg` real não foi rodado, por ordem do brief.
- Suíte inteira e e2e: sem PR; ficam para o CI do PR.

## Revalidação 3 (delta 8bd3c6bc..3869405b)

Delta: `varredura-env.ts` (segue os imports relativos do próprio teste, cobra o stub por processo aberto e ignora linha de import), `varredura-env.test.ts` (+3 casos com mutante), `praticas.md:67` (limite só do nome de entrada montado em tempo de execução).

- `varredura-env.test.ts`: 11 testes passam (eram 8). `scripts/test-pg.test.sh`: `test-pg.test: ok`, rc=0.
- Mutante do A1 refeito numa cópia fora do repositório (66 `*.pg.test.ts`; tirado só o uso `...importSemEnv, ` do `spawn` do `coleta-bm-sinal`, import mantido): a varredura agora acusa `tests/coleta-bm-sinal.pg.test.ts` em `src/entradas/coleta-businessmap.ts:20`, sem stub. Morto; o A1 está resolvido.
- Os 3 casos novos (import do teste, por processo, só o import) guardam cada mudança da varredura; o terceiro aplica o mutante sobre o teste real.
- `test:pg` real não rodado, por ordem do brief. Suíte inteira e e2e: sem PR; ficam para o CI do PR.

## Provas

- PQ-1: `test -e /home/rodrigoisensee/MetricasDSPD-wt/k534-test-pg/scripts/test-pg.test.sh` · existe (rc=0).
- PQ-2: `forge-check docs` · rc=0 (só o aviso da branch forge/upgrade-0.47.13, alheio a este pedido).
