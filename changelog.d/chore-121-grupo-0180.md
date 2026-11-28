### Alterado

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock sobem para 0.18.0, os três na mesma versão (ADR 0034): o grupo 0.18.0 leva o W6-9 (K-674 back: a fotografia do T7 traz `idades[].projetoId`, igual a `porProjeto[].projetoId`, com '-' para Sem projeto). Sobe a versão menor, e não o patch, porque o contrato da API ganha um campo novo; o campo é opcional no schema, então a mudança é compatível com a 0.17.0 (ADR 0007), e a API sempre o envia (pedido 121, E1.72).
