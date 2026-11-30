### Alterado

- O papel `dspd_api_capacidade` passa a ler a coluna `nome` de `ref_tipo_card` (GRANT por coluna, `COLUNAS_API_CAPACIDADE`, `9000_grants.sql` e `consolidado.sql`), para a rota da aba Capacidade mostrar o nome do tipo do card (pedido 119, BK1a, E1.174). O `dspd_api` segue com o GRANT de tabela de antes e não ganha GRANT por coluna novo.
