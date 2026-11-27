### Adicionado

- EI_SUST em três partes no contrato: campos opcionais `filaInicial` e `espera` (medianas por chamado, com a regra de 20) em `segmentos[].estatistica.valor`, na série e em `medianasAmostraPequena`; `composicao` ganha `time`, `espera` e `semTempoDoTime`. Molde aditivo na v1, sem `/api/v2`; `indicePct` segue emitido (P-705-7). Os pacotes contratos, metricas e mock sobem à 0.8.0 (pedido 118, K-705 L2, E6.69).

### Mudanças de critério de cálculo

- Versão de critério `118:EI_SUST-tres-partes` (vigente desde 2026-11-27; afeta EI_SUST e VISAO_GERAL): a fila inicial, o tempo do time e a espera fora do time viram partes próprias, cada uma com a sua mediana; as listas de etapas não mudam (decisão P-705-1 = 1a do dono, pedido 118, K-705 L2, E6.69).
