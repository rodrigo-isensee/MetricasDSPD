---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k534-test-pg-sem-env
commit: 5b0973346a45d9a4862ce3ae912f695f78eb457f
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: test:pg sem o .env (K-534; E1.178, revalidações E1.185, E1.191, E1.199 e E1.211)

- Branch `fix/112-k534-test-pg-sem-env`, base `develop` em `4e87eb65`. Primeira rodada (E1.178) no head `eac9aced`: reprovado por A1 (`praticas.md:67`). Esta revalidação (E1.185) lê só o delta `eac9aced..5e038f5e`: `docs/engineering/praticas.md` (1 linha, a 67), `server/tests/coleta-bm-sinal.pg.test.ts` (+4 −2), `package.json` (`test:trava`) e `scripts/test-pg.test.sh` (novo, 71 linhas). Classe C (sensível da catraca: `scripts/test-pg.sh`, sem mudança neste delta).
- Revisor independente; sem test:pg real, sem suíte, sem pronto, sem banco, sem ler o `.env` real (a worktree não tem `.env`).

## O que conferi (delta eac9aced..5e038f5e)

- **Stub no spawn do `coleta-bm-sinal.pg.test.ts`.** Segue o padrão dos testes de entrada: o mesmo conteúdo (`process.loadEnvFile = () => undefined;`) gravado em pasta temporária e carregado por `--import` antes do `tsx`, como `server/tests/ref-sync-apontamento-entrada.test.ts:14-17` e `criterios-apontamento-entrada.test.ts:16-17`. A pasta é a `dir` do próprio teste, apagada no `afterAll` (linha 87). O A2 da primeira rodada (o filho herdava do `.env`) está resolvido para este teste.
- **Teste novo `scripts/test-pg.test.sh`, chamado no `test:trava`.** No head: `test-pg.test: ok`, rc=0. Falha sem a correção, provado em cópias fora da worktree (apagadas depois) pelo `SCRIPT_SOB_TESTE`: com o `scripts/test-pg.sh` da base `4e87eb65` (o que fazia `. ./.env`), 7 falhas, rc=1 (valores `ENV_FALSO` chegam ao `pnpm` e ao `compose config`); com o mutante que só tira `--env-file /dev/null` do `dc()`, 3 falhas, rc=1 (inclui `ENV_FALSO` no `compose config`). Cobre os dois caminhos (sem `PG_TESTE_URL`, sobe o descartável; com ela, não chama `docker`). `shellcheck scripts/test-pg.test.sh`: só SC2015 (info) na linha 71, inofensivo (o `echo` não falha).
- **A1 (texto de `praticas.md:67`) não está resolvido.** A frase nova restringe ao script e cita o leitor que existia, mas afirma em seguida que `ref-sync-tudo.ts` "e os filhos dela" não chamam `loadEnvFile`. É falso: o quarto passo de `server/src/entradas/ref-sync-tudo.ts:14` é a entrada `ref-sync-apontamento`, que faz `process.loadEnvFile` do `.env` da raiz em `server/src/entradas/ref-sync-apontamento.ts:19`; o filho é criado por `executarEntrada` (`server/src/plataforma/job.ts:108`, `--import tsx` sem stub, `env: process.env`), e `server/tests/ref-sync-tudo.pg.test.ts:26` sobe o `ref-sync-tudo` sem stub e afere os quatro passos (linha 65), então o leitor roda no `test:pg`. As demais entradas citadas conferem: `coleta.ts`, `preparar-versao.ts`, `reprojetar-*-ac.ts`, a `seed-cli.ts` e a fixture `job-sinal.ts` não chamam `loadEnvFile` nem importam entrada que chame (`grep` em `server/src`: `loadEnvFile` só em `src/entradas/`, 13 arquivos).
- `forge-check docs` rc=0 na worktree.
- Suíte: fica para o CI do PR (sem PR ainda).

## Revalidação 2 (E1.191, delta 5e038f5e..8bd3c6bc)

- Delta lido (`forge-check parecer delta`): `docs/engineering/praticas.md` (linha 67), `server/tests/coleta-bm-sinal.pg.test.ts`, `server/tests/fixtures/sem-env.mjs` (novo), `server/tests/ref-sync-tudo.pg.test.ts`, `server/tests/sem-env.ts` (novo), `server/tests/varredura-env.ts` (novo, 92 linhas) e `server/tests/varredura-env.test.ts` (novo). Nada fora do domínio do review.
- **A1 resolvido.** O leitor apontado está fechado: `ref-sync-tudo.pg.test.ts:24` põe `NODE_OPTIONS: nodeOptionsSemEnv` no ambiente mínimo do agregador, e `executarEntrada` repassa `env: process.env` ao passo (`job.ts:108`), então o stub chega ao `ref-sync-apontamento` (o teste "NODE_OPTIONS do stub vale no neto" prova o mecanismo com um `.env` falso). O `coleta-bm-sinal.pg.test.ts:105` passou a usar o stub versionado, sem arquivo temporário.
- **Lista de leitores conferida por leitura, além do diff.** `loadEnvFile` só existe em `src/entradas/` (13 arquivos; nenhum `dotenv` nem `--env-file` em `src`), e nenhum módulo fora de `src/entradas` importa de lá. Os `*.pg.test.ts` (66) que criam processo: `coleta-ac-sinal` e `coleta-ac-trava` (`coleta.ts`), `coleta-bm-sinal` (`coleta-businessmap.ts`, leitor, com stub), `reprojecao-trava` (os três `reprojetar-*-ac`), `preparar-versao` (`migrar` e `preparar-versao`, que roda `PASSOS_PREPARO` de `plataforma/db/vm-preparar.ts:15-22`, sem `ref-sync-apontamento`), `ref-sync-tudo` (`PASSOS_SEMANAIS`, `ref-sync-tudo.ts:11-14`; leitor só no quarto passo, com stub), `job` (`tests/fixtures/job-sinal.ts`, cujo `executarEntrada('filho')` usa costura própria) e `seed-recusa-real` (`seed-cli.ts`). Nenhum `*.pg.test.ts` importa entrada em processo. A lista de `praticas.md:67` (dois leitores, os demais sem leitura, `vm-preparar.ts:20` não alcançado) é completa e as linhas citadas conferem.
- **Teste de varredura falha sem o stub.** No head: `varredura-env.test.ts` 8/8. Numa cópia fora da worktree (apagada depois): sem o stub no `ref-sync-tudo.pg.test.ts`, 2 falhas, aponta `ref-sync-apontamento.ts:19 via ref-sync-tudo.ts`; sem o `importSemEnv` no `coleta-bm-sinal`, 1 falha, aponta `coleta-businessmap.ts:20`; leitor novo em `coleta.ts`, 1 falha, aponta os dois testes do `coleta`. `eslint` nos cinco arquivos de teste tocados: rc=0.
- **Limite da varredura maior que o texto diz (A2).** A varredura só parte das entradas citadas por caminho `.ts` ou por nome; os imports do próprio `*.pg.test.ts` não entram na fila. Sondas S1 e S2: a varredura fica verde. Hoje nenhum teste de banco importa leitor em processo, então não há leitura escapando; é cobertura futura, não defeito presente.
- Suíte e prova de banco: ficam para o CI do PR (sem PR ainda; `test:pg` não rodado, regra da prova de banco).

- Na revalidação 2 ficou o A2 (recomendado): `praticas.md:67` dizia que a varredura falha se um `*.pg.test.ts` alcançar leitura do `.env`, mas os imports do próprio teste não eram seguidos (sondas S1 e S2 abaixo, então verdes).

## Revalidação 3 (E1.199, delta 8bd3c6bc..3869405b)

- Delta lido (`forge-check parecer delta`): `docs/engineering/praticas.md` (linha 67), `server/tests/varredura-env.ts` e `server/tests/varredura-env.test.ts`. Nada fora do domínio do review.
- **A2 fechado no código.** `varredura-env.ts:123-126` põe os imports relativos do próprio teste na fila com stub falso. As sondas S1 e S2 agora acusam: import de `vm-preparar.js` numa cópia do `job.pg.test.ts` aponta `vm-preparar.ts:19` e `:20` sem stub; o helper `tests/ajuda-env.ts` importado aponta `tests/ajuda-env.ts:1` sem stub.
- **Os três casos novos falham na varredura antiga.** Cópia fora da worktree (apagada depois) com o `varredura-env.ts` de `8bd3c6bc` e o teste do head: 3 falhas (`mutante (import do teste)`, `mutante (por processo)`, `mutante (só o import)`), 8 passam. No head: `varredura-env.test.ts` 11/11. `eslint` nos dois arquivos: rc=0.
- **Sem falso positivo nos 66 `*.pg.test.ts` reais.** O caso `todo teste que alcança uma leitura do .env carrega o stub` varre os 66 do head e passa, com as duas leituras conhecidas achadas e com stub.
- **praticas.md:67 contra o código.** Confere: imports do teste seguidos e nunca com stub (`varredura-env.ts:111-126`); stub só importado não vale (`:87`); const do mesmo escopo, até 2 níveis (`:78-101`); os quatro mutantes citados existem no teste. Não confere "por processo, no mesmo comando" nem "só uma entrada aberta por nome montado fica fora": `inicioDe` (`varredura-env.ts:44-55`) corta o comando no `;` ou na `{` do corpo da função; sem `;` (o `.prettierrc` tem `semi: false`), o comando é o corpo inteiro do `it`, e o stub de um spawn cobre outro spawn do mesmo corpo (S3). O mutante `por processo` passa porque as duas entradas estão em funções separadas. Comentário no fim da linha também conta como stub (S4). Nenhum dos 66 testes reais tem dois processos no mesmo corpo com stub num só, então nada escapa hoje: recomendado, mesma classe do A2.
- Suíte e prova de banco: ficam para o CI do PR (sem PR ainda; `test:pg` não rodado, regra da prova de banco).

## Revalidação 4 (E1.211, volta de CI, delta 3869405b..5b097334)

- Delta lido (`forge-check parecer delta`): só `server/tests/fixtures/sem-env.mjs`, +1 linha (`import process from 'node:process'`); `1b3b78dc` só trouxe os pareceres. Nada fora do domínio do review.
- **Mesmo comportamento.** O import de `node:process` devolve o mesmo objeto global; a atribuição `process.loadEnvFile = () => undefined` segue igual. `varredura-env.test.ts` com 2 workers: 11/11, incluídos `--import do stub torna a chamada um no-op` (filho) e `NODE_OPTIONS do stub vale no neto` (neto), que carregam o stub versionado.
- **Lint.** `eslint tests/fixtures/sem-env.mjs` no head: rc=0; o stub de `1b3b78dc`, copiado e apagado depois: `2:1 'process' is not defined no-undef`, rc=1 (a falha do CI). `eslint .` no `server`: rc=0.
- Suíte e prova de banco: ficam para o CI do PR (`test:pg` não rodado, sem pronto).

## Achados

- A3 (recomendado) server/tests/varredura-env.ts:44 · Sem `;` (prettier semi: false), o comando vira o corpo inteiro da função: o stub de um spawn cobre outro spawn do mesmo `it` (S3), e stub em comentário de fim de linha conta (S4). praticas.md:67 diz "por processo" e "único limite". Corte por chamada ou declare o limite.

## Sondas

- S1 · cópia com `import '../src/entradas/vm-preparar.js'` no topo de `tests/job.pg.test.ts` · espera: varredura acusa · obtido: `vm-preparar.ts:19` e `:20` stub=false (na revalidação 2: 8 passed)
- S2 · cópia com `tests/ajuda-env.ts` (chama `process.loadEnvFile`) importado por `tests/job.pg.test.ts` · espera: varredura acusa · obtido: `tests/ajuda-env.ts:1` stub=false (na revalidação 2: 8 passed)
- S3 · um `it` sem `;`: spawn do `ref-sync-tudo.ts` com `NODE_OPTIONS: nodeOptionsSemEnv` e, na linha seguinte, spawn do `coleta-businessmap.ts` com `env: {}` · espera: `coleta-businessmap.ts:20` stub=false · obtido: stub=true
- S4 · `tests/sonda2.pg.test.ts`: `spawn(... 'src/entradas/coleta-businessmap.ts' ..., { env: {} }) // sem importSemEnv` · espera: stub=false · obtido: stub=true

## Parecer

Aprovado. A revalidação 4 (E1.211) só põe `import process from 'node:process'` no stub: mesmo objeto, comportamento igual no filho e no neto (11/11 com 2 workers), lint do server verde. A revalidação 3 fecha o A2 (imports do próprio teste seguidos; S1 e S2 agora acusam), e os três casos novos falham na varredura antiga e passam no head, sem falso positivo nos 66 testes de banco reais. O A3 é recomendado (sem gatilho nos 66 testes de hoje): `praticas.md:67` promete granularidade por processo que a varredura só tem quando cada processo fica em função própria ou em comando terminado em `;`; vira cartão depois do merge. Rodadas anteriores: E1.178 reprovado (A1, texto do script), E1.185 reprovado (A1, neto `ref-sync-apontamento` do `ref-sync-tudo`), E1.191 aprovado com o A2 recomendado.
