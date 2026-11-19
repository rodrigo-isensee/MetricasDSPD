# Revisão de UX: frase da média no cartão do T15 (E2.213)

Head revisado: 8cde67abbdbdcec156a9cd0b313194709cc03901. Itens de acessibilidade: `lido` (pelo código); nada foi medido.

## Veredito
Coerente com a regra "média nunca sozinha" e com `docs/ux/105-k415-texto-time.md`. Sem achado bloqueante.

## O que foi lido
- `web/src/features/complementares/previsao.tsx:239-245` (leitura): com estatística ok, a média só aparece na mesma frase do P50 e do P85; abaixo de 20, só a contagem de sprints e a regra "abaixo de 20 não se publica estatística".
- `previsao.tsx:250-275`: a tabela (P50, P85, Média juntos) só renderiza com `ok`; sem `ok`, `AmostraInsuficiente` e nenhum número de tempo.
- `previsao.tsx:276-280`: o bloco Leia traz sempre a regra de soma/filtro e "sem meta e sem comparar times". A frase "A média só vale lida com o P50 e o P85." entra só quando `ok`. Sem média na tela, a frase seria uma referência a algo que não existe; a condição está certa.
- `notas.ts:136-146`: `oQueE` é o texto novo proposto, sem "time escolhido", e `comoLer` diz que a média sozinha engana e que abaixo de 20 só se mostra a contagem. `cuidados` repete a regra da soma e "não compara times".

## Coerência
- Média nunca sozinha: nas três superfícies (leitura, tabela, nota) a média vem com P50 e P85 ou não aparece. Atende.
- Texto do K-415: `oQueE` idêntico ao proposto (CA-1 do K-415). Atende.
- Regras invioláveis: nenhuma comparação entre times, sem meta, estatística só com 20 sprints ou mais. Atende.
- Microcopy: voz direta, pt-BR, sem culpar a pessoa.
- Acessibilidade (`lido`): a informação não depende de cor (texto e tabela com legenda); a leitura em texto serve de resumo para leitor de tela.

## Observações sem achado
- A frase do Leia repete em parte o `comoLer` da nota. Aceitável: o cartão e a nota são lidos em momentos diferentes.
- Falta o exemplo do cartão com 19 e com 20 sprints no teste visual; o QA cobre a fronteira pelo teste `t15-tamanho-sprints.test.tsx`.

## Não cumprido nesta execução
Este agente não tinha Bash: não rodou `forge-check proximo`, `forge-check docs`, `git ls-remote` nem conferiu o head local. O arquivo está só gravado, sem commit, como o brief pede.
