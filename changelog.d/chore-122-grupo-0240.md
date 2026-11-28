### Alterado

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock sobem para 0.24.0, os três na mesma versão (ADR 0034): o grupo 0.24.0 leva o B2' do pedido 122 (`idsDoC4` com o parâmetro opcional `habilitada`, descrito em `feature-122-b2-c4.md`). Sobe a versão menor, e não o patch, porque o contrato ganha parâmetro; quem chama sem ele recebe o mesmo resultado de antes (ADR 0007). Nenhum número publicado muda (pedido 122, E1.34).
