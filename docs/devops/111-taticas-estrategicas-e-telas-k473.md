---
tipo: revisao-devops
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k473-l7-recom
commit: 8191f6e5e13e2cfcc60197dc22a8353cf5733705
parecer: aprovado
revisor: forge:devops-engineer
data: 2026-11-21
---

# Review de devops: 111-taticas-estrategicas-e-telas (K-473, recomendados do L7)

Aprovado, sem achado. Gatilho: `deploy/sql`. Lido por diff contra a base a198091 (`git diff a1980919 HEAD -- deploy/sql server/migrations server/src/plataforma/db/grants.ts`); não rodei `db:sql` (sobe Postgres em Docker) nem suíte.

## Conferências

- **0047 reproduz a migração.** `deploy/sql/0047_bm_fato_vinculo_indice_redundante.sql` tem `BEGIN`, `DROP INDEX IF EXISTS dspd_bm.ix_fato_vinculo_card`, o registro em `dspd_core.pgmigrations` e `COMMIT`, igual ao `up` de `server/migrations/0047_bm_fato_vinculo_indice_redundante.ts`. O `down` recria o índice como a 0046 o criava (`card_id`), então a volta existe. `checksums.json` ganhou a entrada da 0047 e a 0046 não mudou.
- **Ordem no consolidado.** `consolidado.sql` (uma só transação, `BEGIN` na linha 6) traz o DROP e o registro da 0047 logo depois do registro da 0046 (linhas 1716 a 1720) e antes dos GRANTs. Nos arquivos individuais, 0047 vem depois de 0046 e antes de `9000_grants.sql`.
- **Sem trava relevante.** O índice é de tabela criada pela 0046, recém-mesclada e pequena. `DROP INDEX` (sem `CONCURRENTLY`, que não roda em transação) toma lock exclusivo por instantes e só remove o arquivo do índice e entradas de catálogo. A busca por `card_id` continua atendida pelo índice de `uq_fato_vinculo`, que começa em `card_id`. Idempotente por `IF EXISTS`.
- **GRANT.** `9000_grants.sql` e o consolidado trocam `SELECT, INSERT, UPDATE, DELETE` por `SELECT, INSERT, UPDATE` em `fato_vinculo` para `dspd_coletor`, igual ao `grants.ts` (filtro `n !== 'fato_vinculo'` na regra de projeção e linha própria). O projetor não apaga vínculo: só `INSERT ... ON CONFLICT DO NOTHING` e `UPDATE` (`projetor.ts:357-364`); o único DELETE de reconstrução é de `dim_card` (`projetor.ts:32,435`). Não quebra a reconstrução.
- **Sem segredo** nos SQL gerados; cabeçalho de arquivo gerado preservado.

## Custo e rollback

Nenhum workflow, imagem ou recurso novo; zero minuto de CI (`R-CUSTO`). Rollback: o `down` da 0047 recria `ix_fato_vinculo_card` (índice, sem perda de dado); o GRANT volta reexecutando o `9000_grants.sql` da versão anterior. Não afirmo CI verde: não há PR; vale o PQ do autor do K-473.
