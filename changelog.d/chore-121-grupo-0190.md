### Alterado

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock sobem para 0.19.0, os três na mesma versão (ADR 0034): o grupo 0.19.0 leva o K-664 B2 (setor no Acelerato: as opções de recorte da Sustentação trazem `equipes[].setorId` e `setores` próprio, lido só do domínio do Acelerato). Sobe a versão menor, e não o patch, porque o contrato da API ganha dois campos novos; os campos são opcionais no schema, então a mudança é compatível com a 0.18.0 (ADR 0007) (pedido 121, E1.105).
