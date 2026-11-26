---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k649-data-motivo
commit: 17e2112b0ffb9831d403aa89fc9e1045f970804d
parecer: aprovado
revisor: tech-lead
data: 2026-11-26
---

# Code review: K-649, dataEmDiaMesAno confere mês e dia (E18.353)

Branch `fix/113-k649-data-motivo` do repositório do front, head `17e2112b`, um commit sobre a `develop` `039a6ac2`. Diff: `web/src/lib/fraseDoMotivo.ts` (+6/-2) e `web/src/lib/fraseDoMotivo.test.ts` (+25). Classe T, só lógica de texto, sem interface nova; dentro do teto H1. Sem MR aberto: a suíte inteira fica para o CI do MR, e este parecer não afirma CI verde.

## Lido

- Correção: `new Date(Date.UTC(ano, mes, 0)).getUTCDate()` usa o mês 1-based como índice 0-based do mês seguinte, com dia 0, e devolve o último dia do mês `mes`, já com o bissexto (fev/2024 e fev/2028 = 29; fev/2026 = 28). Para mês 0 ou 13 o valor sai sem sentido (31), mas a faixa `1..12` é conferida na mesma guarda, antes de usar o resultado. Data inválida volta como veio, igual ao que já acontecia com outro formato.
- Âncora: a regex não mudou (`^...(?:$|T)`); os testes novos fixam o `^` (`x2026-11-16`) e o fim (`2026-11-161`, sufixo com texto).
- Uso: um só chamador hoje (`fraseDoMotivo.ts:52`, constante `O12_INICIO_RESPONSABILIDADE`); nada muda para entradas válidas.
- Limite conhecido, sem efeito prático: `Date.UTC` lê anos 0 a 99 como 1900 a 1999, então `0000-02-29` seria recusado. Datas do servidor são de 20xx; não vira achado.
- O JSDoc foi atualizado com a nova regra.

## Execução (worktree, head `17e2112b`)

- `npx vitest run src/lib/fraseDoMotivo.test.ts`: 44 de 44 verdes.
- `eslint` nos 2 arquivos: sem saída. `prettier --check` nos 2: "All matched files use Prettier code style!".

## Mutantes (revisor, em cópia por `git archive 17e2112b`, sem escrever na branch)

- M1 sem `mes < 1` · morto (1 falha, `2026-00-10`)
- M2 sem `mes > 12` · morto (1 falha, `2026-13-01`)
- M3 sem `dia < 1` · morto (1 falha, `2026-11-00`)
- M4 sem `dia > diasDoMes` · morto (3 falhas)
- M5 `Date.UTC(ano, mes - 1, 0)` · morto (4 falhas)
- M6 `dia >= diasDoMes` · morto (3 falhas)
- M7 âncora final sem `$` · morto (1 falha)
- M8 regex sem `^` · morto (1 falha)
- M9 `mes > 13` · morto (1 falha)
- M10 `dia < 0` · morto (1 falha)

10 de 10 mortos, incluindo os três pedidos no brief (mês 13, dia 31 em mês de 30, 29/02 em ano comum e bissexto).
