### Mudanças de critério de cálculo

- 2026-11-26: o O4 passa a contar o Bug interno entre os itens concluídos, com os mesmos tipos do O3; a vazão semanal, a faixa e a mediana mudam, e a tendência mensal herda (pedido 118, K-728, decisão do dono P-S1-2; versão `criterio-2026-11-26-o4-bug-interno`).

### Mudanças que quebram

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock em 0.8.0, os três na mesma versão (pedido 118, K-728): o resultado do O4 muda de valor com o Bug interno contado; a forma do contrato não muda. Em 0.x a MINOR absorve o que seria MAJOR.
