---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k567-l2-excluido-volta
commit: e636a413211d81f32bea0c1e6f83b614a14a804e
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: delta dos consertos da junção do back (E18.290)

Escopo: os dois consertos do E18.289, cada um só no seu delta.

- (A) `4072b93d..e636a413` em `fix/113-k567-l2-excluido-volta`: 1 arquivo de teste (`server/tests/businessmap-coleta-duble.ts`, +2 -2).
- (B) `b4179dfd` em `feature/113-k620-ver-cards`: 1 linha de comentário em `server/src/modulos/metricas/servico.ts:120`.

Nenhum dos dois toca código de produção com lógica. Os pareceres anteriores do K-567 L2 (`docs/reviews/113-k567-l2.md`, segurança e QA) e do K-620 seguem valendo e não foram refeitos.

## O que foi conferido

- **(A) O dublê guarda a marca como o banco.** O `INSERT` de `staging.ts:38-43` passa `excluidoDetectado` como `$7`, ou seja `v[6]`. O dublê agora guarda `excluido_detectado: v[6]` no mapa `ultimas` (`businessmap-coleta-duble.ts:224`). O `SELECT` da última versão (`:217-219`) devolve esse objeto, e o objeto tem o campo que `staging.ts:36` compara. Antes o campo vinha `undefined`, nunca igual a `false`, e por isso `ja_existente` era inalcançável no dublê. Isso explica as duas falhas da junção. Ok.
- **(B) Só o comentário mudou.** `git show b4179dfd` toca uma linha de JSDoc. O texto deixa de citar `BUSINESSMAP_URL_CARD`, que casava o padrão `BUSINESSMAP_URL` do teste de fronteira do QA F6 (`qa-f6-painel.test.ts:177`). O teste ficou intacto: o commit não o toca, e o padrão e o mínimo de 3 fontes continuam os mesmos. Hoje `grep BUSINESSMAP_URL server/src/modulos/metricas` volta vazio. O conserto corrige a fonte e não afrouxa o teste. Ok.

## Verificação

Vitest com 1 worker (`--maxWorkers=1`), só nos testes que o delta toca:

- k620, `tests/qa-f6-painel.test.ts`: 6 de 6 verdes.
- k567-l2, `tests/classe-servico-etiquetas.test.ts` e `tests/coleta-businessmap.test.ts` (as falhas da junção): 84 de 84 verdes.
- k567-l2, `tests/qa.k567-l2.test.ts`, `tests/varredura-businessmap.test.ts` e `tests/staging.test.ts`: 66 de 66 verdes.
- k567-l2, os outros unitários que usam `bancoFalso` (`k613-qa`, `apontamento-comando-coleta`, `transicoes-businessmap`, `toque-comando-coleta` e `coleta-businessmap-k614-qa`): 35 de 35 verdes.
- Mutante: o dublê antigo (`e636a413~1`) foi rodado numa cópia por `git archive` em uma pasta de `mktemp -d`, já apagada. Com ele, os dois testes da junção quebram: `classe-servico-etiquetas` ("recoleta igual não duplica a versão") e `coleta-businessmap` (F3, "a mesma carga relida não duplica"). Com o conserto, os dois passam. O conserto é necessário e os testes o provam.
- Suíte inteira: não rodei (regra). Este projeto não tem pipeline de CI no MR, como já consta em `docs/reviews/113-k567-l2.md`, então não afirmo CI verde.

## Parecer

Aprovado. Os dois consertos são mínimos e corretos. Nenhum muda comportamento de produção, e não há achado.
