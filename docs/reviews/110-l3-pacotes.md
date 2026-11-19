---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l3-pacotes
commit: 717c4e13d64b286587929a7877b390e7ce90430d
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: pacotes da biblioteca empacotáveis (110, E2.50)

Revisei `git diff ab7c0dae..26eb2852`: 12 arquivos, +375/-4. O lote faz o build de `contratos`, `metricas` e `mock` em JS ESM e `.d.ts` com `tsc` mais o pós-processo `packages/empacotar.mjs`, publica por `publishConfig.exports` em `dist/` e tira o `private` dos três `package.json` por ordem do dono (pedido 110, 2026-11-18 13:37). O código está correto e segue a ADR 0034. Reprovo só por documentação: o roteiro do próprio commit ainda diz que o `private` continua e que ele protege contra publicação acidental (A1). Pela seção 8, item 10, do `praticas.md`, documentação errada bloqueia. A correção cabe numa linha e não pede novo review do código, só a leitura do delta.

## O que foi conferido
- **ADR 0020, coletor fora do pacote:** `packages/metricas/tsconfig.build.json:12` exclui `src/coletor`. Nenhum arquivo de `src/` fora do coletor importa `./coletor`: o grep só acha menções em comentário (`businessmap/o26.ts:31`, `e8.ts:15`, `extensao.ts:118`, `acelerato/modelo.ts:187`). Por isso o `exclude` funciona (o `tsc` seguiria um import mesmo com o diretório excluído). `publishConfig.exports` não tem `./coletor`. No `package.json` de `metricas`, a palavra `coletor` aparece só na linha 13 (`"./coletor": "./src/coletor/index.ts",`), e essa linha bate com o texto que os três testes da ADR 0020 removem antes do `not.toMatch(/coletor/)` (`faixaConcentracao.test.ts:26`, `houveTroca.test.ts:110`, `classificarApontamento.test.ts:473-477`). Na leitura, os três passam. Quem dá a prova é o `pronto` (abaixo).
- **`private` removido:** nenhum dos três `package.json` cita mais `private` (grep: 0 no `contratos`; `metricas` e `mock` iguais no diff). Foi ordem do dono, e o lote cumpre.
- **`publishConfig.exports`:** `types` vem antes de `import` em todas as entradas. `./openapi.json` é a única subentrada nova, prevista pela ADR 0034. O `exports` de topo segue em `src/*.ts`, então `server`, `web` e os testes no monorepo não mudam. O pnpm aplica `publishConfig.exports` no `pack` e no `publish`; o npm não aplica. O roteiro já registra que é pnpm.
- **`empacotar.mjs`:** a regex cobre `from`, `import(` e `import '...'` (o `export ... from` entra pelo `from`). Especificador terminado em `.js` ou `.json` não muda, e especificador que não resolve aborta o build (linha 38) em vez de gerar pacote quebrado. Não usa dependência nova.
- **`provar-empacotado.mjs`:** lê o `exports` do `package.json` instalado, que é o do `.tgz`, já com `publishConfig`. Não lê o do fonte. Sai com 1 em qualquer falha.
- **Tipos e lint:** os dois `.mjs` têm JSDoc com cast explícito. A mudança no `eslint.config.js` é só um comentário.
- **Segurança:** o diff não tem segredo, `.env` nem dado de pessoa. Tirar o `private` sem `publishConfig.registry` faz o `pnpm publish` cair no registry padrão (npm público) se o `.npmrc` do escopo não existir. Isso é com o pipeline do DevOps e com o `security-engineer` (ADR 0034, item 9). Fica registrado aqui sem parecer meu.

## Achados
- A1 (bloqueante) docs/architecture/110-prova-passo2-pacotes.md:11 · diz que o `private: true` foi mantido, e a linha 102 diz que ele impede publicação acidental; o commit tirou o `private`. Atualizar as duas linhas (detalhe abaixo).
- A2 (recomendado) packages/mock/tsconfig.build.json:12 · `paths` para `metricas/coletor` sem uso e sem `dist/coletor` (ADR 0020); remover a linha.
- A3 (recomendado) eslint.config.js:147 · nenhum script roda `tsc -p packages/tsconfig.json`; o checkJs só alimenta o lint. Pôr o `tsc` no `pronto` ou corrigir o comentário.
- A4 (recomendado) packages/empacotar.mjs:20 · guardas das linhas 20, 38 e 60 sem teste do ramo de falha; build, pack e prova fora do CI (detalhe abaixo).
- A5 (recomendado) packages/provar-empacotado.mjs:1 · lote com cerca de 270 linhas fora de docs, acima do teto H1; o PR traz `teto: excedido, <n> linhas, <motivo>`.
- A6 (recomendado) docs/architecture/110-prova-passo2-pacotes.md:45 · (delta) o roteiro só confere `dist/coletor` no `.tgz` de metricas; acrescentar `tar -tzf ... | grep -c 'testing'` esperando 0, e citar na linha 8 o `src/businessmap/testing.ts` entre os excluídos do build.

## Detalhe dos achados
- **A1:** a linha 11 deve registrar que o `private` saiu por ordem do dono (2026-11-18 13:37). Na linha 102, "remoção de `private: true` (hoje mantido...)" vira "`publishConfig.registry` ou `.npmrc` do escopo antes de qualquer `pnpm publish`, porque sem o `private` nada mais impede a publicação no npm público". Pela seção 8, item 10, do `praticas.md`, documentação errada bloqueia.
- **A2:** o `mock` não importa `@metricas-dspd/metricas/coletor`. O build de `metricas` exclui `src/coletor`, então o alvo do `paths` nunca existe.
- **A3:** o `projectService` do typescript-eslint usa o `packages/tsconfig.json` para as regras com tipo, mas não reporta os diagnósticos do `tsc`. O grep por `packages/tsconfig.json` em `package.json`, `packages/*/package.json` e `.github/workflows/ci.yml` dá 0.
- **A4:** o `build` da raiz filtra só a web (`package.json:11`). Um passo do pipeline de publicação que rode os passos 1, 2 e 4 do roteiro cobre o caso. É a pendência "job de publicação" do roteiro (linha 105).
- **A5:** são 140 linhas nos dois `.mjs` e o resto em JSON de configuração. O motivo é que build, pack e prova só se provam juntos.

## O que ainda precisa rodar
O dono mandou enviar sem a prova final (2026-11-18 13:54), e o pipeline do GitDev ainda roda sem os testes (2026-11-18 13:45). Antes do merge:
- **Assistente, no head 26eb2852 ou no da volta do A1:** `pnpm run pronto` da raiz. Ele inclui os 3 testes da ADR 0020 em `packages/metricas/src/coletor/*.test.ts`, o lint dos `.mjs` e o critério 5 do roteiro. Depois, os passos 1 a 6 de `docs/architecture/110-prova-passo2-pacotes.md`, com o oráculo das rodadas anteriores: web com 119 arquivos e 1928 testes, os três hashes iguais aos do passo 0, o passo 5 saindo com 0 e 0 em `dist/coletor` e em `coletor` no `package.json` do `.tgz`. Tirar o `private` não muda o `pack`, mas o oráculo foi tirado num head anterior e precisa ser repetido neste.
- **CI:** o pipeline atual verde no head do MR (lint, typecheck, cobertura e build da web). O E2E completo sobre os pacotes empacotados continua pendente, como diz o roteiro (linha 106).
- **QA e segurança:** os portões da mesma classe, no mesmo head. A segurança decide o risco de publicação no npm público (nota acima).

## Revalidação
A volta do A1 é só de documentação. Leio o delta com `forge-check parecer delta docs/reviews/110-l3-pacotes.md`, sem refazer o review do código.

## Delta (26eb2852..717c4e13)
**Escopo lido:** a saída de `forge-check parecer delta docs/reviews/110-l3-pacotes.md`, com intervalo `26eb2852..717c4e13`, sem o que veio da develop: 6 arquivos no domínio. O brief pediu `8022e964..717c4e13` (`eb36cf5b` e `717c4e13`, 4 arquivos, +4 −4). A ferramenta inclui também a volta 1 (`4c672a92`), que nenhum delta meu tinha lido. Li as duas partes.

**Ferramentas (citadas, sem refazer):** a medida do assistente no `8022e964` (pedido 110, Histórico 19:45) fez o pack dos 3 sem publicar: o registry do GitDev está no `package.json` de cada `.tgz` e não há coletor. O `pronto` deu rc 1 só por prettier nos 3 `package.json`. Neste head, `node_modules/.bin/prettier --check` nos 3 `package.json` e nos 2 `tsconfig.build.json` do delta respondeu "All matched files use Prettier code style!". Não rodei `pnpm`, `pronto`, build nem pack (brief).

- **A1 resolvido (volta 1, `4c672a92`).** A linha 11 do roteiro registra que o `private` saiu por ordem do dono e que o `publishConfig.registry` do GitDev barra o publish no registro público. A linha 102 diz o que já foi feito e o que falta (`.npmrc` e token).
- **A2 resolvido.** O `paths` de `metricas/coletor` saiu de `packages/mock/tsconfig.build.json`.
- **Volta 1, código.** Os três `package.json` ganharam `publishConfig.registry`, o endpoint de projeto do GitDev, sem token no arquivo. Ganharam também `prepack: pnpm run build`. O `build` começa apagando o `dist`, então o `.tgz` não leva sobra de build anterior. O risco do registry e do token é da segurança (E2.182).
- **`eb36cf5b` (prettier).** Muda só a linha `typecheck` dos 3 `package.json`, que ganha o espaço depois de `:`. O comando é o mesmo e nenhuma outra chave muda.
- **`717c4e13` (`testing.ts` fora do pacote).** `packages/metricas/tsconfig.build.json:12` exclui `src/businessmap/testing.ts`. Se um arquivo incluído importasse o `testing.ts`, o `tsc` o emitiria mesmo excluído. Não é o caso: em `packages/`, `server/src` e `web/src`, só arquivos `*.test.ts` importam `testing`, e eles já estão fora do build. O `businessmap/index.ts` não o reexporta. O vitest lê o `src`, então os testes continuam valendo.
- **Nenhum export publicado some.** O `publishConfig.exports` de metricas segue com as 6 entradas (`.`, `./core`, `./regras`, `./businessmap`, `./acelerato`, `./pesquisa`). O delta não toca o `exports` de nenhum dos três, e `testing` nunca foi entrada.
- **`.tgz` de metricas sem testing.** Três coisas juntas garantem isso: o pack só leva o `dist` (`files: ["dist"]`), o `build` chamado pelo `prepack` apaga o `dist` antes (`rmSync`), e o `exclude` acima impede que `dist/businessmap/testing.*` seja gerado. Concluí isso lendo o código. A prova por execução é o passo 5 do roteiro com o grep do A6, rodado pelo assistente ou pelo job de publicação.
- **H1.** O delta tem 4 linhas de configuração e não muda o A5.

**O CI do MR deve conferir** o `pnpm run pronto` com rc 0 no `717c4e13`. O pipeline do GitDev ainda roda sem os testes (P-110-18). No `8022e964`, a única falha medida foi o prettier. O pack dos 3, sem `testing` no `.tgz` de metricas, fica com o assistente antes do merge.

**Parecer do delta: aprovado** no 717c4e13. A1 e A2 fechados; A3 a A6 são recomendados e não bloqueiam.
