# K-748: o selo de amostra pequena diz a unidade da base

Pedido 118, etapa E6.205. Autor: ux-designer, 27/11/2026. Só especificação; nenhum código tocado. Mudança de interface pequena, sem protótipo: o texto e os exemplos abaixo são o que o dono vê.

## Objetivo
Quem lê um cartão com selo de amostra pequena deve saber, só pelo selo, o que foi contado (cards, bugs, chamados, apontamentos). Hoje o ramo `insuficiente` do `BadgeBase` escreve a palavra "itens" fixa, ao lado de cartões cujo selo normal diz "cards" ou "bugs". Resultado do K-747: o O15 (base em bugs) e o O18 (base em cards) lado a lado, com selos que não dizem a unidade, convidam a ler um número no lugar do outro.

## Diagnóstico (lido no código do front, worktree `front`)
- `web/src/components/ui/BadgeBase.tsx`, linhas 39 a 42: o ramo `insuficiente` escreve `Amostra insuficiente: {n} de {MINIMO_AMOSTRA} itens mínimos`. A palavra "itens" é literal; `base.unidade` não é usada. Os ramos `censo` e `ok` usam `base.unidade` (linhas 45 e 49).
- Os cartões já passam a unidade certa em `base.unidade`: O15 `bugs`, O18 `cards`, O1/O4 `itens`, apontamento `apontamentos`, complementares como `demandas com time informado`, `projetos concluídos`.
- Divergência a conferir pelo react-frontend: o texto do brief e do pedido diz "Amostra pequena: N itens" (regra 4a); o worktree lido ainda traz "Amostra insuficiente ... itens mínimos". A troca da palavra "insuficiente" por "pequena" pertence ao K-658 (lotes da regra 4a, `docs/architecture/115-k658-regra-4a-0-7-0.md`). Esta especificação só manda trocar a unidade; vale sobre qualquer das duas redações.

## Texto do selo (ramo `insuficiente`)
Forma: `Amostra pequena: {n} {unidade}` + janela e complemento como hoje (`· 18/07 a 09/10/2026`).

- A unidade é sempre `base.unidade`, a mesma do selo normal do mesmo cartão. Nenhuma palavra fixa no componente.
- `n = 1` usa o singular nas unidades conhecidas: card, bug, chamado, demanda, apontamento, item, projeto, frente. Unidade fora dessa lista (frase composta, "dias úteis", "bugs por card") segue como veio; não se singulariza por regra de letra.
- `n = 0` e `n` sem unidade (`unidade` vazia ou ausente): não escrever palavra inventada; o selo diz `Amostra pequena: {n}` e o teste de contrato do cartão deve falhar para a unidade ausente (é defeito do cartão, não do selo).
- O limiar de 20 sai do selo (a regra e o "n de 20" ficam no `AmostraInsuficiente`, que continua dizendo "{n} de 20" com o medidor). Se o react-frontend preferir manter "de 20 mínimos" no selo, a unidade vem logo depois do número: `7 bugs de 20 mínimos`; mas a recomendação é o selo curto, para caber ao lado de outro selo sem quebrar a linha.
- Pessoa, nome ou ranking nunca entram no selo (regra inviolável); só contagem e unidade da base.

## Exemplos em três painéis
| Painel | Cartão | Base normal | Selo hoje (insuficiente) | Selo novo |
|---|---|---|---|---|
| Operacional (FL1) | O15 Onde os bugs são encontrados | `Base: 87 bugs · 18/07 a 09/10/2026` | `Amostra insuficiente: 7 de 20 itens mínimos` | `Amostra pequena: 7 bugs · 18/07 a 09/10/2026` |
| Operacional (FL1) | O18 Bugs por card | `Base: 64 cards` | `Amostra insuficiente: 1 de 20 itens mínimos` | `Amostra pequena: 1 card` |
| Sustentação | Cartão de tempo de resolução (chamados do Acelerato) | `Base: 142 chamados` | `... 12 de 20 itens mínimos` | `Amostra pequena: 12 chamados` |
| Apontamento | Distribuição de horas | `Base: 310 apontamentos` | `... 9 de 20 itens mínimos` | `Amostra pequena: 9 apontamentos` |

Lado a lado, O15 e O18 passam a mostrar `Amostra pequena: 7 bugs` e `Amostra pequena: 1 card`: a leitura trocada deixa de ser possível porque cada selo diz o que contou. (Os valores são ilustrativos; a unidade de cada cartão é a que ele já entrega em `base.unidade`.)

BusinessMap e Acelerato não se misturam: "chamados" só aparece em cartão de sustentação, "cards" e "bugs" só em cartão de fluxo; o selo apenas repete a unidade que o cartão já declara.

## O que muda no componente
1. `BadgeBase.tsx`, ramo `insuficiente`: trocar o literal "itens" por `base.unidade` (com a regra de singular acima). Nenhuma outra prop nova; `CartaoMetrica` e os cartões complementares não mudam.
2. Visual igual: mesmo âmbar, mesmo ícone de alerta. Cor continua não sendo o único sinal: o texto "Amostra pequena" e o ícone acompanham.
3. Selo mais largo que hoje em unidades compostas ("demandas com time informado"): já tem `flex-wrap`; conferir que o texto quebra sem cortar em 320 px.
4. O `AmostraInsuficiente` (bloco com medidor) fala "{n} item(ns)" literal na linha 84; é o mesmo defeito. Recomendo que receba a unidade (prop opcional `unidade`) no mesmo ajuste; se o react-frontend segurar para outro cartão, registrar como achado, não como aceito.

## Leitor de tela
- O selo é um `span` de texto, sem `role`: o leitor lê a frase inteira na ordem do DOM, "Amostra pequena: 7 bugs, 18/07 a 09/10/2026". Não adicionar `aria-label` que esconda a unidade.
- O ícone de alerta é decorativo (`aria-hidden`), pois a palavra "Amostra pequena" já anuncia o estado. Conferir no `Icone`; se não estiver oculto, ocultar.
- Sem `aria-live`: o selo não muda por ação do usuário; só ao trocar filtro, e o cartão já tem o seu anúncio de carregamento.
- Marcação: `lido` (código e componente); contraste e leitor de tela reais ficam para o QA (`@axe`).

## Critérios de aceite (EARS, para o react-frontend e o QA)
- CA-1 QUANDO o `BadgeBase` é renderizado com `variante="insuficiente"` e `base = { n: 7, unidade: 'bugs' }` O SISTEMA DEVE exibir o texto `Amostra pequena: 7 bugs` (ou, se a redação "insuficiente" ainda estiver vigente, conter `7 bugs` e não conter a palavra "itens").
- CA-2 QUANDO `base = { n: 1, unidade: 'cards' }` O SISTEMA DEVE exibir `1 card` no singular.
- CA-3 QUANDO `base.unidade` é uma frase fora da lista de singulares (ex.: `bugs por card`) com `n = 1` O SISTEMA DEVE exibi-la sem alteração.
- CA-4 QUANDO o selo `insuficiente` e o selo `ok` do mesmo cartão são comparados O SISTEMA DEVE mostrar a mesma `base.unidade` nos dois.
- CA-5 ENQUANTO o O15 e o O18 estão na mesma tela, com amostra pequena nos dois, O SISTEMA DEVE mostrar `bugs` no selo do O15 (`data-testid="base-O15"`) e `cards` no do O18 (`data-testid="base-O18"`).
- CA-6 QUANDO o selo `insuficiente` é renderizado em cartão de sustentação O SISTEMA DEVE mostrar `chamados`, e em cartão do apontamento `apontamentos`; nenhum cartão de fluxo mostra `chamados`.
- CA-7 O SISTEMA DEVE NÃO conter a palavra literal "itens" no ramo `insuficiente` do `BadgeBase` quando `base.unidade` for diferente de `itens` (teste que falha antes da correção).
- CA-8 QUANDO o ramo `insuficiente` é renderizado O SISTEMA DEVE manter o `data-variante="insuficiente"`, o ícone de alerta com `aria-hidden` e a janela (`· dd/mm a dd/mm/aaaa`) como hoje (regressão).
- CA-9 QUANDO a janela de 320 px de largura renderiza o selo com unidade composta O SISTEMA DEVE quebrar a linha sem cortar texto (e2e ou teste de estilo `flex-wrap`).
- CA-10 QUANDO o `AmostraInsuficiente` recebe `unidade` O SISTEMA DEVE escrevê-la no lugar de "item(ns)" na frase "Aqui há {n} {unidade}"; sem a prop, mantém o comportamento atual.

Testes que já afirmam "itens mínimos" ou o literal do ramo (`ui.test.tsx`, `componentes.test.tsx`, `recolhidos.test.tsx`, `k658-*.test.tsx`) devem ser ajustados sem afrouxar asserção.

## Necessidades de dados
Nenhuma nova. `BaseAmostral.unidade` e `BaseAmostral.n` já vêm no contrato de cada métrica.

## O que não deve mudar
- Ramos `ok` e `censo` do selo.
- Regra de publicação (4a/11a) e o texto "n de 20" do `AmostraInsuficiente`.
- Nenhum percentil, ranking ou comparação entre times; nenhum dado de pessoa.

## Pergunta aberta (baixa, sem bloquear)
Singular em unidade fora da lista (`bugs por card` com n = 1): manter como veio (recomendado) ou o back padronizar as unidades no contrato. Decisão do dono só se o react-frontend achar o texto estranho em tela.
