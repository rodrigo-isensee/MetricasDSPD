---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l3-pacotes
commit: 717c4e13d64b286587929a7877b390e7ce90430d
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: 110-l3-pacotes (E2.182, revalidação)

Volta por delta (R-REVIEW). A rodada anterior (E2.52, `26eb2852`, reprovado por A1) fica no git. Delta lido: `forge-check parecer delta` = `26eb2852..717c4e13` no domínio (3 `package.json`, `packages/metricas/tsconfig.build.json`, `packages/mock/tsconfig.build.json`, roteiro `110-prova-passo2-pacotes.md`), o que inclui o delta do brief `8022e964..717c4e13` (prettier nos 3 `package.json` e `testing.ts` fora do build de `metricas`). Leitura estática; sem pnpm, sem rede, sem `.env`.

Gatilhos: publicação em registro e remoção de `private` (ADR 0034 §Segurança); código do coletor e dado de pessoa fora do artefato (ADR 0020); código de teste fora do que é publicado.

## Achados
- A5 (recomendado) packages/mock/package.json:30 · segue aberto: o job de publicação (DevOps) deve usar pnpm publish, nunca npm publish (só o pnpm troca workspace:* e aplica publishConfig.exports), e conferir o package.json dentro do .tgz; o roteiro já registra a regra (110-prova-passo2-pacotes.md:11).

## Estado dos achados anteriores
- A1 (bloqueante): resolvido em `4c672a92`. `publishConfig.registry` = endpoint de projeto do GitDev (`protheus%2Fmetricas-dspd`, sem token) nos 3 pacotes (`contratos/package.json:14`, `metricas/package.json:19`, `mock/package.json:13`).
- A2: resolvido. `packages/mock/tsconfig.build.json` sem o `paths` do coletor.
- A3: resolvido. `prepack: pnpm run build` nos 3; o `build` apaga `dist` antes de emitir, então `dist` velho de estação não entra no `.tgz`.
- A4: resolvido. Roteiro linhas 11 e 102 com o estado atual e a ordem do dono.
- A5: aberto como recomendado (acima), dono `devops-engineer` no job.

## Delta 8022e964..717c4e13 (pedido do brief)
- `eb36cf5b` (prettier): os 3 `package.json` parseados e comparados com chaves ordenadas em `8022e964` e `717c4e13` são idênticos (só espaço em `typecheck`). Nenhum valor de `private`, `publishConfig.registry`, `publishConfig.exports`, `files` ou `scripts` mudou.
- `717c4e13`: `packages/metricas/tsconfig.build.json:12` exclui `src/businessmap/testing.ts`. Nenhum arquivo não-teste de `packages/*/src` importa `testing` (só `*.test.ts` e `server/tests/sle-businessmap.test.ts`, que importa do `src`, não do pacote), logo o `exclude` não é desfeito por import transitivo. `tsc --listFilesOnly` do build: 124 arquivos de `packages/metricas/src`, zero `testing`, zero `coletor`, zero `.test.`. `publishConfig.exports` não expõe `testing`. Com o `build` limpando `dist` e o `prepack`, o `dist/businessmap/testing.js` que a rodada anterior viu na estação não volta ao `.tgz`.

## Sondas
- S1 · `node_modules/.bin/tsc -p packages/metricas/tsconfig.build.json --listFilesOnly`, filtro `testing|coletor|\.test\.` em `packages/metricas` · espera: 0 · obtido: rc=0, 124 arquivos, 0 ocorrências
- S2 · JSON dos 3 `package.json` com `sort_keys` em `8022e964` e `717c4e13` · espera: igual · obtido: contratos, metricas e mock iguais

## O que ainda precisa rodar (não rodado por mim, sem pnpm)
- Antes do merge: `pnpm run pronto` no head (3 testes da ADR 0020 verdes) e o roteiro `110-prova-passo2-pacotes.md` passos 2 e 4: `tar -tzf` de `metricas` com zero `dist/coletor`, zero `testing` e zero `.test.`; `package.json` do `.tgz` sem `coletor`.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas: `git diff`, `git grep`, `tsc --listFilesOnly` (sem emitir), `python3` para comparar JSON. `gitleaks`, `osv-scanner`, `semgrep` e `zizmor` fora do PATH (lacuna); o delta não toca `.env*` nem credencial.
