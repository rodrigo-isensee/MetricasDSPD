# 113-k567-l3a-numero-0049-vago - migração 0050 deixa o 0049 vago e derruba a análise estática
- Severidade: alta
- Status: FECHADO em 141ab2b5 (reserva `[43, 49]` em `reservados`; `migracoes.estatico` verde, 2 arquivos, 38 testes)
- Responsável sugerido: node-backend
- Ambiente: feature/113-k567-l3a, head d38d8123, vitest 1 worker

## Passos para reproduzir
1. Na worktree, `cd server && npx vitest run --maxWorkers=1 tests/migracoes.estatico.test.ts`.

## Resultado esperado
"nomes NNNN_descricao, sequenciais..." passa.

## Resultado obtido
Falha em `migracoes.estatico.test.ts:89`: a sequência vai de 0048 a 0050; falta o 49 e a lista `reservados = [43]` não o inclui. Nem `server/migrations`, nem origin/develop, nem o desenho têm 0049.

## Evidência
`Test Files 1 failed | 3 passed (4)`, `Tests 1 failed | 152 passed (153)`. O arquivo é verde na base (o diff do autor só mexeu na contagem de colunas).
