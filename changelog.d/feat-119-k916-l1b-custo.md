### Adicionado

- Custo médio por faixa de tamanho na biblioteca da aba Capacidade/Tático: `calcularPorFaixa` recebe o valor médio da hora e devolve `custoMedioReais` em cada faixa (horas até a entrega x valor da hora, dividido pelas stories da faixa, pela `calcularCusto`); só stories da janela de 12 semanas; faixa com menos de 20 itens ou sem valor da hora fica sem número; critério `criterio-2026-11-30-capacidade-faixa-custo` (pedido 119, K916-L1b, E1.246).

### Mudanças de critério de cálculo

- Custo por faixa de tamanho, 2026-11-30 (`criterio-2026-11-30-capacidade-faixa-custo`): horas até a entrega x valor médio da hora, esforço em horas; marcado nos gráficos (T2.6).
