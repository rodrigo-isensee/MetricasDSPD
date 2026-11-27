# K705L2-001 - teste de datas próprias não atualizado com a nova marca
- Severidade: média
- Responsável sugerido: node-backend
- Ambiente: branch fix/118-k705-l2-contrato, commit ecafbe0ca, vitest em server

## Passos para reproduzir
1. `cd server && TZ=UTC npx vitest run tests/criterios-acelerato.test.ts --maxWorkers=1`

## Resultado esperado
14 testes passam: a marca `118:EI_SUST-tres-partes` tem `vigenteDesde` 2026-11-27 e o teste das datas próprias a lista.

## Resultado obtido
1 falha: "K-571 (decisão 29a) > as datas moram na entrada; só estas três declaram data própria" (`server/tests/criterios-acelerato.test.ts:61`), `AssertionError: expected [ [ …(2) ], [ …(2) ], [ …(2) ], …(1) ] to deeply equal [ [ …(2) ], [ …(2) ], [ …(2) ] ]`.

## Evidência
A saída acima, 13 passam e 1 falha. Correção: acrescentar `['118:EI_SUST-tres-partes', '2026-11-27']` à lista esperada e ajustar o título para "estas quatro".
