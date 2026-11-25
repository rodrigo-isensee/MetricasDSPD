# 113-k594-f3-1 - Base do histograma do O3 diz "1 itens entregues"

- Severidade: baixa
- Responsável sugerido: react-frontend
- Ambiente: branch feature/113-o3-tela, head 7ac3c0cd, vitest (jsdom)

## Passos para reproduzir

1. Montar o O3 com uma classe de 1 item e `faixasDiasAmostraPequena: { n: 1, ... }` (decisão 11a).
2. Ler `data-testid="o3-base"`.

## Resultado esperado

"Base: 1 item entregue, janela de 12 semanas." (o selo ao lado já diz "1 item").

## Resultado obtido

"Base: 1 itens entregues, janela de 12 semanas." (`HistogramaO3.tsx:46`: `fmtInteiro(n)` com plural fixo).

## Evidência

Caso QA-02 de `web/src/features/operacional/histograma-o3-qa.test.tsx` (o selo passa; a asserção da base foi retirada do arquivo para não fixar o erro).
