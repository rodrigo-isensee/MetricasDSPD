# Revisão de UX: K-605 L3, Horas por tipo (AP-TIPO)

Revisor: ux-designer. Head revisado: 7fe7360d. Base: proposta A5 em `k605-graficos/docs/ux/113-revisao-graficos.md`. Todos os itens são `lido` (pelo código); nada foi medido nem renderizado.

## Veredito

A5 atendida nos quatro pontos. Nenhum achado crítico ou alto. Cinco recomendados (médio e baixo). Um leigo entende o cartão; o que ainda pesa é o termo "card".

## A5 ponto a ponto

| Ponto da A5                                         | Resultado                                                                                                                                                                                                                                                                   | Onde (lido)                                                  |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| "Sem tipo no BusinessMap" separado, fora do ranking | Atendido. A linha sai do gráfico e fica fixa abaixo dele, com a frase "N h (X%) foram apontadas em cards sem tipo no BusinessMap; não dá para dizer em que tipo foram gastas." O percentual some quando a base tem menos de 20 apontamentos, como manda a regra de amostra. | `CartaoDistribuicao.tsx:68-73, 158-167`; `textos.ts:363-367` |
| Frase do que mais recebeu horas                     | Atendido. "O tipo que mais recebeu horas é X: N h (P% do total)". Sem percentual, cai para "em N apontamentos". "Sem tipo" e "Sem comentário" nunca são escolhidos.                                                                                                         | `CartaoDistribuicao.tsx:217-229`; `textos.ts:356-360`        |
| Eixo em horas                                       | Atendido. `unidade="horas"` e série "Horas apontadas".                                                                                                                                                                                                                      | `CartaoDistribuicao.tsx:96, 109`                             |
| Como ler                                            | Atendido: "Cada barra mostra as horas apontadas naquele tipo; a parte do total está na tabela."                                                                                                                                                                             | `textos.ts:175-180`                                          |

Também consistente: o rótulo renomeado vale no gráfico, na tabela de dados e nos selos (`rotuloLinha`), então o nome não muda de um lugar para outro. A tabela traz Horas, Apontamentos e Parte das horas, com "amostra insuficiente" explícita.

## Um leigo entende?

Sim, na leitura principal: pergunta "Em que tipos de card o tempo foi apontado?", frase de topo em linguagem direta, barras em horas, e a explicação honesta do que não dá para dizer ("Sem tipo"). A frase de topo evita "a maior parte", então não afirma maioria quando a fatia é pequena.

## Recomendados

1. **Médio. "Card" é jargão no Como ler e na pergunta** (`textos.ts:176-178`). Um leigo não sabe que card é o item de trabalho do quadro. Correção: "tipo do item de trabalho (card) no BusinessMap, por exemplo tarefa ou correção". Vale também para a frase de Sem tipo ("em cards sem tipo").
2. **Médio. Sem tipo pode ser a maior fatia e ficar discreto.** A linha é texto pequeno em cor secundária abaixo do gráfico. Se for, por exemplo, 40% das horas, o gráfico mostra só o restante e o leitor pode concluir que o ranking cobre tudo. Correção: quando Sem tipo passar de uma fração relevante (sugestão 25%, decisão do dono), dar destaque à frase (cor de texto principal ou ícone mais texto) e começar por ela. Sem mudar o ranking.
3. **Médio. Estado em que só existe "Sem tipo".** O gráfico fica vazio, não há frase de topo e só aparece a linha pequena. Correção: mensagem de vazio "Nenhum card do período tem tipo no BusinessMap; não há ranking por tipo." no lugar do gráfico.
4. **Baixo. "34% do total" não diz se o total inclui Sem tipo.** O percentual vem do back (total completo). Correção: no Como ler, "A parte do total conta também as horas sem tipo."
5. **Baixo. Concordância e acoplamento.** "1 h foram apontadas" soa errado quando o valor é singular; o texto usa "foram" fixo. O id `sem-tipo` está fixo no front (`CartaoDistribuicao.tsx:49`): se o back mudar o id, a linha volta ao ranking sem aviso. Correção: ajustar o verbo pela quantidade (ou "foram apontadas" com "N horas") e ter um teste que falhe se o id mudar; manter a Q3 aberta para o back devolver o rótulo pronto.

## Acessibilidade (lido)

- Rótulos e unidade por texto, não só por cor; a linha Sem tipo é texto, não depende de cor. OK.
- Gráfico tem `descricao` e a tabela de dados é alternativa textual com legenda. OK.
- Contraste da frase de Sem tipo (`text-texto-2`) não medido; o QA mede com `@axe`.

## Fora do que foi revisado

Não rodei o app nem os testes; `horas-por-tipo.test.tsx` não foi lido. Os cartões de projeto e subgrupo só foram vistos no que compartilham com o de tipo.
