# 113-k600-modo-equipe-indice-pessoas - Testes do modo equipe leem as pessoas no índice antigo
- Status: fechado (E6.408: corrigido em 044c87175; 3 arquivos de teste passam, 149 testes, M4 morre)
- Severidade: alta (a suíte do CI fica vermelha e a guarda de `[]` = nada some; o código de produção está correto)
- Responsável sugerido: node-backend
- Ambiente: feature/113-k600-modo-back, 8228ecf7e, vitest `--project unit`

## Passos para reproduzir
1. Na worktree do head 8228ecf7e: `cd server && npx vitest run --project unit tests/apontamento-modo-equipe.test.ts`.

## Resultado esperado
13 testes passam.

## Resultado obtido
3 falham (`apontamento-modo-equipe.test.ts` linhas 164, 177 e 189). Na junção com a develop, `lerCardsIncompletos` ganhou o `$10` (sem-projeto) e as pessoas foram ao `$11`; esses testes ainda leem `valores[9]` e `valores.slice(6)` com 4 itens: `expected [ null, false, [], false, [ '1' ] ] to deeply equal [ null, false, [], [ '1' ] ]`; `expected false to deeply equal [ '1', '2' ]`; `expected false to be null`.

## Evidência
Saída do vitest acima (3 failed, 10 passed). Correção: ler o índice 10 (e `slice(6)` com `[null, false, [], false, ['1']]`) nos 3 pontos.
