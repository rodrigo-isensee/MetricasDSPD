### Adicionado

- O resultado do O7 ganha o campo opcional `metaMensal`, calculado na biblioteca (`metaMensalDe`, em `o7.ts`): a regra do mês cumprido da meta mensal (K-797) sai do cartão do front e passa a ter uma fonte só. Cada mês traz `emAndamento`, `cumprida` (nulo no mês em andamento) e `tiposEmFalta`; o resultado traz `mesesFechados`, `mesesCumpridos` e `tiposEmFaltaNosFechados`. Mês fechado é cumprido quando a saída é maior ou igual à entrada em todos os tipos (empate cumpre); nada é somado sobre o período. Os casos do teste do cartão do front têm igual na biblioteca. Contrato aditivo e opcional: o front em versão anterior ignora o campo (pedido 121, E1.310, K-872 L1).

### Alterado

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock sobem para 0.22.0, os três na mesma versão (ADR 0034). Sobe a versão menor, e não o patch, porque o contrato ganha um campo novo; nada existente muda de forma, então a mudança é compatível com a 0.21.0 (ADR 0007). Nenhum número publicado muda, por isso não há versão de critério nova (pedido 121, E1.310).
