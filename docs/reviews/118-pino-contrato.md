---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: test/118-w4-8-w2f5-w2f7
commit: e9747b17ffe0aa2cc6a1a7e7aa35fe9e3c9cce8a
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Review: 118-varredura-de-sentido, E6.600 (PINO: pin do contrato sem número fixo, front)

Objeto: o diff de `test/118-w4-8-w2f5-w2f7` (repositório do front, remoto `gitlab-front`) contra a develop do front `c4b55818`. É um commit, `e9747b17` (E6.588), que toca só `web/src/data/http/contrato-atual.test.ts` (6 linhas a mais, 5 a menos). Não há código de produção no diff (H1 não se aplica). A branch já contém a develop atual: `git merge-base --is-ancestor gitlab-front/develop HEAD` passou depois do fetch. O `git ls-remote` mostra o head remoto igual a `e9747b17`.

## Parecer
**Aprovado.** O teste deixa de fixar `0.10.0` e passa a exigir duas coisas: o pin de `@metricas-dspd/contratos` no `web/package.json` é uma versão exata (`/^\d+\.\d+\.\d+$/`, que recusa `^`, `~`, faixa e ausência do campo) e a versão instalada em `node_modules` é igual a esse pin. Assim a troca de versão do contrato (o grupo 0.13.0) não exige editar o teste, e o teste continua barrando pin frouxo e instalação defasada. Os títulos dos `describe` perderam o número de versão, coerente com a mudança.

## O que foi conferido
- **Ramo de falha:** pin ausente faz `toMatch` falhar sobre `undefined`; pin com `^0.12.0` ou `~0.12.0` falha na regex; `node_modules` com versão diferente do pin falha no `toBe(pin)`. As três falhas são de comportamento, sem ler texto de fonte.
- **Estado atual:** pin `0.12.0` no `web/package.json:25` e `0.12.0` instalado; o teste passa.
- **Regras invioláveis:** nada de cálculo, pessoa ou mistura de fontes no diff.
- **CI:** o GitLab não tem pipeline para a branch (`glab ci list -r test/118-w4-8-w2f5-w2f7`: "No pipelines available"). Valem os comandos locais abaixo; o CI do MR é conferido no merge.

## Comandos (rodados na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-w4-8, HEAD e9747b17)
- `npx tsc -b` (web): rc=0
- `npx eslint src/data/http/contrato-atual.test.ts`: rc=0
- `npx prettier --check src/data/http/contrato-atual.test.ts`: "All matched files use Prettier code style!"
- `npx vitest run src/data/http/contrato-atual.test.ts`: Test Files 1 passed (1), Tests 8 passed (8)
