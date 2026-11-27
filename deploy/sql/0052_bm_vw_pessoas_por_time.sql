-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0052_bm_vw_pessoas_por_time.sql
BEGIN;
CREATE VIEW dspd_bm.vw_pessoas_por_time AS
SELECT COALESCE(c.equipe, p.equipe) AS equipe, count(DISTINCT a.pessoa_ref)::integer AS pessoas
FROM dspd_bm.fato_apontamento a
JOIN dspd_bm.dim_card c ON c.card_id = a.card_id
LEFT JOIN dspd_bm.dim_card p ON p.card_id = a.parent_card_id
WHERE a.excluido_em IS NULL
  AND a.pessoa_ref IS NOT NULL
  AND a.data_apontamento >= (now() AT TIME ZONE 'America/Sao_Paulo')::date - 28
  AND COALESCE(c.equipe, p.equipe) IS NOT NULL
GROUP BY COALESCE(c.equipe, p.equipe);

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0052_bm_vw_pessoas_por_time', now());
COMMIT;
