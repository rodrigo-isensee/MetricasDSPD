### Adicionado

- Aba Capacidade do Tático (pedido 119, B-GOV1 e B-GOV2): a rota passa a preencher a Governança (`investimento.governanca`) do mês e da equipe escolhidos, pela biblioteca de cálculo, sem conta própria. O papel `dspd_api_capacidade` ganha leitura da coluna `iniciativa_card_id` de `fato_apontamento` (GRANT por coluna, sem dado de pessoa); `dspd_api` não ganha nada. O custo por entrega segue sem valor (nulo, nunca 0) até a regra ser decidida.
