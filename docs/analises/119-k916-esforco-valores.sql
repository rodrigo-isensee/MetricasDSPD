-- Pedido 119, K916-B1 (E1.247): valores do Esforço (campo 45 do BusinessMap) das stories entregues nos últimos 12 meses.
-- SÓ LEITURA (três SELECT, nenhum INSERT, UPDATE, DELETE nem DDL). Sem card_id, sem título e sem pessoa na saída: só valor, quantidade e cobertura.
-- Roda depois do merge de K916-C1 e K916-B1, do deploy e da releitura L4 (`bm:coleta incremental --reconhecer-mudanca`), com o papel do dono (coletor ou migrador).
-- Serve para confirmar a unidade do número (P-K916-1: horas, ou 1, 2, 3, 5, 8 e 13 se for pontos) e a cobertura antes de o bloco da faixa ir à tela.
--
-- Regra do valor de cada card (P-K916-2 = 1a): o Esforço vigente no dia da entrega (versão de `dim_card_versao` com `vigente_de` até `concluido_em`);
-- sem valor nele, o primeiro valor lido depois da entrega (origem `primeiro-lido`). Story entregue = `granularidade = 'story'`, com `concluido_em` nos
-- últimos 12 meses, sem descarte, sem exclusão e dentro do recorte.

-- 1. Valor e quantidade (um valor por linha; `sem esforco` = nulo).
WITH entregues AS (
  SELECT c.card_id, c.concluido_em
  FROM dspd_bm.dim_card c
  WHERE c.granularidade = 'story'
    AND c.concluido_em IS NOT NULL
    AND c.concluido_em >= now() - interval '12 months'
    AND c.motivo_descarte IS NULL
    AND c.excluido_em IS NULL
    AND c.fora_do_recorte = false
), valor AS (
  SELECT e.card_id,
         COALESCE(
           (SELECT v.esforco_declarado FROM dspd_bm.dim_card_versao v
             WHERE v.card_id = e.card_id AND v.vigente_de <= e.concluido_em ORDER BY v.vigente_de DESC LIMIT 1),
           (SELECT v.esforco_declarado FROM dspd_bm.dim_card_versao v
             WHERE v.card_id = e.card_id AND v.vigente_de > e.concluido_em AND v.esforco_declarado IS NOT NULL ORDER BY v.vigente_de ASC LIMIT 1)
         ) AS esforco
  FROM entregues e
)
SELECT COALESCE(esforco::text, 'sem esforco') AS valor, count(*) AS quantidade
FROM valor
GROUP BY esforco
ORDER BY esforco NULLS FIRST;

-- 2. Cobertura: quantas stories entregues têm valor, quantas não, quantas valem zero, e de onde veio o valor.
WITH entregues AS (
  SELECT c.card_id, c.concluido_em
  FROM dspd_bm.dim_card c
  WHERE c.granularidade = 'story'
    AND c.concluido_em IS NOT NULL
    AND c.concluido_em >= now() - interval '12 months'
    AND c.motivo_descarte IS NULL
    AND c.excluido_em IS NULL
    AND c.fora_do_recorte = false
), valor AS (
  SELECT e.card_id,
         (SELECT v.esforco_declarado FROM dspd_bm.dim_card_versao v
           WHERE v.card_id = e.card_id AND v.vigente_de <= e.concluido_em ORDER BY v.vigente_de DESC LIMIT 1) AS no_dia,
         (SELECT v.esforco_declarado FROM dspd_bm.dim_card_versao v
           WHERE v.card_id = e.card_id AND v.vigente_de > e.concluido_em AND v.esforco_declarado IS NOT NULL ORDER BY v.vigente_de ASC LIMIT 1) AS primeiro_lido
  FROM entregues e
)
SELECT count(*) AS stories_entregues,
       count(*) FILTER (WHERE no_dia IS NOT NULL) AS com_valor_no_dia,
       count(*) FILTER (WHERE no_dia IS NULL AND primeiro_lido IS NOT NULL) AS com_valor_primeiro_lido,
       count(*) FILTER (WHERE no_dia IS NULL AND primeiro_lido IS NULL) AS sem_esforco,
       count(*) FILTER (WHERE COALESCE(no_dia, primeiro_lido) = 0) AS valor_zero,
       round(100.0 * count(*) FILTER (WHERE COALESCE(no_dia, primeiro_lido) IS NOT NULL) / NULLIF(count(*), 0), 1) AS cobertura_pct
FROM valor;

-- 3. Faixa dos valores lidos (mínimo, mediana e máximo) para conferir a ordem de grandeza da unidade; só agregado.
WITH entregues AS (
  SELECT c.card_id, c.concluido_em
  FROM dspd_bm.dim_card c
  WHERE c.granularidade = 'story'
    AND c.concluido_em IS NOT NULL
    AND c.concluido_em >= now() - interval '12 months'
    AND c.motivo_descarte IS NULL
    AND c.excluido_em IS NULL
    AND c.fora_do_recorte = false
), valor AS (
  SELECT COALESCE(
           (SELECT v.esforco_declarado FROM dspd_bm.dim_card_versao v
             WHERE v.card_id = e.card_id AND v.vigente_de <= e.concluido_em ORDER BY v.vigente_de DESC LIMIT 1),
           (SELECT v.esforco_declarado FROM dspd_bm.dim_card_versao v
             WHERE v.card_id = e.card_id AND v.vigente_de > e.concluido_em AND v.esforco_declarado IS NOT NULL ORDER BY v.vigente_de ASC LIMIT 1)
         ) AS esforco
  FROM entregues e
)
SELECT min(esforco) AS minimo, percentile_cont(0.5) WITHIN GROUP (ORDER BY esforco) AS mediana, max(esforco) AS maximo, count(esforco) AS com_valor
FROM valor
WHERE esforco IS NOT NULL;
