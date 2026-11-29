import { MARCACAO_PADRAO, lerMarcacaoExibicao, type MarcacaoExibicao } from '@metricas-dspd/contratos';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { lerVersaoVigente, type VersaoExibicao } from './repositorio.js';

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Monta a marcação do contrato: `revisao` = `versao_id` e `atualizadoEm` = `registrado_em` saem das colunas, nunca do `conteudo` (A12). A leitura é tolerante e
 * revalida pelo schema do contrato (S4): conteúdo ou versão inválidos viram o padrão; id desconhecido descarta só a entrada; a v1 (sem `desabilitar`) vale como a v2.
 */
export function montarMarcacao(v: VersaoExibicao | null): MarcacaoExibicao {
  if (v === null) return { ...MARCACAO_PADRAO, paineis: {} };
  const data = new Date(v.registradoEm);
  const conteudo = ehObjeto(v.conteudo) ? v.conteudo : {};
  return lerMarcacaoExibicao({
    versao: conteudo.versao,
    paineis: conteudo.paineis,
    revisao: Number(v.versaoId),
    atualizadoEm: Number.isNaN(data.getTime()) ? null : data.toISOString(),
  });
}

export async function lerMarcacao(db: Consultavel, S?: Esquemas): Promise<MarcacaoExibicao> {
  return montarMarcacao(await lerVersaoVigente(db, S));
}
