-- GERADO por `pnpm run db:sql` a partir de server/migrations. Não edite à mão: mude a migração e gere de novo.
-- Sem segredo neste arquivo.
-- 0045_bm_nomes_times.sql
BEGIN;
DO $$ DECLARE ruins text; BEGIN
  SELECT string_agg(v.time_id::text, ', ' ORDER BY v.time_id) INTO ruins
    FROM (VALUES (4, '267'), (5, '255'), (6, '63'), (7, '222'), (8, '264'), (9, '245'), (10, '221'), (11, '269'), (12, '322'), (13, '249'), (14, '243'), (15, '251'), (16, '271'), (17, '177'), (18, '192'), (19, '232'), (20, '105'), (21, '188'), (22, '65'), (23, '126'), (26, '191'), (27, '266'), (28, '212'), (29, '231'), (30, '250'), (31, '248'), (32, '242'), (33, '246'), (34, '223'), (35, '260'), (36, '262'), (37, '263'), (38, '208'), (39, '190'), (40, '210'), (41, '233'), (42, '76'), (43, '199'), (44, '202'), (45, '206'), (46, '324'), (47, '326'), (48, '205'), (49, '311'), (50, '328'), (24, '127'), (25, '220')) AS v(time_id, wf)
   WHERE NOT EXISTS (SELECT 1 FROM dspd_bm.ref_time t JOIN dspd_bm.ref_time_workflow w ON w.time_id = t.time_id AND w.vigente_ate IS NULL AND w.situacao = 'time' AND w.workflow_id = v.wf
                      WHERE t.time_id = v.time_id AND t.vigente_ate IS NULL AND t.ativo AND t.nome = 'Workflow ' || v.wf);
  IF ruins IS NOT NULL THEN
    RAISE EXCEPTION 'times fora do estado esperado (nome provisório e workflow da lista): %', ruins;
  END IF;
  SELECT string_agg(v.time_id::text, ', ' ORDER BY v.time_id) INTO ruins
    FROM (VALUES (1, 'Equipe de processos'), (2, 'Arquitetura'), (3, 'Auditoria PwC - ITGC')) AS v(time_id, nome)
   WHERE NOT EXISTS (SELECT 1 FROM dspd_bm.ref_time t WHERE t.time_id = v.time_id AND t.vigente_ate IS NULL AND t.ativo AND t.nome = v.nome);
  IF ruins IS NOT NULL THEN
    RAISE EXCEPTION 'times 1 a 3 fora do estado esperado: %', ruins;
  END IF;
  SELECT string_agg(t.time_id::text, ', ' ORDER BY t.time_id) INTO ruins FROM dspd_bm.ref_time t WHERE t.vigente_ate IS NULL AND t.ativo AND t.time_id NOT BETWEEN 1 AND 50;
  IF ruins IS NOT NULL THEN
    RAISE EXCEPTION 'times ativos fora de 1 a 50 (a unicidade do nome só foi conferida para a lista): %', ruins;
  END IF;
  IF EXISTS (SELECT 1 FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times') THEN
    RAISE EXCEPTION 'a versão de critério 098-E4:nomes-dos-times já existe';
  END IF;
END $$;

INSERT INTO dspd_core.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
VALUES (current_date, 'businessmap', 'Nomes reais dos times (correção)',
  'Correção do nome provisório dos times (decisões 7 a 9 do pedido 098); renomear não muda cálculo, sem marca nos gráficos.', '098-E4:nomes-dos-times', now());

UPDATE dspd_bm.ref_time SET vigente_ate = current_date WHERE vigente_ate IS NULL AND time_id IN (4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,24,25);

INSERT INTO dspd_bm.ref_time (time_id, vigente_de, nome, ativo, motivo, versao_id, registrado_por)
VALUES (4, current_date, 'Desenvolvimento PM100', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (5, current_date, 'Sistemas Corporativos Adjacentes e Pequenas Melhorias', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (6, current_date, 'Protheus', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (7, current_date, 'Fluxo de Sustentação de Sistemas', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (8, current_date, 'Squad Casos de IA', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (9, current_date, 'Projeto IFRS16 - Parte II', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (10, current_date, 'Relatórios e Indicadores - Dir. Financeira', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (11, current_date, 'Projeto PMS', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (12, current_date, 'Projeto WMS', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (13, current_date, 'Projeto Faturamento Integrado', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (14, current_date, 'Projeto Argus', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (15, current_date, 'Projeto Telefonia/TV', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (16, current_date, 'Projeto Hermes - AICC', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (17, current_date, 'Falcon (Escritório de Projetos)', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (18, current_date, 'Projeto Fluxo contratos - Fluig', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (19, current_date, 'Projeto RGC', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (20, current_date, '5G BTV', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (21, current_date, 'IFRS16', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (22, current_date, 'ATO', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (23, current_date, 'EXA Books', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (26, current_date, 'Time de Melhorias / Projetos', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (27, current_date, 'Devops', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (28, current_date, 'Minha Unifique APP', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (29, current_date, 'Novo Bilhetador', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (30, current_date, 'Athena', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (31, current_date, 'Health Check', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (32, current_date, 'Nova Central do Assinante', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (33, current_date, 'Prometeu (Autenticador)', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (34, current_date, 'Novo Migrador', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (35, current_date, 'API SIP', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (36, current_date, 'Sustentação', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (37, current_date, 'IFS', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (38, current_date, 'Unifique Móvel', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (39, current_date, 'Plataforma BOSS', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (40, current_date, 'MVNX', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (41, current_date, 'N3', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (42, current_date, 'Analytics', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (43, current_date, 'Melhorias', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (44, current_date, 'DataOps', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (45, current_date, 'MLOps', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (46, current_date, 'Projeto WebChat', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (47, current_date, 'AI Agent Factory', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (48, current_date, 'Chatbot', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (49, current_date, 'Falcon (Marketing e Vendas)', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (50, current_date, 'Falcon - IA', true, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (24, current_date, 'Workflow 127', false, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  (25, current_date, 'Workflow 220', false, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4');

UPDATE dspd_bm.ref_time_workflow SET vigente_ate = current_date WHERE vigente_ate IS NULL AND workflow_id IN ('127','220');

INSERT INTO dspd_bm.ref_time_workflow (workflow_id, vigente_de, quadro_id, time_id, situacao, motivo_fora, motivo, versao_id, registrado_por)
VALUES ('127', current_date, '24', 20, 'time', NULL, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4'),
  ('220', current_date, '24', 10, 'time', NULL, 'correcao', (SELECT max(versao_id) FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = '098-E4:nomes-dos-times'), 'correcao-098-E4');

INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('0045_bm_nomes_times', now());
COMMIT;
