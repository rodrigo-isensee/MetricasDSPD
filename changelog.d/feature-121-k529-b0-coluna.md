### Adicionado

- Migração `0060_ac_dim_chamado_urgencia_variante`: coluna `urgencia_variante varchar(80) NULL` em `dim_chamado` e `dim_chamado_versao` do Acelerato, aditiva, sem default nem backfill, fora de `ATRIBUTOS_CHAMADO` (views iguais) e sem GRANT novo (pedido 121, K-529 B0, E1.202).
