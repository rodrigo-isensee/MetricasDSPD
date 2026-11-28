### Alterado

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock sobem para 0.25.0, os três na mesma versão (ADR 0034): o grupo 0.25.0 leva a A1 do K-892 (`metaMensalDe` exportada em `@metricas-dspd/metricas/businessmap`, mesma regra da meta mensal do O7, para o front não copiá-la) e o K-940 (pedido 121, E1.425).

### Adicionado

- S8: o campo `meses[].abertos` (incidentes abertos no mês, K-940) entra como campo novo; `meses[].encerrados` continua no schema e na resposta como obsoleto, com o mesmo valor de `abertos`, até o front migrar (ADR 0007: sem quebra em `/api/v1`). A remoção do `encerrados` fica para o `/api/v2` (pedido 121, E1.432).
