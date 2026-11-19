---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l3-f0-job
commit: 1372a1aa283b26a005e3c8695ef1ac23ab6647db
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---

# Parecer de QA - porte do K-413 no front (E2.196)

Revisado (só leitura): `1372a1aa`, 1 commit, `e2e/fixtures/constantes.ts`, 1 linha removida (`tipos` de `SLUGS`). Sem PR nem check-run `bateria`: a suíte fica para o CI do PR; a suíte e2e com navegador não foi rodada, por ordem do brief.

## Critério -> teste -> resultado
| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Nenhum teste importa a lista removida | `git grep -n -w SLUGS` acha só a definição (`constantes.ts:94`); nenhum `import` de `SLUGS`; o único `.tipos` do e2e é `r.opcoes.tipos` (`apontamento-qa.spec.ts:55`), campo de resposta, outro objeto | consumidor da chave removida | ok |
| Typecheck do e2e | `pnpm --filter ./e2e run typecheck` rc=1: `tsc: not found`, `node_modules missing` | n/a | NÃO CUMPRIDO (ambiente) |
| Lint | `pnpm run lint` (raiz; o e2e não tem script `lint`) rc=1: `eslint: not found` | n/a | NÃO CUMPRIDO (ambiente) |

## Saídas coladas
```
$ pnpm --filter ./e2e run typecheck
> tsc --noEmit
sh: 1: tsc: not found
 ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL  @metricas-dspd/e2e@0.1.0 typecheck: `tsc --noEmit`
 WARN   Local package.json exists, but node_modules missing, did you mean to install?
rc=1

$ pnpm run lint
> eslint .
sh: 1: eslint: not found
 ELIFECYCLE  Command failed.
lint rc=1

$ git grep -n -w SLUGS
e2e/fixtures/constantes.ts:94:export const SLUGS = {
rc=0
$ git grep -n -E "import .*\bSLUGS\b"
rc=1
```

## Ressalva
A worktree não tem `node_modules` (nem instalação, que o brief não autoriza), então typecheck e lint não produzem veredito: rc=1 é ausência de ferramenta, não falha de código. Pela leitura, a remoção não quebra tipo: a chave `tipos` não tem consumidor e o próprio `SLUGS` não é importado. Typecheck e lint ficam para o CI do PR, que decide.

## Achados
- A1 (recomendado) e2e/fixtures/constantes.ts:94 · `SLUGS` inteiro não tem nenhum consumidor; a remoção de só uma chave deixa o resto morto. Avaliar remover a constante em outro cartão.
