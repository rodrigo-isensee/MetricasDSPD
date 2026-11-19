---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5b-compilar
commit: 778564611ed77c1e21f918fffd9c6c2f22994ef6
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: 110-ship-to-production, lote 5b, servidor e migrações compilados (E2.169)

Diff lido: `0dfb92cc..77856461` (16 arquivos: `.gitignore`, `package.json`, `packages/build-imagem.mjs`, `packages/empacotar.mjs`, os `tsconfig.build*.json`, `server/scripts/build-migracoes.mjs`, `server/src/entradas/migrar.ts`, `server/src/plataforma/db/migrar.ts` e dois testes). Também lido o `dist` já gerado na worktree (531 arquivos) e o `.dockerignore`. Nenhuma vulnerabilidade; três recomendações.

## Gatilhos
Gatilhos: imagem de produção e cadeia de suprimentos (build e empacotamento), carga de código por caminho de variável de ambiente (`R-SEGURANCA`); sem mudança de segredo, rota HTTP nem dado de pessoa.

## Achados
- A1 (recomendado) packages/metricas/tsconfig.build.imagem.json:5 · exclude só tira `*.test.ts`: `src/businessmap/testing.ts` (fixtures, só testes) vai a `packages/metricas/dist/businessmap/testing.js` na imagem, ao contrário da E2.126 para o pacote. Acrescentar `"src/**/testing.ts"` ao exclude.
- A2 (recomendado) .gitignore:2 · `.gitignore` cobre `dist/`, `dist-*/` e `server/dist`, mas não `*.tgz`; o empacotamento do passo 2 (prepack e prova) grava `.tgz` na pasta do pacote, que fica sujeito a `git add` acidental. Acrescentar `*.tgz`.
- A3 (recomendado) packages/build-imagem.mjs:14 · o build da imagem grava o coletor em `packages/metricas/dist`, a mesma pasta que `files: dist` publica; o ADR 0020 passa a depender só do `rmSync` do prepack. Usar outDir próprio (`dist-imagem`) ou o job de publicação nunca usar `--ignore-scripts`.

## Sondas

## Detalhe dos achados
Conferido no head `77856461`, com evidência:
- **Nada de `.env`, segredo ou teste no dist:** `find` em `packages/*/dist`, `server/dist` e `server/dist-migrations` sem `.env`, `.map`, `*.test.js` nem `*.spec.js`; o compilador não copia arquivo que não é fonte, e os `tsconfig.build*.json` incluem só `src` (`server/tsconfig.build.json:8`) ou só `migrations` (`server/tsconfig.build-migracoes.json:4`); `sourceMap: false` em `packages/tsconfig.build.base.json:9`. O build roda dentro da imagem; o `dist` local não entra no contexto (`**/dist` e `**/dist-*` em `.dockerignore:2-3`, `.env` e `.env.*` em `.dockerignore:6-7`). Restos de desenvolvimento no `server/dist`: `limpar-testes-cli.js` (exige `PG_TESTE_URL`, só apaga schemas `^t[0-9a-z]{6}_dspd_`) e os `*-mock.js` (carregados só no modo mock, `server/src/app.ts:74`); já estavam no fonte da imagem do 5a, sem caminho novo. Exceção: A1.
- **.tgz:** esta branch não empacota (pacotes `private: true`, sem `files` nem `prepack`); o `empacotar.mjs` e o `tsconfig.build.base.json` são idênticos aos da `feature/110-l3-pacotes` (diff vazio), então o merge não muda o conteúdo publicado. Na l3-pacotes, `prepack` apaga e refaz o `dist` sem o coletor; daí o A3 como endurecimento, não vazamento atual. `*.tgz` fora do `.gitignore`: A2.
- **empacotar.mjs sem executar entrada externa:** nenhum `exec`, `eval` ou `import` dinâmico; só lê e reescreve especificadores relativos dentro de `dist` (`packages/empacotar.mjs:41-52`), resolvendo contra arquivos que existem. A pasta vem de `argv[2]` e o `--copiar` não confina o destino (`packages/empacotar.mjs:55-62`), mas os únicos chamadores são scripts versionados (`packages/build-imagem.mjs:16`, sem `--copiar`); quem passa argumento já roda código na máquina. `build-imagem.mjs` e `build-migracoes.mjs` usam `execFileSync` sem shell, com argumentos fixos.
- **DIR_MIGRACOES:** `server/src/plataforma/db/migrar.ts:9` aceita qualquer pasta, e o runner importa todo arquivo não oculto e não `.json` dela (`migrar.ts:91-92`). Sem ganho para atacante: a variável vem do ambiente do contêiner (Compose ou operador), e quem escreve no ambiente já carrega código por `NODE_OPTIONS`; nenhuma rota HTTP nem dado coletado chega a ela. O `dist-migrations` só tem os `.js` e o `checksums.json` (`.tmp` removido, `server/scripts/build-migracoes.mjs:16`), e os imports reescritos apontam só para `../dist/plataforma/db/` (conferido nos 42 arquivos). `vm-preparar` lê o mesmo diretório e tira qualquer extensão (`server/src/plataforma/db/vm-preparar.ts:28`), então os nomes `.js` batem com `pgmigrations`. Testes: `server/tests/migrar-dir-migracoes.test.ts`.
- **migrar com argumento:** sai 2 antes de ler a configuração (`server/src/entradas/migrar.ts:5-8`); a mensagem de uso não imprime valor de variável. Teste: `server/tests/migrar-entrada.test.ts`.
- **.gitignore:** `dist/` (linha 2), `dist-migrations/` (linha 3, redundante com `dist-*/` da linha 22) e `server/.gitignore:3`; `git check-ignore` confirma `server/dist`, `server/dist-migrations` e `packages/metricas/dist`, e não `packages/x.tgz` (A2).

Correções: A1, A2 e A3 dono `node-backend` (P); A3, se o job de publicação mudar, com o `devops-engineer`.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Revisão estática por leitura do diff e do `dist` gerado, git só leitura; sem build nem execução. `gitleaks`, `osv-scanner` e `semgrep` ausentes do PATH (lacuna). Suíte não rodada aqui (brief sem execução); o aprovado vale com o CI do head verde no PR.
