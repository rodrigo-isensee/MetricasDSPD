---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l3-pacotes
commit: 26eb28520b5b73571ab8de7a154be831994a2ee2
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---
# Parecer de QA 110 - Pacotes da biblioteca (E2.51)
Diff lido: `ab7c0dae..26eb2852` (12 arquivos, só leitura). Roteiro: `docs/architecture/110-prova-passo2-pacotes.md`. ADR 0034 (itens 3 e 9) e ADR 0020 (item 3).
Sem pnpm, sem docker e sem rodar a suíte (ordem do dono e do brief): este parecer é de leitura do diff e dos `dist/` já presentes na worktree. A aprovação só vale com o CI do head todo verde (e2e incluso).

## Critério → teste → resultado
| Critério | Teste / evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Três pacotes empacotáveis em JS ESM + `.d.ts` (`files: dist`, `publishConfig.exports` com `types` antes de `import`) | Leitura dos 3 `package.json` e `tsconfig.build.json`; `dist/` de cada pacote existe (`index.js`, `index.d.ts`) | n/a | lido, confere |
| Sem `*.test.*` no pacote | `exclude: src/**/*.test.ts` nos 3 builds; `find packages -path '*dist*' -name '*.test.*'` achou 0 em contratos e metricas; em mock, nenhum `dist/*.test.*` | testes fora do artefato | confere |
| ADR 0020: coletor fora do pacote | `packages/metricas/tsconfig.build.json` exclui `src/coletor`; `packages/metricas/dist/coletor` não existe; `publishConfig.exports` sem `./coletor`; `grep coletor packages/metricas/dist` só acha comentários em `e8`, `o26`, `extensao`, `modelo` (nenhum `import`) | identidade de pessoa fora do front | confere |
| `private` removido por ordem do dono | Diff dos 3 `package.json` | publicação acidental | confere (ver A2) |
| Imports relativos legíveis em Node ESM | `packages/empacotar.mjs` reescreve `./x`, `./pasta`; falha se não resolve (throw) | especificador não resolvido | lido, `dist/index.js` gerado |
| `openapi.json` na entrada `./openapi.json` | `contratos/dist/openapi.json` existe; script `--copiar` | n/a | confere |
| Fonte e testes inalterados (`exports` de topo em `src/*.ts`) | Diff não toca `src/`; `./coletor` segue só no `exports` de topo | workspace sem build | confere |
| Oráculo das rodadas anteriores: web 119 arquivos e 1928 testes, três hashes da base mock iguais | Declarado pelo autor nas rodadas anteriores; não reproduzido aqui | hash da base | não rerrodado (ordem do dono) |
| 3 testes da ADR 0020 (`packages/metricas/src/coletor/*.test.ts`, 4 arquivos de teste) | Fonte intocada pelo diff; só o `pronto` os roda | n/a | não rodados aqui: CI |

Vermelho antes do verde e mutação: não se aplicam. O diff não traz teste novo nem regra de código, só configuração de build e scripts de prova. O `provar-empacotado.mjs` é o teste do lote e roda fora do monorepo (assistente).

## Achados
- A1 (recomendado) packages/mock/tsconfig.build.json:17 · `paths` ainda mapeia `@metricas-dspd/metricas/coletor` para `dist/coletor/index.d.ts`, que não existe (ADR 0020 deixou o coletor fora do build). Mapa morto que nomeia o coletor no pacote; remover a linha.
- A2 (recomendado) docs/architecture/110-prova-passo2-pacotes.md:21 · O roteiro diz "`private: true` mantido até existir o registry" e lista a remoção como pendente, mas o diff já a remove (ordem do dono). Doc contradiz o código; atualizar.
- A3 (recomendado) packages/metricas/package.json:13 · O `exports` de topo ainda traz `./coletor`. Só `pnpm pack`/`pnpm publish` o trocam pelo `publishConfig.exports`; `npm publish` não aplica. Sem `private`, publicar por npm vazaria o coletor. Garanta que o job usa pnpm e que o `.tgz` do passo 2 do roteiro dá 0 em `coletor`.

## Bugs
Nenhum bug aberto; nenhum achado bloqueante.

## O que o CI e o assistente ainda precisam rodar
- CI do head (`gh pr checks`): `pnpm run pronto` inteiro, incluindo os testes de `src/coletor/*.test.ts` (ADR 0020), `typecheck` e `eslint` com o novo `packages/tsconfig.json` (`.mjs` com `checkJs`), e o e2e.
- Assistente, roteiro da prova: build na ordem contratos, metricas, mock; `pnpm pack`; conferir `.tgz` (exports com `types` antes de `import`, `openapi.json`, 0 `*.test.*`, 0 `coletor`); instalação dos `.tgz` fora do workspace; `node packages/provar-empacotado.mjs web` (todas `OK`, rc 0, hashes iguais aos da base); `tsc` nodenext sobre as 9 subentradas; vitest da web na cópia (119 arquivos, 1928 testes).
