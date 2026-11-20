### Alterado

- Filtro de time do painel operacional: passam a aparecer só os times cujo fluxo (workflow) está habilitado no BusinessMap. Fluxo desabilitado só some do filtro: cards, histórico e métricas do time ficam intactos, e nenhuma série muda. Enquanto o BusinessMap ainda não foi lido depois desta versão, o time continua no filtro (pedido 110, E2.390).
- Migração `0044_bm_ref_workflow_habilitado`: `ref_workflow` guarda se o fluxo está habilitado, com vigência, sem reescrever linha antiga (pedido 110, E2.390).

### Ações do dono na base real depois da release 110

- Rodar `bm:ref-sync` depois da migração 0044, para os fluxos desabilitados saírem do filtro de time. Na primeira execução todo fluxo ganha vigência nova (listada como mudança de rótulo, sem marca de critério); se algum fluxo já tiver vigência aberta no mesmo dia, o lote é recusado e o passo se repete no dia seguinte (E2.390).
