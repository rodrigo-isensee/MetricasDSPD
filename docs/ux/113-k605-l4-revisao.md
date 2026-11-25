---
tipo: ux
pedido: 113-como-ler-para-leigos
branch: feature/113-graficos-o5-o6-o8
commit: 3636dc77ca92a2cfebcb6e7fc2fa751857b4f80a
parecer: aprovado
revisor: ux-designer
data: 2026-11-25
---

# Revisão de UX do K-605 L4: O5, O6 e O8 para leigos (E18.85)

Escopo: head `3636dc7` sobre `4bcb89d`. Referência: `docs/ux/113-revisao-graficos.md` (3.3, A2, B2, B6; worktree k605-graficos), decisões do dono Q1 (O5, 1a), 26a (nomes em palavras), 13a (Meta e Cuidados) e 11a (amostra pequena), mais o review e o QA desta worktree.
Método: tudo `lido` (`fluxo.tsx`, `notas.ts`, `catalogo-metricas.ts`, `AmostraInsuficiente.tsx`, `l4-o5-o6-o8.test.tsx`, pareceres de review e QA). Nada foi executado nem renderizado; nenhum contraste nem leitor de tela foi medido (o QA mediu o axe AA do COMP-01 operacional a 375 e 1280, citado do parecer dele, não repetido aqui).

## Veredito

Aprovado, sem bloqueante. O lote cumpre o que prometeu:

- **O5:** uma só medida no gráfico (Mediana por item, sem legenda), razão agregada em tabela fixa e no Como ler, pergunta "Que parte do tempo o item está de fato sendo trabalhado?", unidade "% do tempo em execução", frase "o item típico passa X% do tempo sendo trabalhado". Bate com Q1 e com o A2 da revisão geral.
- **O6:** unidade "vezes", pergunta nova, frase "o prazo seguro é 2,1 vezes o tempo típico (9 dias úteis contra 4 dias úteis)". Vale o 2,5 do contrato, não o 1,5 da especificação (registrado pelo autor).
- **O8:** barras por tamanho em cor sólida (`padrao: 'liso'`) e média só na tabela. A rampa sequencial é o K-629.

Um leigo entende sozinho o O5 e o O6 pela frase de cima e pelo Como ler. O O8 se entende pelo gráfico e pela lista por faixa, mas a **frase de cima ficou como estava** e ainda usa "mediana" e "P85" soltos (A1 abaixo). Por isso a leitura do O8 é a mais fraca dos três, sem chegar a bloquear: o Como ler do mesmo cartão explica "tempo típico" e "prazo seguro (P85)".

## A meta do O6 com P85 ÷ P50 bloqueia para o leigo?

Não bloqueia. Motivos:

- O gráfico já diz a referência em palavras ("Referência: abaixo de 2,5") e a unidade é "vezes"; o leigo não precisa decodificar a meta para ler o cartão.
- A frase de cima e o Como ler já usam "prazo seguro" e "tempo típico".
- O custo de deixar é pequeno: a sigla aparece em duas linhas secundárias (Meta no catálogo, estado de amostra insuficiente).

Mas contraria a decisão 13a (Meta e Cuidados entram nos textos para leigos quando citam P50, P85, P95 ou sigla, sem mudar o valor) e o objetivo do lote; deve entrar na próxima volta, não esperar outro cartão (A2 e A3). O valor da meta (2,5) não muda.

## Conferência contra o combinado

| Item | Resultado | Onde |
| --- | --- | --- |
| O5: uma só medida no gráfico | Cumprido (`series` só com `mediana`, `semLegenda`) | `fluxo.tsx` 62-70 |
| O5: razão agregada na tabela e no Como ler | Cumprido; tabela sempre visível, colunas com unidade em palavras | `fluxo.tsx` 72-95; `notas.ts` 51 |
| O5: o Como ler explica por que as duas diferem | Cumprido; a explicação é abstrata, sem exemplo com os números do gráfico (A5) | `notas.ts` 51-53 |
| O5: unidade em palavras | Cumprido ("% do tempo em execução") | `fluxo.tsx` 65 |
| O6: unidade "vezes" e frase com prazo seguro contra tempo típico | Cumprido | `fluxo.tsx` 132, 144 |
| O6: sigla fora do resto do cartão | Parcial: sobra em Meta, oQueE e estado sem amostra (A2, A3) | `catalogo-metricas.ts` 388; `notas.ts` 59; `fluxo.tsx` 155 |
| O8: cor sólida, sem hachura | Cumprido (`padrao: 'liso'`) | `fluxo.tsx` 294 |
| O8: média só na tabela | Cumprido | `fluxo.tsx` 246 |
| O8: cores sequenciais da menor para a maior | Adiado para o K-629 (tokens de rampa); aceito | review 3636dc7 |
| Frases e unidades em palavras no O8 | Parcial: frase de cima e lista por faixa com "mediana" e "P85" soltos (A1) | `fluxo.tsx` 190, 230 |
| Regra dos 20 itens: sem "mínimo de 20" no texto (critério 10, decisão 11a) | Não aplicado nos três; é anterior ao diff e é do K-592 L7 | A4 |

## Achados

- A1 (recomendado) `fluxo.tsx:230` · a frase de cima do O8 diz "a mediana do tempo em execução é 5 dias úteis e o P85 é 12 dias úteis": termos soltos, contra a 26a. Trocar por "o tempo típico é 5 dias úteis e o prazo seguro (P85) é 12 dias úteis". Idem na lista por faixa (linha 190): "tempo típico 5 dias úteis (12 itens)".
- A2 (recomendado) `catalogo-metricas.ts:388` · a Meta do O6 segue "P85 ÷ P50 abaixo de 2,5" (13a). Sugestão: "Prazo seguro (P85) até 2,5 vezes o tempo típico (P50)". O valor 2,5 não muda; conferir se COMP-12 ou COMP-15 do e2e ou o catálogo.test citam o texto antigo.
- A3 (recomendado) `fluxo.tsx:155` · o estado sem amostra do O6 diz "A razão P85 ÷ P50" e o oQueE (`notas.ts:59`) abre com "a razão entre o P85 e o P50". Usar "A razão entre o prazo seguro (P85) e o tempo típico (P50)", com a sigla só entre parênteses, depois da palavra.
- A4 (recomendado) `fluxo.tsx:231` · textos de 20 itens nos três cartões: "Nenhum tipo tem 20 itens: a eficiência não é publicada" (O5, linha 55), O6 (134-135), O8 (231), "Só com 20 itens ou mais" (`notas.ts` 61 e 71) e "(x de 20 itens mínimos)" (`fluxo.tsx:189`; `AmostraInsuficiente.tsx:52`). Contra 11a e critério 10; vai no K-592 L7, que já está registrado: só garantir que L7 leve estes três cartões.
- A5 (recomendado) `notas.ts:51` · o O5 explica a diferença entre mediana e razão agregada só em abstrato. Para o leigo, um exemplo com número ajuda: "Em Defeito, a mediana por item é 90% e a razão agregada, 60%: alguns itens muito longos passaram quase todo o tempo esperando". Usar o exemplo da correção do dono (Bug interno 90 x ~60) só depois de conferido com o cálculo real do tipo; sem número do dado, manter como está.
- A6 (recomendado) `notas.ts:73` · o Como ler do O8 não explica a coluna "Acima do P85 anterior" (`fluxo.tsx:247`), que é jargão para o leigo. Renomear para "Itens acima do prazo seguro anterior (%)" e dizer em uma frase o que o número indica. O texto também diz que a divisão por tamanho "fica sem dado real até o campo de tamanho existir" (linha 71), mas o código já a mostra quando há dado: conferir e acertar.
- A7 (recomendado) `fluxo.tsx:161` · "Referência do briefing, não meta de pessoa" (e `notas.ts:64`): "briefing" é palavra de dentro. Usar "Referência de leitura, não meta de pessoa". O COMP-15 do e2e cita o texto atual; atualizar junto.

## Outros pontos (sem achado)

- **Baixo.** As três frases de cima falam só do primeiro tipo ou prioridade (`ok[0]`), sem dizer qual critério escolhe. O leigo lê como "o tipo mais importante"; vale citar na frase ("Em Incidente, o primeiro da lista...") ou ordenar por volume. Não bloqueia.
- **Baixo.** A frase do O6 não diz se 2,1 vezes está dentro da referência. Sugestão: "... (a referência é abaixo de 2,5)".
- **Baixo.** O5 usa "tempo em execução" (unidade) e "sendo trabalhado" (frase) para a mesma coisa; seguem a especificação, mas o Como ler poderia ligar as duas.
- **O8 e cor.** Seis faixas (PP a XG) em tons sólidos sem ordem visual: o leigo depende da legenda, sem hachura nem rampa. Não é só cor: lista por faixa em texto e legenda com rótulo. Contraste entre vizinhas fica com o K-629 e com a medição do QA.
- **Dois lugares para a mesma medida.** O botão "Ver como tabela" do O5 e a tabela fixa repetem a mediana (QA registrou). Baixo, `lido`.

## Acessibilidade (todos `lido`, sem medição)

- Tabela do O5 com legenda e cabeçalhos por coluna; O8 oferece lista de texto por faixa. Atende 1.1.1 e 1.3.1 pelo código.
- O8 não depende só de cor (1.4.1): legenda e lista por faixa trazem o nome.
- Contraste e leitor de tela: o QA mediu o axe AA do `/operacional` a 375 e 1280 com os três cartões; o contraste entre as cores das faixas do O8 não foi medido.

## Pergunta ao dono (R-DECISAO)

Nenhuma nova. A ordem proposta: A1 a A3, A6 e A7 entram na próxima volta do L4; A4 segue com o K-592 L7; A5 espera um exemplo conferido com o dado.

## O que não pude fazer

Sem shell: não rodei testes, `forge-check` nem vi a tela. Todo achado é de leitura de código. Os testes do autor e do QA citados vêm dos pareceres, não de execução minha.
