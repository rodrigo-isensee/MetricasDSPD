### Corrigido

- Aba Capacidade (pedido 119, E1.190): a hora agora é classificada também pela Finalidade principal (campo 52) do card, ou a do primeiro card acima que a tenha (herança, Q-E = a), então as regras de Finalidade do arquivo de categorias passam a casar (antes só objetivo e tipo entravam). O papel da aba ganha SELECT por coluna em `dim_card.finalidade_principal` e `dim_card.card_pai` (rótulo de lista fechada e elo entre cards; nenhuma coluna de pessoa nem texto livre). Sem migração de esquema: só o GRANT (`deploy/sql/9000_grants.sql` e `consolidado.sql`).
