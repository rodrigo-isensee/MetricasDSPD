---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5b-compilar
commit: 61e72d24ab9f80160c2599f65db575de9553c7cc
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Review do lote 5b: servidor e migrações compiláveis (E2.167)

Objeto: `0dfb92cc..77856461` (um commit, `feat(build): servidor e migrações compiláveis para a imagem (lote 5b)`), lido por `git diff` na worktree `~/MetricasDSPD-wt/110-l5b`. Conferido contra a prova `docs/architecture/110-lote5b-prova.md` e o desenho `docs/devops/110-lote5-imagem.md` (seção 1 e lote 5b, itens 1 e 2). Só leitura: sem pnpm, sem commit e sem banco. O teste novo não foi rodado aqui (o brief proíbe pnpm). A suíte fica para o CI do PR, que ainda não existe.

## Parecer
**Aprovado no delta `61e72d24` (merge da `develop` com a F1, seção "Delta da develop"), depois do delta `86bf175a`.** Na primeira leitura (`77856461`), o parecer foi reprovado só por A1, a documentação do server que a entrega muda (praticas §7).** O código segue a prova e o desenho, e as decisões técnicas estão certas: `rootDir src` e `outDir dist` mantêm os caminhos de `import.meta.url`, as migrações compilam fora do `dist` e o `tsc` não traz dependência nova. Os achados A2 a A6 são recomendados.

## O que foi conferido e está certo
- **tsconfig de build do server** (`server/tsconfig.build.json`). Tem as mesmas opções do `server/tsconfig.json`, com `noEmit:false`, sem `allowImportingTsExtensions`, com `rootDir src` e `outDir dist` e sem `*.test.ts`. É a regra do desenho (seção 1, l.20) e não estende o `tsconfig.base.json` (prova, item 3: `erasableSyntaxOnly` quebraria com `TS1294`). Ver A6.
- **Pacotes.** `packages/tsconfig.build.base.json` e `packages/empacotar.mjs` têm o mesmo blob da `feature/110-l3-pacotes` (`eaa869d4` e `00270cfb`): `git merge-tree` limpo. O `tsconfig.build.imagem.json` de cada pacote inclui `src` inteiro, com o `coletor`, como pede o risco 1 do desenho. O publicável (`tsconfig.build.json` da l3) continua sem o `coletor` (ADR 0020).
- **build-imagem.mjs.** Com a flag, troca só os `exports` que são string, e rodar de novo não muda nada: o que já virou objeto é pulado. O `exports` de topo da l3-pacotes continua em string (a l3 usa `publishConfig.exports`), então o script segue certo depois do merge. Ver A2.
- **Migrações.** `build-migracoes.mjs` compila com `rootDir .` numa pasta temporária, fica só com `migrations` e reescreve `'../src/` para `'../dist/`. 42 das 43 migrações importam `'../src/` com aspas simples, o mesmo estilo que o `tsc` emite. O `checksums.json` é copiado. O checksum é calculado sobre `ddl(S_PADRAO)` (`checksums.ts:6-7`), não sobre o texto do arquivo, então o `.js` mantém o checksum do `.ts`. `nomesDeMigracao` (`vm-preparar.ts:27-28`) tira qualquer extensão, e o `ignorePattern` do runner já exclui `.json`. Não existe `.sql` para copiar.
- **DIR_MIGRACOES** por variável, com o valor padrão de antes: `migrar.ts:9`. O teste `migrar-dir-migracoes.test.ts` cobre os dois ramos. Ver A3 e A4.
- **`migrar --help` sai 2.** O guarda (`entradas/migrar.ts:5-8`) roda antes de ler a configuração. O teste `migrar-entrada.test.ts` cobre `--help` e `--invalido` (rc=2, uso no stderr, stdout vazio) e roda com `ambienteFilho()`. Quem chama hoje não passa argumento: compose `["node","--import","tsx","src/entradas/migrar.ts"]` e `start:migrar`. Na F1, `executarEntrada(p.entrada, [], sinal)` também não passa, então o guarda não quebra o `vm-preparar` nem o `preparar-versao`.
- **Scripts e `.gitignore`.** `server` ganha `build` (`tsc` e depois as migrações, nessa ordem). A raiz ganha `build:servidor` (pacotes antes do server, prova item 4). `dist-migrations/` entra no `.gitignore` (`dist/` já estava). Ver A2.

## Merge com a F1 (`feature/110-l3-f1-preparo`)
**Conflita.** O `git merge-tree --write-tree 77856461 origin/feature/110-l3-f1-preparo` dá `CONFLICT (content)` em `server/src/entradas/migrar.ts`: a F1 põe o corpo num `try/catch` com `categoriaDoErro`, e o 5b põe o guarda de argumento no topo. Nenhum dos dois está na `develop` (`54f6aaac`). Com a `develop` atual, o 5b mescla limpo (`03017f6c`).
- **Ordem:** a F1 entra primeiro, porque o desenho manda o lote 3 antes do lote 5. **Quem ajusta:** o `node-backend`, autor do 5b, quando trouxer a `develop` com a F1 para a branch (`R-FLUXO`, conflito). A resolução é o guarda do 5b no topo, antes do `try`, e o corpo da F1 sem mudança. A mensagem de uso continua na mesma linha.
- O patch muda, então o `forge-check pr` aponta quem revalida. Eu leio só o delta (`forge-check parecer delta`).

## O que fica sem prova e com quem
- **Migração real dos `.js` contra o banco** (`node-pg-migrate` com `DIR_MIGRACOES=dist-migrations`, aplicando as 43 em banco vazio): fica para o **CI**, no smoke da imagem compilada do lote do Dockerfile (desenho, lote 5b item 2 e verificação 4; prova, item 6), com Postgres de serviço. Antes disso nenhum `CMD` nem `command` aponta para `dist`, e o risco fica contido: o compose segue em `tsx`.
- **`pnpm run build:servidor` da raiz:** fica com o **autor**, que roda numa worktree descartável e cola no PR o `PQ` com rc=0 e as contagens (`dist`, `dist-migrations`, especificadores reescritos). Em seguida, `git checkout -- packages/*/package.json` (A2). Hoje nenhum job de CI chama esse script, então o CI não o prova até o Dockerfile usá-lo.

## Delta da volta (E2.180): `77856461..86bf175a`
**Aprovado.** Li só a saída de `forge-check parecer delta docs/reviews/110-lote5b.md`. O intervalo vai de `77856461` a `86bf175a`. No domínio: `.gitignore`, `docs/architecture/server.md`, `packages/metricas/tsconfig.build.imagem.json`, `server/src/plataforma/db/migrar.ts`, `server/tests/migrar-dir-migracoes.test.ts` e `server/tsconfig.build.json`. O `6004a648` do meio só traz pareceres. O build do server deu rc 0 (fila488, prova do autor). A suíte fica para o CI do PR.
- **A1 resolvido.** `server.md:193` documenta o `build` do server (`tsc -p tsconfig.build.json` e depois `build-migracoes.mjs` para `dist-migrations`) e o `build:servidor` da raiz, que reescreve os `package.json` e pede a restauração. Documenta também o `DIR_MIGRACOES` (ausente ou vazio vale `server/migrations`) e o `migrar`, que sai 2 com qualquer argumento. Bate com `server/package.json:13`, `package.json:12` e `build-migracoes.mjs:11,21`.
- **A3 resolvido.** `migrar.ts:9` usa `(process.env.DIR_MIGRACOES || undefined) ?? padrão`, então o valor vazio cai no padrão. O teste novo (`migrar-dir-migracoes.test.ts:19-22`, `stubEnv('DIR_MIGRACOES', '')`) mata o mutante que troca `||` por `??`: com `??`, o valor lido seria `''`.
- **A6 resolvido.** `server/tsconfig.build.json` estende `./tsconfig.json` e sobrescreve só `noEmit`, `allowImportingTsExtensions`, `outDir`, `rootDir`, `include` e `exclude`. O `include` do build (`src`) substitui o de desenvolvimento (`src`, `migrations`, `tests`, `*.ts`), e os testes continuam fora do build.
- **Recomendados de QA e segurança.** `*.tgz` entrou no `.gitignore`, e `src/**/testing.ts` saiu do `tsconfig.build.imagem.json` de `metricas`. O único `testing.ts` (`businessmap/testing.ts`) não é importado por código fora de `*.test.ts` nem aparece nos `exports`, então a imagem não perde nada.
- **Continuam abertos, todos recomendados e sem bloquear:** A2 (já documentado em `server.md:193`, mas o script ainda reescreve a árvore), A4 (fica com o `security-engineer`) e A5 (teto, declarado no PR).

## Delta da develop (E2.234): `86bf175a..61e72d24`
**Aprovado.** Li a saída de `forge-check parecer delta docs/reviews/110-lote5b.md` (intervalo `86bf175a..61e72d24`, sem o que veio da base) e o diff do merge contra a `develop` (`2547e14e`, ancestral do head). O typecheck do server (rc 0) e os testes `migrar-entrada` e `migrar-dir-migracoes` (5 verdes) são prova do assistente. A suíte fica para o CI do PR.
- **`server/src/entradas/migrar.ts` resolvido como indicado.** No `git diff origin/develop 61e72d24`, esse arquivo só ganha o guarda do 5b (l.5-9: com qualquer argumento, imprime o uso e sai 2), antes de `carregarConfigMigrar`. O `try/catch` da F1, com `categoriaDoErro` e `exitCode = 1`, ficou sem mudança. Quem chama a entrada não passa argumento: `executarEntrada(p.entrada, [], sinal)` em `vm-preparar.ts:51` e `preparar-versao.ts:18`, e o `command` dos dois compose.
- **Conflitos com a versão da `develop`.** `.dockerignore`, `server/Dockerfile` e `docs/devops/110-lote5a.md` não têm diferença contra `origin/develop`.
- **Só arquivos do 5b.** `git diff origin/develop 61e72d24 --stat` dá 18 arquivos, 279 inserções e 1 remoção: `.gitignore`, `server.md`, os pareceres do 5b (QA, review e segurança), os dois `package.json`, `packages/build-imagem.mjs`, os 3 `tsconfig.build.imagem.json`, os 2 tsconfig de build do server, `build-migracoes.mjs`, os dois `migrar.ts` e os dois testes. Nada da F1, da F2 nem do 5a aparece como diferença.
- A2, A4 e A5 continuam como estavam, todos recomendados.

## Achados
- A2 (recomendado) package.json:12 · `build:servidor` roda `build-imagem.mjs --trocar-exports`, que reescreve os 3 `package.json` versionados na árvore de quem roda, e o desenho pede não tocá-los. Restaurar ao fim (ou gravar numa cópia) ou deixar a troca só no estágio do Dockerfile.
- A4 (recomendado) docs/security/073-aceite-alertas-16-27.md:34 · o aceite parte de "DIR_MIGRACOES constante do repositório, sem entrada externa", e agora o valor vem do ambiente. Cabe ao `security-engineer` reconfirmar essa premissa no parecer do 5b.
- A5 (recomendado) packages/empacotar.mjs:1 · H1: são 173 linhas de código, fora os testes. Destas, 75 (`empacotar.mjs` e `tsconfig.build.base.json`) são o mesmo blob da `feature/110-l3-pacotes`. Mesclada a l3-pacotes antes, o diff cai para cerca de 98. Se não for, o PR leva `teto: excedido`.