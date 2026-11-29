import {
  CATALOGO_CARTOES, MARCACAO_PADRAO, PAINEIS_COM_CARTOES, habilitadaEfetiva, lerMarcacaoExibicao, lugarEfetivo,
  type CorpoMarcacaoExibicao, type MarcacaoExibicao, type PainelComCartoes,
} from '@metricas-dspd/contratos';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import { emTransacao, type Consultavel, type PoolLike } from '../../plataforma/db/pool.js';
import { inserirVersao, lerVersaoVigente, type VersaoExibicao } from './repositorio.js';

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Monta a marcação do contrato: `revisao` = `versao_id` e `atualizadoEm` = `registrado_em` saem das colunas, nunca do `conteudo` (A12). A leitura é tolerante e
 * revalida pelo schema do contrato (S4): id desconhecido descarta só a entrada; a v1 (sem `desabilitar`) vale como a v2. Conteúdo que não é objeto ou de versão
 * desconhecida vale como o padrão VAZIO, mas com a revisão e a data das colunas (B3a, A1): sem isso a tela leria revisão 0 e todo `PUT` daria 409 para sempre.
 */
export function montarMarcacao(v: VersaoExibicao | null): MarcacaoExibicao {
  if (v === null) return { ...MARCACAO_PADRAO, paineis: {} };
  const data = new Date(v.registradoEm);
  const conteudo = ehObjeto(v.conteudo) ? v.conteudo : {};
  const legivel = conteudo.versao === 1 || conteudo.versao === 2;
  return lerMarcacaoExibicao({
    versao: legivel ? conteudo.versao : 2,
    paineis: legivel ? conteudo.paineis : {},
    revisao: Number(v.versaoId),
    atualizadoEm: Number.isNaN(data.getTime()) ? null : data.toISOString(),
  });
}

export async function lerMarcacao(db: Consultavel, S?: Esquemas): Promise<MarcacaoExibicao> {
  return montarMarcacao(await lerVersaoVigente(db, S));
}

/** Forma canônica dos painéis: painéis na ordem do catálogo, ids em ordem alfabética, bloco vazio fora. Igualdade de marcação e `conteudo` gravado saem daqui. */
export function normalizarPaineis(paineis: MarcacaoExibicao['paineis']): MarcacaoExibicao['paineis'] {
  const saida: MarcacaoExibicao['paineis'] = {};
  for (const painel of PAINEIS_COM_CARTOES) {
    const bloco = paineis[painel];
    if (bloco === undefined) continue;
    const lugar = Object.fromEntries(Object.entries(bloco.lugar).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
    const desabilitar = [...new Set(bloco.desabilitar)].sort();
    if (Object.keys(lugar).length > 0 || desabilitar.length > 0) saida[painel] = { lugar, desabilitar };
  }
  return saida;
}

/** Contagem do log `exibicao.gravada`: só números, nunca o conteúdo nem id de cartão (M10.2). Conta por valor EFETIVO (lugar e habilitada), não por entrada. */
export type ResumoGravacao = {
  lugaresMudados: number;
  habilitadasMudadas: number;
  /** Total desabilitado por painel depois da gravação (M10.2: detecta desabilitar em massa, T11). */
  desabilitadasPorPainel: Partial<Record<PainelComCartoes, number>>;
  desabilitadasTotal: number;
};

export function resumirMudanca(antes: MarcacaoExibicao, depois: MarcacaoExibicao): ResumoGravacao {
  let lugaresMudados = 0;
  let habilitadasMudadas = 0;
  for (const c of CATALOGO_CARTOES) {
    if (c.grupo === 'percepcao') continue;
    if (lugarEfetivo(c.painel, c.id, antes) !== lugarEfetivo(c.painel, c.id, depois)) lugaresMudados++;
    if (habilitadaEfetiva(c.painel, c.id, antes) !== habilitadaEfetiva(c.painel, c.id, depois)) habilitadasMudadas++;
  }
  const desabilitadasPorPainel: ResumoGravacao['desabilitadasPorPainel'] = {};
  let desabilitadasTotal = 0;
  for (const painel of PAINEIS_COM_CARTOES) {
    const n = depois.paineis[painel]?.desabilitar.length ?? 0;
    if (n > 0) desabilitadasPorPainel[painel] = n;
    desabilitadasTotal += n;
  }
  return { lugaresMudados, habilitadasMudadas, desabilitadasPorPainel, desabilitadasTotal };
}

export type ResultadoGravacao =
  | { tipo: 'gravada'; marcacao: MarcacaoExibicao; revisaoBase: number; resumo: ResumoGravacao }
  /** Corpo igual à vigente: nada é gravado e a gravação não conta no limite por hora. */
  | { tipo: 'igual'; marcacao: MarcacaoExibicao }
  /** `revisao` diferente da vigente, ou a corrida perdida para outra gravação (`revisao_base` única). */
  | { tipo: 'revisao-velha' };

/**
 * `PUT /exibicao` (pedidos 117 e 122, B3b-2; ADR 0040): grava uma versão nova com os dois controles de uma vez, sobre a `revisao` que a tela leu. Numa transação só: lê a
 * vigente, recusa revisão velha, devolve a vigente se o corpo for igual a ela e insere com `ON CONFLICT (revisao_base) DO NOTHING`; quem perde a corrida recebe `revisao-velha`
 * e nada é gravado (S6). O banco é o juiz: o `WHERE` do INSERT confere a base com o `max(versao_id)`. `pool` é o da API (`dspd_api`, com INSERT só de `conteudo` e `revisao_base`).
 */
export async function gravarMarcacao(pool: PoolLike, corpo: CorpoMarcacaoExibicao, S?: Esquemas): Promise<ResultadoGravacao> {
  return emTransacao(pool, async (cx) => {
    const vigente = montarMarcacao(await lerVersaoVigente(cx, S));
    if (corpo.revisao !== vigente.revisao) return { tipo: 'revisao-velha' } as const;
    const paineis = normalizarPaineis(corpo.paineis);
    if (JSON.stringify(paineis) === JSON.stringify(normalizarPaineis(vigente.paineis))) return { tipo: 'igual', marcacao: vigente } as const;
    const linha = await inserirVersao(cx, { versao: 2, paineis }, vigente.revisao, S);
    if (linha === null) return { tipo: 'revisao-velha' } as const;
    const marcacao = montarMarcacao({ versaoId: linha.versaoId, conteudo: { versao: 2, paineis }, registradoEm: linha.registradoEm });
    return { tipo: 'gravada', marcacao, revisaoBase: vigente.revisao, resumo: resumirMudanca(vigente, marcacao) } as const;
  });
}
