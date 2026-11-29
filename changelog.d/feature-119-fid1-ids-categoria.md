### Alterado

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock sobem para 0.35.0, os três na mesma versão (ADR 0034): lista única `CATEGORIAS_CAPACIDADE` (10 ids, na ordem de exibição) no contrato `capacidade`, com `categoriaCapacidadeSchema = z.enum(...)` no lugar do slug livre; servidor, biblioteca (`grupos.ts`) e mock importam dela, sem literal (pedido 119, F-ID1, E1.226).
- Mock da aba Capacidade passa a usar os ids do servidor `evolucao-negocio` e `eficiencia-engenharia` (antes `evolucao-de-negocio` e `eficiencia-de-engenharia`, que o servidor nunca devolve).

### Mudanças que quebram

- Contrato `capacidade` v1: os campos de categoria (investimento, série, governança, Placar, leitura, `linhaPlacar` e cruzamentos) agora só aceitam os 10 ids de `CATEGORIAS_CAPACIDADE`; um id fora da lista é recusado (pedido 119, F-ID1, E1.226).
