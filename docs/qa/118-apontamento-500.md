---
tipo: qa
contrato: 1
pedido: 118-varredura-de-sentido
branch: fix/113-apontamento-500
commit: 1a2083c47f247b0db38fad3a0f5086b7688c15d2
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 1
data: 2026-11-27
---

# Parecer QA - 500 da aba Apontamento (rótulo acima de 200 caracteres)

Etapa E6.306, urgente. Diff sobre a develop d18d906c7: `server/src/modulos/apontamento/servico.ts` (cortar() em projeto, tipo, equipe, setor e subgrupo), teste novo `server/tests/apontamento-rota-dado-real.test.ts` e `apontamento-rota-projeto.pg.test.ts` (este último não fazia parte do brief e não foi rodado: suíte pg proibida pela ordem do dono às 09:20). Só leve: vitest de 3 arquivos. Sem gatilho de segurança, sem especificação de UX nova (correção).

## Critério -> teste -> resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Rota responde 200 no contrato com título de projeto de 300 caracteres | dado-real: "título de projeto com 300" | acima do máximo (MAX_ROTULO 200) | passou; mutante cai |
| Idem para tipo e equipe de 300 caracteres | dado-real: "categoria de tipo", "nome de equipe" | acima do máximo | passou; mutantes caem |
| Título nulo, vazio, slug vazio, typeId fora do padrão, subgrupo fora do dicionário, quadro não mapeado | 7 casos do dado-real | vazio, nulo, formato | passou (13 de 13) |
| Card incompleto com título de 300 caracteres | dado-real, último caso | lista cortada | passou |
| Contrato e rota anteriores sem regressão | apontamento-rota (+ apontamento-esquema) | n/a | passou |
| Setor e subgrupo acima de 200 | nenhum teste da rota | acima do máximo | sem teste (A1) |
| Rótulo de 200 exatos intacto, 201 cortado, acento perto do limite | sonda temporária minha (apagada, não commitada) | exatamente no máximo e logo acima | passou |

## Execução
- `npx vitest run tests/apontamento-rota-dado-real.test.ts tests/apontamento-rota.test.ts tests/apontamento-esquema.test.ts`: 3 arquivos, 152 testes, todos passaram (head 1a2083c47).
- CI: não consultado (ordem do dono: nada pesado; o `bateria` do sha é do PR).
- Vermelho antes do verde: o autor informa 3 dos 13 casos falhando antes; conferi indiretamente pelas mutações abaixo (tirar o corte derruba o caso correspondente).

## Mutação à mão (cada corte removido, um por vez, restaurado por cópia do HEAD; diff final vazio)
| Mutante | Resultado |
|---|---|
| equipe: `cortar(nome)` vira `nome` | morreu (1 caso cai: equipe 300) |
| tipo: `cortar(l.tipo)` vira `l.tipo` | morreu (caso tipo 300) |
| projeto: `cortar(...projetoTitulo...)` removido | morreu (caso título 300) |
| setor: `cortar(l.nome)` vira `l.nome` | SOBREVIVEU (13 de 13 verdes) |
| subgrupo: `cortar(rotulo)` removido | SOBREVIVEU (13 de 13 verdes) |
| `>` vira `>=` em cortar | equivalente (slice de 200 em 200 devolve igual) |

Prova do setor fora da rota: sonda temporária `setoresPorQuadro` com nome de 300 caracteres devolve 200 (corte funciona; só não há teste que o guarde). Na rota, o setor passa antes por lista fechada e `rotuloDeSetorSeguro` (`referencia/repositorio.ts:69`), então o corte lá é defesa em profundidade.

Nota: a primeira rodada acumulou mutantes porque `git checkout` falhou no sandbox (índice só leitura). Descartei esses números, refiz com restauração por cópia do arquivo original e conferi `git diff --stat` vazio e `git status` sem alteração em `server/src`.

## Caso com acento e emoji perto de 200
- Acento (`á` x250): 200 caracteres, conteúdo íntegro.
- Emoji atravessando o limite (199 letras + par substituto + 1): o corte por `slice` parte o par ao meio e deixa um substituto solitário na posição 199 (`isWellFormed()` falso). O contrato aceita (conta unidades UTF-16) e o JSON sai válido, então não volta a dar 500; o efeito é um caractere de substituição no último símbolo do rótulo cortado. Só com título real acima de 200 que termine em emoji.

## Achados
- A1 (recomendado) server/tests/apontamento-rota-dado-real.test.ts:1 · mutantes de setor e subgrupo sobrevivem: sem caso com setor ou rótulo de subgrupo acima de 200; somar dois casos (`setoresPorQuadro` direto e `ref_apontamento_subgrupo` com 300 caracteres) para travar as duas linhas do diff
- A2 (recomendado) server/src/modulos/apontamento/servico.ts:26 · `cortar` parte par substituto (emoji) no limite e deixa caractere inválido; trocar por corte que recua um caractere se o último for substituto alto (cosmético, não bloqueia o 500)

## Bugs
- Baixo (A2, cosmético): emoji no limite de 200 vira caractere inválido no fim do rótulo. Sem arquivo em `docs/qa/bugs/` por ser o mesmo A2; vira cartão depois do merge.

## Parecer
Aprovado: a causa (rótulo acima de 200 derrubando a serialização) está corrigida nos cinco pontos, três provados por mutação, e os testes leves passam. Os dois recomendados vão para cartão depois do merge.
