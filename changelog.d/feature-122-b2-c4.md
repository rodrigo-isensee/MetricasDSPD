### Adicionado

- `idsDoC4` ganha um quinto parâmetro opcional, `habilitada` (por exemplo `(id) => habilitadaEfetiva(painel, id, marcacao)`, injetado para não criar ciclo com `exibicao.ts`): o cartão desabilitado, e as métricas que só ele carrega, ficam fora da C4 fechada e da aberta do painel. A C4 é só a carga do painel; a exportação, o Resumo e a faixa "Pede atenção" seguem por outro caminho (P2 do pedido 122). Sem `habilitada`, todos habilitados, igual a antes (pedido 122, E1.23, lote B2').
