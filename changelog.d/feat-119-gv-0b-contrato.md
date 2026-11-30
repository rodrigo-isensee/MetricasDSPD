### Adicionado

- Contrato da capacidade: `governanca.provaReal` opcional (`limiteSegundos` e `projetos` com `cardId`, `titulo` opcional, `segundosMes`, `segundosAcumulados` e `abaixoDoLimite`), em ordem neutra por id, sem campo de pessoa; o `superRefine` exige `abaixoDoLimite` igual a `segundosAcumulados` menor que `limiteSegundos` e recusa `cardId` repetido. Mock, OpenAPI e `docs/api/capacidade.md` atualizados; resposta sem `provaReal` segue válida (pedido 119, GV-0b, E1.287).

### Alterado

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock sobem para 0.40.0, os três na mesma versão (ADR 0034): sobe a versão menor porque o contrato ganha campo novo (pedido 119, GV-0b, E1.287).
