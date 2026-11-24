# k605-l2-1 - Frase do S3 com "1 chamados não têm" no singular

- Severidade: baixa
- Responsável sugerido: react-frontend
- Ambiente: feature/113-graficos-s3-s5, commit d130334d, vitest (jsdom)

## Passos para reproduzir

1. Renderizar `CartaoS3` com um mês fechado com `total` 126 e `porPrioridade` somando 125 (P1 a P5).
2. Ler `leitura-S3`.

## Resultado esperado

Concordância no singular quando o número é 1: "1 chamado não tem prioridade de P1 a P5." (e "1 (x%) foi P1 ou P2" quando só um chamado é P1 ou P2).

## Resultado obtido

"Em out/2026 entraram 126 chamados; 19 (15%) foram P1 ou P2. 1 chamados não têm prioridade de P1 a P5."
Com um chamado P1 ou P2: "1 (x%) foram P1 ou P2". O plural é fixo na frase `leitura` de `CartaoS3.tsx`.

## Evidência

Leitura da frase em teste exploratório descartado (saída acima). Os outros textos do pedido tratam o singular (`SeloAmostraPequena` usa item/itens; o aviso de poucos meses usa mês/meses).
