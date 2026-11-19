---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5c-imagem-compilada
commit: 1fae94f4a6b5ba5331772f949162a25b6d3b9255
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Review do lote 5c: imagem do servidor compilada, sem tsx (E2.239)

Objeto: `d0d738e0..21f1eaf8` (um commit, `feat(imagem): servidor compilado na imagem, sem tsx (lote 5c)`), lido por `git diff` na worktree `~/MetricasDSPD-wt/110-l5c`. Conferido contra o desenho `docs/devops/110-lote5-imagem.md` (l.83, l.112-113, l.126) e o parecer de devops `docs/devops/110-lote5c.md` (reprovado em `d0d738e0` por A1 e A2, ambas atacadas neste commit). Só leitura: sem pnpm, sem docker, sem commit. As provas de execução (build, `/health/live`, migrações de `dist-migrations`, tsx ausente) são do assistente; a suíte fica para o CI do PR.

## Parecer
**Aprovado** em `1fae94f4` (revalidação, E2.243). A rodada anterior (`21f1eaf8`) reprovou por A1 e A2; as quatro foram resolvidas no delta, que não trouxe achado novo.

## Revalidação (delta `21f1eaf8..1fae94f4`)
Lido só o que `forge-check parecer delta docs/reviews/110-lote5c.md` aponta no domínio: `server/src/plataforma/job.ts`, `server/src/entradas/{vm-preparar,preparar-versao,apm-partida}.ts`, `server/tests/{job,vm-preparar,preparar-versao}.test.ts`, `server/Dockerfile` e `docs/devops/runbook-coleta-diaria.md`.
- **A1 e A2 resolvidas.** `job.ts` ganhou `arquivoDaEntrada(entrada, compilado = EM_DIST)` (usada também pelo `comandoDoFilho`, mesma validação do nome nos dois modos), `entradaExiste(entrada, compilado, dir = DIR_SERVIDOR)` e `passosPresentes(passos, existe)`. As duas entradas trocaram o filtro por `src/entradas/<x>.ts` por `passosPresentes(PASSOS)` e `passosPresentes(PASSOS_PREPARO)`, num lugar só, e nenhum `dirServidor` sobrou nelas. Compilado, `EM_DIST` é verdadeiro e o arquivo procurado é `dist/entradas/reprojetar-escala-ac.js`, presente na imagem.
- **Teste da guarda.** O `||` do filtro tem teste de comportamento do ramo de falha (`job.test.ts`: com `() => false` sobra só o obrigatório) e do ramo de presença; os mutantes `||` para `&&` e "só `!p.opcional`" ficam vermelhos nessas asserções. `entradaExiste` é testada nos dois modos com pasta temporária que só tem `dist` (o caso da imagem); `vm-preparar.test.ts` prova que `ac:reprojetar-escala` fica na lista com só o `.js`. O teste novo de `preparar-versao.test.ts` lê a fonte: vale como fiação; o comportamento é o do `job.test.ts`.
- **A3 resolvida.** O comentário do `apm-partida.ts` cita os dois modos (`--import ./dist/entradas/apm-partida.js` na imagem; `--import tsx --import ./src/...` em desenvolvimento).
- **A4 resolvida.** A prosa do runbook (l.19 e l.59) passou a `dist/entradas/*.js`.
- **Dockerfile.** Saíram o `chown -R node:node /out` da `montagem` e o `--chown=node:node` do `COPY` final: o código fica `root:root`, legível e executável pelo `node`, sem escrita. Nenhuma entrada de produção grava em pasta da imagem (o único `writeFileSync` de `server/src` é o `checksums-cli.ts`, ferramenta de desenvolvimento via tsx). Provas do assistente no head: build rc 0 (414 MB), `/health/live` 200, processo com uid 1000, `dist` `root:root` 755, tsx ausente, e o `vm-preparar` na imagem contra Postgres descartável rodou os 9 passos, com `ac:reprojetar-escala`.

## Achados da rodada anterior (`21f1eaf8`), resolvidos em `1fae94f4`
- A1 (bloqueante) server/src/entradas/vm-preparar.ts:40 · o passo opcional só roda se existir `src/entradas/<x>.ts`; a imagem não tem `src`, então `ac:reprojetar-escala` (exigido na subida, 105-implantacao-vm.md:111) é pulado sem aviso; testar o arquivo da entrada pelo mesmo critério do `comandoDoFilho`.
- A2 (bloqueante) server/src/entradas/preparar-versao.ts:15 · o mesmo filtro por `src/entradas/<x>.ts` no preparo por versão (Kubernetes): `ac:reprojetar-escala` some na imagem; corrigir junto da A1, num lugar só.
- A3 (recomendado) server/src/entradas/apm-partida.ts:1 · o comentário ainda diz `node --import ./src/entradas/apm-partida.ts` depois de `--import tsx`; na imagem é `--import ./dist/entradas/apm-partida.js`, sem tsx.
- A4 (recomendado) docs/devops/runbook-coleta-diaria.md:19 · a prosa ainda cita `coleta-businessmap.ts incremental` (e l.59 `coleta-businessmap.ts carga-inicial`, `ref-sync-apontamento.ts`); a tabela e o bloco de comandos já estão em `dist/entradas/*.js`.

## Detalhe da A1 e A2
`PASSOS` (`server/src/plataforma/db/vm-preparar.ts:21`) marca `ac:reprojetar-escala` como `opcional`, e as duas entradas filtram por `existsSync(`${dirServidor}src/entradas/${p.entrada}.ts`)`. Compilado, `dirServidor` é `/repo/server/` e o Dockerfile final copia só `dist`, `dist-migrations` e `package.json` do server, então o teste é sempre falso e o passo sai da lista: o `vm:preparar` termina "ok, 8 passo(s)" em vez de 9, sem erro. Sugestão para o `node-backend`: em `plataforma/job.ts`, ao lado do `comandoDoFilho`, uma função `arquivoDaEntrada(entrada, compilado = EM_DIST)` que devolve `dist/entradas/<x>.js` ou `src/entradas/<x>.ts`; as duas entradas usam essa função; teste dos dois modos, como o do `comandoDoFilho`. A linha muda é uma guarda (o `||` do filtro): mutante declarado e teste do ramo em que o arquivo falta.

## O que foi conferido e está certo
- **Dockerfile.** Cinco estágios (`deps`, `build`, `prod`, `montagem`, final), todos no mesmo digest `node:24-slim@sha256:dc26ae92...`, com o comentário do cabeçalho atualizado para "os cinco FROM". `build` roda `pnpm run build:servidor` (pacotes com `--trocar-exports`, inclusive o `coletor` do `metricas`, e depois `tsc` + `build-migracoes.mjs`). `prod` reinstala com `--prod --filter server...` (sem tsc, vitest, eslint, `@metricas-dspd/pesquisa`). `montagem` junta só `node_modules` de produção, `server/{dist,dist-migrations,package.json}`, de cada pacote `package.json` trocado + `dist` + `node_modules` (o `if [ -d ]` cobre o `mock` sem `node_modules`), o `package.json` da raiz e `docs/architecture/fontes`. A imagem final mantém `ENV NODE_ENV=production`, `USER node`, `WORKDIR /repo/server`, `EXPOSE 3000` e o `HEALTHCHECK` em `/health/live`; ganha `ENV DIR_MIGRACOES=/repo/server/dist-migrations` e o `CMD` sem tsx.
- **Compose.** Dev: `migrate` e `worker` em `node dist/entradas/*.js`, `coleta` com `entrypoint ["node"]`. Homologação: `migrate` com `DIR_MIGRACOES`, `worker` com `--import ./dist/entradas/apm-partida.js`. Produção: `migrate` em `dist/entradas/vm-preparar.js` com `DIR_MIGRACOES`, `coleta` com o APM compilado; sem `worker` (desenho l.83). `grep tsx|src/entradas` nos três compose: nada.
- **Units e runbooks.** As quatro units de `deploy/systemd/` chamam `dist/entradas/<x>.js`; a tabela e os comandos do runbook e do `105-implantacao-vm.md` (l.126-127) idem (resto de prosa na A4).
- **comandoDoFilho** (`job.ts:19-21`). `EM_DIST` pelo sufixo de `import.meta.url` decide entre `[dist/entradas/<x>.js]` e `--import tsx src/entradas/<x>.ts`; a validação do nome vem antes e vale nos dois modos. `DIR_SERVIDOR` (`../../` de `dist/plataforma`) resolve `server/`, então o `cwd` do filho acerta os dois caminhos relativos. O parâmetro default de `executarEntrada` virou `(e) => comandoDoFilho(e)`, que mantém o default de `compilado`. Teste (`server/tests/job.test.ts:30-37`): os dois modos explícitos, o default sob vitest (dev) e a recusa de nome ruim nos dois modos. O filho segue sem o APM, como antes.
- **tsx.** Saiu de `dependencies` e entrou em `devDependencies` do server; no `pnpm-lock.yaml` a única mudança é essa troca de bloco no importer `server` (mesma versão 4.23.15). As outras citações de tsx no lock são `tools/homolog`, `tools/pesquisa` e o opcional do vite, fora do `--prod --filter server...`. Em `server/src`, fora de comentários, tsx só aparece no ramo de desenvolvimento do `comandoDoFilho`. Os scripts `start:*`/`bm:*` com tsx valem só no desenvolvimento (A4 do devops, sem ação).
- **O que roda em produção e ficou de fora da imagem (lendo `import.meta.url`).** Os arquivos de `docs/architecture/fontes` (`conferencia`, `calendario`, `sle-businessmap`, `dominio-acelerato`, `dominio-businessmap`, `alvos-acelerato`, `apontamento/dicionario`) e as `raiz`/`dirServidor` das entradas usam caminhos relativos que dão o mesmo destino em `dist` que em `src` (`rootDir src`, mesma profundidade): estão na imagem. As migrações compiladas importam `../dist/...` (reescrita do 5b), presente; `checksums.json` vai junto; `nomesDeMigracao` descarta `.json` e tira a extensão. O `openapi.ts` lê `docs/api/openapi.json`, que não está na imagem, mas é ferramenta de geração e já não estava no 5a. O único caminho de produção que ainda procura `src` é o da A1/A2.

## Ferramentas
Sem `pnpm run pronto`, lint nem suíte aqui (brief). Os testes novos (`job.test.ts`, `vm-preparar.test.ts`, `preparar-versao.test.ts`) não foram rodados nesta revisão: ficam para o PQ do autor e o CI do PR, obrigatório para o merge.
