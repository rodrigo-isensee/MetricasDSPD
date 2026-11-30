import { readdirSync } from 'node:fs';
import * as m0001 from '../migrations/0001_schemas.js';
import * as m0002 from '../migrations/0002_bm_controle.js';
import * as m0003 from '../migrations/0003_ac_controle.js';
import * as m0004 from '../migrations/0004_bm_staging.js';
import * as m0005 from '../migrations/0005_bm_historico.js';
import * as m0006 from '../migrations/0006_bm_projecoes.js';
import * as m0007 from '../migrations/0007_bm_referencia.js';
import * as m0008 from '../migrations/0008_ac_staging_historico.js';
import * as m0009 from '../migrations/0009_ac_projecoes_referencia.js';
import * as m0010 from '../migrations/0010_core_referencia.js';
import * as m0011 from '../migrations/0011_core_outbox.js';
import * as m0012 from '../migrations/0012_bm_limite_wip_fluxo_indices.js';
import * as m0013 from '../migrations/0013_core_pesquisa.js';
import * as m0014 from '../migrations/0014_ac_justificativa_informada.js';
import * as m0015 from '../migrations/0015_bm_remove_usuario_transicao.js';
import * as m0016 from '../migrations/0016_ac_stg_chamado_recorte.js';
import * as m0017 from '../migrations/0017_ac_projecao_f2.js';
import * as m0018 from '../migrations/0018_bm_referencia_workflow_tipo_times.js';
import * as m0019 from '../migrations/0019_bm_carga_inicial_times.js';
import * as m0020 from '../migrations/0020_bm_dim_responsavel.js';
import * as m0021 from '../migrations/0021_bm_ctl_coleta_tarefa_apontamento.js';
import * as m0022 from '../migrations/0022_bm_stg_apontamento.js';
import * as m0023 from '../migrations/0023_bm_evt_apontamento.js';
import * as m0024 from '../migrations/0024_bm_dim_responsavel_pessoa_ref.js';
import * as m0025 from '../migrations/0025_bm_cfg_pessoa_eliminada.js';
import * as m0026 from '../migrations/0026_bm_ref_apontamento.js';
import * as m0027 from '../migrations/0027_bm_dim_card_raiz.js';
import * as m0028 from '../migrations/0028_bm_fato_apontamento.js';
import * as m0029 from '../migrations/0029_bm_fato_apontamento_tipo.js';
import * as m0030 from '../migrations/0030_bm_ref_apontamento_vigencia.js';
import * as m0031 from '../migrations/0031_bm_cfg_pessoa_eliminada_executado_por.js';
import * as m0032 from '../migrations/0032_bm_stg_apontamento_versao.js';
import * as m0033 from '../migrations/0033_bm_apt_pessoa_time.js';
import * as m0034 from '../migrations/0034_bm_ctl_apontamento_cobertura.js';
import * as m0035 from '../migrations/0035_ac_previsao_retorno_booleano.js';
import * as m0036 from '../migrations/0036_ac_alvo_prioridade_unidade.js';
import * as m0037 from '../migrations/0037_ac_alvo_prioridade_exibicao.js';
import * as m0038 from '../migrations/0038_ac_dim_chamado_fluxo.js';
import * as m0039 from '../migrations/0039_bm_toque_primeiro.js';
import * as m0040 from '../migrations/0040_ac_dim_chamado_escala_p.js';
import * as m0041 from '../migrations/0041_bm_ref_tipo_card_habilitador.js';
import * as m0042 from '../migrations/0042_bm_sprint.js';
import * as m0044 from '../migrations/0044_bm_ref_workflow_habilitado.js';
import * as m0045 from '../migrations/0045_bm_nomes_times.js';
import * as m0046 from '../migrations/0046_bm_fato_vinculo.js';
import * as m0047 from '../migrations/0047_bm_fato_vinculo_indice_redundante.js';
import * as m0048 from '../migrations/0048_bm_ref_pessoa_setor.js';
import * as m0049 from '../migrations/0049_bm_dim_card_saiu_backlog.js';
import * as m0050 from '../migrations/0050_bm_ref_apontamento_termo_forma.js';
import * as m0051 from '../migrations/0051_bm_ref_workflow_motivo.js';
import * as m0052 from '../migrations/0052_bm_vw_pessoas_por_time.js';
import * as m0053 from '../migrations/0053_bm_dim_card_etapa_deteccao.js';
import * as m0054 from '../migrations/0054_bm_fora_do_recorte.js';
import * as m0055 from '../migrations/0055_bm_ref_capacidade_categoria.js';
import * as m0056 from '../migrations/0056_bm_dim_card_finalidade_principal.js';
import * as m0057 from '../migrations/0057_core_pref_exibicao_versao.js';
import * as m0058 from '../migrations/0058_bm_fonte_bloqueio.js';
import * as m0059 from '../migrations/0059_bm_dim_card_passagens.js';
import * as m0060 from '../migrations/0060_ac_dim_chamado_urgencia_variante.js';
import * as m0061 from '../migrations/0061_bm_dim_card_esforco_declarado.js';
import * as m0062 from '../migrations/0062_bm_fato_apontamento_tipo_alvo.js';
import * as m0063 from '../migrations/0063_bm_ref_pessoa_grupo.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

type Modulo = { ddl: (S: Esquemas) => Ddl; up: unknown; down: unknown };

/** Ordem = nome do arquivo. */
export const MIGRACOES: Record<string, Modulo> = {
  '0001_schemas': m0001, '0002_bm_controle': m0002, '0003_ac_controle': m0003, '0004_bm_staging': m0004,
  '0005_bm_historico': m0005, '0006_bm_projecoes': m0006, '0007_bm_referencia': m0007,
  '0008_ac_staging_historico': m0008, '0009_ac_projecoes_referencia': m0009, '0010_core_referencia': m0010,
  '0011_core_outbox': m0011, '0012_bm_limite_wip_fluxo_indices': m0012, '0013_core_pesquisa': m0013,
  '0014_ac_justificativa_informada': m0014, '0015_bm_remove_usuario_transicao': m0015, '0016_ac_stg_chamado_recorte': m0016,
  '0017_ac_projecao_f2': m0017, '0018_bm_referencia_workflow_tipo_times': m0018, '0019_bm_carga_inicial_times': m0019, '0020_bm_dim_responsavel': m0020,
  '0021_bm_ctl_coleta_tarefa_apontamento': m0021, '0022_bm_stg_apontamento': m0022, '0023_bm_evt_apontamento': m0023,
  '0024_bm_dim_responsavel_pessoa_ref': m0024, '0025_bm_cfg_pessoa_eliminada': m0025, '0026_bm_ref_apontamento': m0026,
  '0027_bm_dim_card_raiz': m0027, '0028_bm_fato_apontamento': m0028,
  '0029_bm_fato_apontamento_tipo': m0029, '0030_bm_ref_apontamento_vigencia': m0030,
  '0031_bm_cfg_pessoa_eliminada_executado_por': m0031, '0032_bm_stg_apontamento_versao': m0032, '0033_bm_apt_pessoa_time': m0033,
  '0034_bm_ctl_apontamento_cobertura': m0034, '0035_ac_previsao_retorno_booleano': m0035,
  '0036_ac_alvo_prioridade_unidade': m0036,
  '0037_ac_alvo_prioridade_exibicao': m0037,
  '0038_ac_dim_chamado_fluxo': m0038,
  '0039_bm_toque_primeiro': m0039,
  '0040_ac_dim_chamado_escala_p': m0040,
  '0041_bm_ref_tipo_card_habilitador': m0041,
  '0042_bm_sprint': m0042,
  '0044_bm_ref_workflow_habilitado': m0044,
  '0045_bm_nomes_times': m0045,
  '0046_bm_fato_vinculo': m0046,
  '0047_bm_fato_vinculo_indice_redundante': m0047,
  '0048_bm_ref_pessoa_setor': m0048,
  '0049_bm_dim_card_saiu_backlog': m0049,
  '0050_bm_ref_apontamento_termo_forma': m0050,
  '0051_bm_ref_workflow_motivo': m0051,
  '0052_bm_vw_pessoas_por_time': m0052,
  '0053_bm_dim_card_etapa_deteccao': m0053,
  '0054_bm_fora_do_recorte': m0054,
  '0055_bm_ref_capacidade_categoria': m0055,
  '0056_bm_dim_card_finalidade_principal': m0056,
  '0057_core_pref_exibicao_versao': m0057,
  '0058_bm_fonte_bloqueio': m0058,
  '0059_bm_dim_card_passagens': m0059,
  '0060_ac_dim_chamado_urgencia_variante': m0060,
  '0061_bm_dim_card_esforco_declarado': m0061,
  '0062_bm_fato_apontamento_tipo_alvo': m0062,
  '0063_bm_ref_pessoa_grupo': m0063,
};

export const arquivosDeMigracao = (): string[] =>
  readdirSync(new URL('../migrations', import.meta.url)).filter((n) => /^\d{4}_.+\.ts$/.test(n)).map((n) => n.replace(/\.ts$/, '')).sort();
