### Adicionado

- Função pura `passagensDoCard` em `server/src/modulos/businessmap/passagens.ts` (K-549 F1b, E1.512): decide por card o inteiro de passagens de mão (O26) ou nulo, a partir das versões de responsáveis. Nulo para card não entregue, sem `comprometido_em`, anterior ao início do histórico ou sem versão até a entrega; nunca vira 0. Sem migração e sem chamador ainda (a F1c liga ao projetor).
