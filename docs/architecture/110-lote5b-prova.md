# Prova descartável do lote 5b: server compilado (E2.145, pedido 110)

Worktree `110-l5b-prova` (base `258ad0bd`), sem commit. Node v24.22.1, sem banco, sem segredo, sem `.env`.

## O que compilou
- Pacotes `contratos`, `metricas` (COM `src/coletor`) e `mock`: `tsc` com `packages/tsconfig.build.base.json` (copiado da worktree `110-l3`) e `packages/empacotar.mjs` (reescreve `./x` para `./x.js`): 45 + 795 + 59 especificadores reescritos, rc=0. Em seguida o `exports` de cada `package.json` é trocado para `{types, import}` em `dist` (feito por `packages/build-imagem.mjs`; no estágio de build da imagem, sem versionar).
- Server: `server/tsconfig.build.json` (opções do `tsconfig.json` atual, `noEmit:false`, sem `allowImportingTsExtensions`, `rootDir src`, `outDir dist`, exclui `*.test.ts`): rc=0, 162 arquivos `.js`, sem erro de tipo e sem `TS2742`/`TS6059`. Os 537 imports relativos já têm `.js`; o `empacotar.mjs` não é necessário no server.
- Migrações: 43 `.ts` viram `.js` em `server/dist-migrations` (ver abaixo), mais `checksums.json`.
- `import.meta.url` com `rootDir src` e `outDir dist`: os caminhos de `docs/architecture/fontes` continuam certos (confirmado: `calendario.js` resolve `<raiz>/docs/architecture/fontes/calendario.json`).

## O que rodou
- `node --import ./dist/entradas/apm-partida.js dist/entradas/api.js` sobe; `/health/live` = 200 `{"status":"ok"}` (PG_API_URL fictícia, sem conexão; o log só avisa "aquecimento falhou", esperado sem banco). `@metricas-dspd/metricas/coletor` carrega de dist (15 exports).
- `dist/entradas/coleta.js --help` e `--invalido`: rc=2 com a mensagem de uso. `dist/entradas/coleta-businessmap.js --help`: sai com mensagem de uso.
- `dist/entradas/migrar.js` sem variável: falha de configuração (`PG_MIGRADOR_URL`), rc=1; não tem `--help`. NÃO provado: o `node-pg-migrate` executar os `.js` de `dist-migrations` (exige banco); só se provou que `0001_schemas.js` importa por Node puro.

## O que quebrou e por quê
1. `tsc` das migrações com `rootDir migrations` falha com `TS6059`: as migrações importam `../src/plataforma/db/{ddl,esquemas,executar}.js`, fora do `rootDir`. Solução da prova: compilar com `rootDir .` (src + migrations) em pasta temporária, ficar só com `migrations`, e reescrever `'../src/` para `'../dist/` nos `.js` (`dist-migrations` é irmã de `dist`). Alternativa mais limpa para o 5b: emitir as migrações dentro de `dist/migrations` com a reescrita `../src/` para `../`.
2. `DIR_MIGRACOES` era fixo em `../../../migrations` (os `.ts`). Mudança mínima feita: `process.env.DIR_MIGRACOES ?? <padrão>` em `server/src/plataforma/db/migrar.ts`. A imagem define `DIR_MIGRACOES=/app/server/dist-migrations`.
3. O `tsconfig.json` do server não estende o `tsconfig.base.json` (que tem `erasableSyntaxOnly`; o server usa `enum` e parameter properties e quebraria com `TS1294`). O build do server tem de ficar standalone, como na prova.
4. `paths` para `dist` não foi necessário: com o `exports` dos pacotes já trocado para `dist`, `moduleResolution Bundler` resolve tipos e JS. A ordem importa (pacotes antes do server).
5. `migrar` e `api` não têm `--help`; só `coleta` valida argumento (rc=2). Para o smoke da imagem usar `/health/live` (api) e `coleta.js --invalido` (rc=2).

## Tamanho
- `server/dist` 1,3 MB; `server/dist-migrations` 204 KB.
- `packages/contratos/dist` 660 KB; `metricas/dist` 1,3 MB (com coletor); `mock/dist` 244 KB.
- `node_modules` de produção não medido (precisa de `pnpm deploy` ou `install --prod`, fora desta prova).

## Arquivos e ordem para o lote 5b
1. `packages/tsconfig.build.base.json`, `packages/empacotar.mjs` (da `110-l3`) e `packages/build-imagem.mjs` (a prova; em produção, um `tsconfig.build.imagem.json` por pacote com o coletor incluído).
2. `server/tsconfig.build.json` (standalone, `rootDir src`, `outDir dist`).
3. Migrações: script que emite `.js` e reescreve `../src/`; copiar `checksums.json`; `DIR_MIGRACOES` por env em `migrar.ts`.
4. `server/Dockerfile`, estágio de build: `pnpm install`, build dos pacotes (contratos, metricas, mock), build do server, build das migrações; estágio final com `dist`, `dist-migrations`, `packages/*/dist` e `package.json` com `exports` trocado, `node_modules` de produção e `docs/architecture/fontes`.
5. `CMD`: `node --import ./dist/entradas/apm-partida.js dist/entradas/api.js`; `migrar.js`, `coleta.js`, `coleta-businessmap.js` por serviço do Compose. `tsx` sai de `dependencies` só depois de conferir `vm-preparar` e `ref-sync-*`, que os jobs encadeiam.
6. Smoke de CI: `/health/live` 200, `coleta.js --invalido` rc=2 e migração real contra Postgres (a parte NÃO provada aqui).
7. Ajustar a ADR 0014 (cita `tsx`). Nenhuma dependência nova.

## Alterações da prova (descartáveis)
`packages/{contratos,metricas,mock}/package.json` (exports para dist), `server/src/plataforma/db/migrar.ts`, mais os arquivos novos acima. `dist`, `dist-migrations` e `packages/*/dist` são artefatos.
