### Alterado

- MOTIVO_AGUARDANDO_CAMPO de @metricas-dspd/contratos fica marcado @deprecated: sem uso desde o O14 por Origem da demanda (K-468); continua exportado e sai na próxima versão que quebrar o contrato (pedido 111, K-485, E4.107).

### Mudanças que quebram

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock em 0.6.0, os três na mesma versão (pedido 111, K-485, E4.107). Desde a 0.5.0 o contrato ganhou campos: semEntradaNoCompromisso no E6 (resultado fechado com .strict(); um front fixado na 0.5.0 recusa a resposta inteira), semSistema e semSistemaJanela no S12 (o front 0.5.0 os descarta e a conta deixa de fechar com o total), sistema nunca vazio no O17 e no S12, e o E4 passa a dado real (entra em METRICAS_ORIGEM_REAL e sai de COM_EXTENSAO_MOCK). Em 0.x a MINOR absorve o que seria MAJOR. Ordem: publicar a 0.6.0 antes de promover à homolog a develop com o K-545, e o front fixa a 0.6.0 em seguida.
