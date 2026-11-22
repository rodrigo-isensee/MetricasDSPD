### Mudanças de critério de cálculo

- O22 (tempo até a primeira atualização) passa a usar o dado real do BusinessMap: a primeira atualização do card feita por conta de pessoa depois da criação. Critério `criterio-2026-11-19-o22-primeira-atualizacao-com-autor`, de 19/11/2026, parte do marco zero, sem marcação nos gráficos (pedido 110, E2.359).

### Alterado

- O22 com dado real; o contrato do resultado do O22 ganha `foraDoCalculo { leituraIncompleta, origemPendente }`, opcional no schema e sempre enviado pelo servidor (K-545), só contagens; o O22 responde Sem dado real (`MOTIVO_O22_AGUARDANDO_CARGA`) até a carga do passado do primeiro toque terminar (K-545); cards "Bug interno" ficam fora da carga do passado e do incremental do toque (P4 = A) (pedido 110, E2.359).
