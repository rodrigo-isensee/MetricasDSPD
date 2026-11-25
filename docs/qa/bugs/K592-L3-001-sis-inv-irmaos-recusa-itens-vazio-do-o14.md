# K592-L3-001 - SIS-INV dos irmãos recusa o `itens: []` do O14 e deixa a suíte do server vermelha

- Estado: FECHADO em c899d17c (revalidação E10.46: SIS-INV 152 de 152)
- Severidade: média (bloqueia o CI do PR; o código de produção está certo, o defeito é do teste)
- Responsável sugerido: node-backend (autor do L3c)
- Ambiente: feature/113-k592-l3a-fl1 @ 47b39806, vitest 5.1 (server, 1 worker)

## Passos para reproduzir

1. Na worktree do head, em `server/`: `npx vitest run tests/api.sistemico-intensivo.test.ts --maxWorkers=1`.

## Resultado esperado

151 de 151. Com n de 1 a 19 o O14 devolve `itens: []` (campo velho "como hoje") junto de `itensAmostraPequena`.

## Resultado obtido

1 falha em 151: `irmãos <campo>AmostraPequena: só com n de 1 a 19 e o campo velho (se existir) sem número (K-592 L3c)`:
`O14 porOrigem.itensAmostraPequena: campo velho itens publicado junto do irmão`.

## Evidência

`server/tests/api.sistemico-intensivo.test.ts:~192`: `if (velho in obj && obj[velho] !== null && obj[velho] !== 0)` só aceita `null` ou `0` como campo velho; o do O14 é o array vazio (o14.ts, oráculo do L3a: `expect(r.itens).toEqual([])`). Cada lote passou verde sozinho; a combinação L3a + L3c quebra.
Prova de que é só o teste: aceitando `[]` na cópia, o arquivo inteiro passa (151 de 151); a alteração foi desfeita na worktree.
Correção: aceitar array vazio como "sem número" no teste (e manter o teste matando o vazamento: ver mutantes M1 a M5 no parecer).
