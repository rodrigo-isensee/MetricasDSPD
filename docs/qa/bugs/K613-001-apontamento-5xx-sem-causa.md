# K613-001 - apontamento 5xx grava `indisponivel` sem a causa

- Severidade: média
- Status: RESOLVIDO em 574de952 (`lotes.ts:102` usa `falhaGravada(e)`; `k613-qa.test.ts:65` verde). Resta o A4 (teste de `usuarios.ts`).
- Responsável sugerido: node-backend
- Ambiente: fix/113-k613-indisponivel, b3ba15da

## Passos para reproduzir

1. Servidor falso de `/loggedTime` respondendo 500 sempre; carga inicial do apontamento com o cliente real.
2. Ler `ctl_coleta_falha.erro`.

## Resultado esperado

`indisponivel (HTTP 500)`.

## Resultado obtido

`indisponivel`. `lotes.ts:102` devolve `falha: e.tipo`; a troca em `coleta.ts:358` é código inalcançável para `indisponivel`.

## Evidência

`server/tests/k613-qa.test.ts:65`: `expected [ 'indisponivel' ] to deeply equal [ 'indisponivel (HTTP 500)' ]`.
