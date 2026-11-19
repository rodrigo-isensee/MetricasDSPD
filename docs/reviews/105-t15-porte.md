---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feat/105-t15-porte
commit: 58e0b093e360e9148cd324abca3975a5d8c32138
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: porte do T15 ao back (E2.207, head 58e0b093)

Escopo: `60065a29..58e0b093` (um commit, 54 arquivos) comparado ao delta aprovado do T15, `cb93e59e..c71aa0db` (51 arquivos), por identidade de conteúdo. Só leitura, sem rodar a suíte; ela fica para o CI do PR.

## Identidade com o aprovado
- **Conjunto de arquivos:** os 51 arquivos do delta aprovado estão todos no porte; nenhum ficou de fora. O porte traz a mais só os três `package.json` da versão (abaixo).
- **Conteúdo final:** 49 dos 51 arquivos têm o blob em `58e0b093` idêntico ao de `c71aa0db` (`git rev-parse <rev>:<arquivo>`).
- **Os dois que diferem no blob final**, `packages/metricas/src/core/criterios.ts` e `server/tests/painel-real-f6.test.ts`, diferem só porque a base mudou: a `develop` (`60065a29`) já tinha andado nesses arquivos depois de `cb93e59e` (`git diff cb93e59e 60065a29 --stat`: 15+/2- e 2+/2-). As linhas que o T15 muda são as mesmas: comparando as linhas `+`/`-` dos dois patches, arquivo a arquivo, a diferença é nula nesses dois.
- **Patch inteiro contra patch inteiro:** a única diferença entre as linhas `+`/`-` de `cb93e59e..c71aa0db` e de `60065a29..58e0b093` são as três trocas `"version": "0.1.0"` → `"0.2.0"`.

## Versão e migração
- `packages/contratos/package.json`, `packages/metricas/package.json` e `packages/mock/package.json` em `58e0b093`: `"version": "0.2.0"` nos três.
- Nenhuma migração entrou: nenhum arquivo do diff casa com `migra` ou `.sql`.

## Registro (não bloqueia)
- `packages/metricas/src/core/criterios.ts:419`: `VERSAO_CRITERIO_T15_TAMANHO_SPRINT` tem `data: '2026-11-17'`, a data do PR do T15, pendente de decisão do dono (o comentário da constante já diz que a data do merge corrige se escorregar). Fica registrada, sem bloquear, como o brief manda.

## Checklist (leitura)
O código é o aprovado nos pareceres de origem (`docs/reviews/105-t15-tamanho-sprints.md`, `docs/reviews/105-t15-e2e.md`, `docs/qa/105-t15-tamanho-sprints.md`, `docs/ux/105-revisao-t15-tamanho-sprints.md`, todos portados idênticos); o porte não acrescenta lógica, então não reabro o mérito. Regras invioláveis: a métrica não mistura fontes, não publica abaixo de 20 sprints e registra a versão de critério (T2.6).
