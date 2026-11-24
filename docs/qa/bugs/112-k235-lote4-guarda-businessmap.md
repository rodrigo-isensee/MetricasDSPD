# 112-k235-lote4-guarda-businessmap - comentário novo derruba a guarda de fontes do dominio-acelerato.qa.test.ts

- Estado: resolvido em d24768c3 (revalidado pelo QA em 2026-11-22)
- Severidade: média
- Responsável sugerido: node-backend
- Ambiente: feature/112-k235-lote4 a8974a48, vitest 2 workers

## Passos para reproduzir

1. Na worktree, `cd server && npx vitest run tests/dominio-acelerato.qa.test.ts`.

## Resultado esperado

Verde, como na base ac4a7f35.

## Resultado obtido

`QA 056 carga inicial: abuso e fronteira > nenhum acesso ao MySQL…` falha em `dominio-acelerato.qa.test.ts:14` (`not.toMatch(/PG_COLETOR|PG_API_URL|businessmap/i)`): o comentário novo em `server/src/modulos/referencia/dominio-acelerato.ts:62` ("id do BusinessMap ou desconhecido recusa a carga") casa com `businessmap`.

## Evidência

5 arquivos da entrega: 1 failed, 4 passed; 177 de 178 testes. Corrige-se reescrevendo o comentário sem a palavra (ex.: "id de outra fonte"), sem afrouxar a guarda.

## Resolução

Commit d24768c3926389d51abd1eab7447a9ebb7cdf0c8: o comentário de dominio-acelerato.ts:62 passou a dizer "id de outra fonte ou desconhecido", sem a palavra; a guarda dominio-acelerato.qa.test.ts:14 não foi tocada (sem diff no arquivo). Prova: em server, `npx vitest run tests/dominio-acelerato.test.ts tests/dominio-acelerato.qa.test.ts --maxWorkers=2`, com carga de 1 minuto 3,4: 2 arquivos passam, 44 de 44 testes.
