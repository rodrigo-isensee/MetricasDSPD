import { METRICAS_ORIGEM_REAL, origemDaMetrica, type MetricaId } from '@metricas-dspd/contratos';
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { datasProjetoDeVersoes } from '../src/modulos/metricas/mapa.js';
import { lerPrazosDosProjetos, lerVinculos, type LinhaCard, type LinhaColunaReal, type LinhaTransicao, type LinhaVersaoPrazo } from '../src/modulos/metricas/repositorio.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarDublePg, type Chamada, type Respondedor } from './duble-pg.js';

// Pedido 110, L6 (Q-10 refeita e Q-16): o server só lê o histórico do prazo (`dim_card_versao`) e o entrega ao E6 da base real; a biblioteca escolhe o instante do
// compromisso, a versão vigente e os replanejamentos. O E6 ainda não está no mapa real (a leitura precisa do GRANT de colunas em `dim_card_versao`, fora deste lote):
// o teste do serviço o põe no mapa só dentro deste arquivo, para provar o encaixe.
const REAL = montarEsquemas('r_');
const AGORA = new Date('2026-10-10T15:00:00Z');
const t = (iso: string): number => Date.parse(iso);

const projeto = (id: string): LinhaCard => ({
  card_id: id, tipo: 'Trabalho de produto', classe_servico: null, sistema: null, area_solicitante: null, fornecedor: null, objetivo_estrategico: null, card_pai: null,
  criado_em: new Date('2026-06-01T12:00:00Z'), comprometido_em: new Date('2026-06-02T12:00:00Z'), iniciado_em: new Date('2026-07-01T12:00:00Z'), saiu_backlog_em: new Date('2026-06-02T12:00:00Z'),
  concluido_em: new Date('2026-09-30T12:00:00Z'), arquivado_em: null, motivo_descarte: null, tamanho_declarado: null, titulo: 'Projeto de teste', granularidade: 'projeto',
  equipe: 'Time A', quadro_id: '35', coluna_atual_id: '4', excluido_em: null, eh_subtarefa: false, data_acordada: null,
  responsabilidade_atraso: null, origem_demanda: null, fase_deteccao: null, severidade: null, origem_bug: null, causa_raiz: null, adicionado_apos_inicio_pai: false,
});
const col = (id: string, nome: string, tipo: string, papel: string, ordem: number): LinhaColunaReal =>
  ({ quadro_id: '35', coluna_id: id, nome, tipo_coluna: tipo, papel, ordem, limite_wip: 0, equipe: 'Time A' });
const COLUNAS = [col('1', 'Backlog', 'fila', 'backlog', 1), col('2', 'Comprometido', 'fila', 'compromisso', 2), col('3', 'Fazendo', 'execucao', 'trabalho', 3), col('4', 'Entregue', 'execucao', 'entrega', 4)];
const VERSOES_COLUNA = COLUNAS.map((c) => ({ quadro_id: '35', coluna_id: c.coluna_id, tipo_coluna: c.tipo_coluna, vigente_de: '2020-01-01', vigente_ate: null, motivo: 'carga_inicial' }));
const tr = (id: string, de: string | null, para: string, iso: string): LinhaTransicao =>
  ({ card_id: id, quadro_id: '35', coluna_origem_id: de, coluna_destino_id: para, tipo_coluna: null, direcao: 'avanco', ocorrido_em: t(iso) });
/** Projeto que passou pela coluna Comprometido em 02/06 e foi entregue em 30/09; o outro foi direto do backlog ao trabalho. */
const transicoes = (comCompromisso: string[], semCompromisso: string[]): LinhaTransicao[] => [
  ...comCompromisso.flatMap((id) => [tr(id, null, '1', '2026-06-01T12:00:00Z'), tr(id, '1', '2', '2026-06-02T11:00:00Z'), tr(id, '2', '3', '2026-07-01T12:00:00Z'), tr(id, '3', '4', '2026-09-30T13:00:00Z')]),
  ...semCompromisso.flatMap((id) => [tr(id, null, '1', '2026-06-01T12:00:00Z'), tr(id, '1', '3', '2026-07-01T12:00:00Z'), tr(id, '3', '4', '2026-09-30T13:00:00Z')]),
];

type Dados = { cards: LinhaCard[]; transicoes: LinhaTransicao[]; versoes: LinhaVersaoPrazo[] };
function banco(d: Dados): Respondedor {
  return (c: Chamada) => {
    const x = c.texto;
    if (x.includes('FROM r_dspd_bm.dim_card_versao')) return d.versoes;
    if (x.includes('FROM r_dspd_bm.dim_card')) return d.cards;
    if (x.includes('vw_transicao_canonica')) return d.transicoes;
    if (x.includes('FROM r_dspd_bm.ref_coluna c')) return COLUNAS;
    if (x.includes('FROM r_dspd_bm.ref_coluna')) return VERSOES_COLUNA;
    if (x.includes('FROM r_dspd_bm.ref_time')) return [{ nome: 'Time A', rotulo: 'Time A', quadro_id: null }];
    if (x.includes('.ctl_coleta')) return [{ coleta_id: '9', finalizado_em: new Date('2026-10-09T12:00:00Z') }];
    if (x.includes('FROM r_dspd_core.ref_versao_criterio v')) return [];
    if (x.includes('FROM r_dspd_core.ref_versao_criterio')) return [{ versao_id: '1' }];
    return [];
  };
}
const versao = (card_id: string, iso: string, data_acordada: string | null): LinhaVersaoPrazo => ({ card_id, vigente_de: t(iso), data_acordada });

describe('lerPrazosDosProjetos e datasProjetoDeVersoes (pedido 110, L6)', () => {
  it('lê só card, instante da versão e prazo de dim_card_versao, dos projetos, sem coluna de pessoa e sem escrever', async () => {
    const d = criarDublePg(() => []);
    await lerPrazosDosProjetos(d.pool, REAL);
    expect(d.chamadas).toHaveLength(1);
    const sql = d.chamadas[0]!.texto;
    expect(sql).toMatch(/^SELECT v\.card_id, \(extract\(epoch FROM v\.vigente_de\) \* 1000\)::float8 AS vigente_de, to_char\(v\.data_acordada, 'YYYY-MM-DD'\) AS data_acordada/);
    expect(sql).toContain('FROM r_dspd_bm.dim_card_versao v');
    expect(sql).toContain("c.granularidade = 'projeto'");
    expect(sql).not.toMatch(/responsaveis|SELECT \*|INSERT|UPDATE|DELETE|dspd_ac/);
    expect(d.chamadas[0]!.valores).toEqual([]);
  });

  it('agrupa as versões por projeto sem escolher nada: ordem, instante e prazo nulo seguem como vieram', () => {
    const mapa = datasProjetoDeVersoes([
      versao('P1', '2026-07-01T00:00:00Z', '2026-09-20'),
      versao('P2', '2026-06-01T00:00:00Z', null),
      versao('P1', '2026-06-01T00:00:00Z', '2026-09-15'),
    ]);
    expect(Object.keys(mapa).sort()).toEqual(['P1', 'P2']);
    expect(mapa['P1']!.versoes).toEqual([
      { vigente_desde: t('2026-07-01T00:00:00Z'), data_acordada: '2026-09-20' },
      { vigente_desde: t('2026-06-01T00:00:00Z'), data_acordada: '2026-09-15' },
    ]);
    expect(mapa['P2']!.versoes).toEqual([{ vigente_desde: t('2026-06-01T00:00:00Z'), data_acordada: null }]);
    expect(datasProjetoDeVersoes([])).toEqual({});
  });
});

describe('E6 na base real: o server entrega o histórico do prazo e a biblioteca decide (pedido 110, L6)', () => {
  const mapaReal = METRICAS_ORIGEM_REAL as Set<MetricaId>;
  beforeAll(() => { mapaReal.add('E6'); });
  afterAll(() => { mapaReal.delete('E6'); });

  type RE6 = { projetos: { cardId: string; deslizeDiasUteis: number; replanejamentos: number }[]; semData: number; semEntradaNoCompromisso: number };
  const e6 = async (d: Dados) => {
    const dub = criarDublePg(banco(d));
    const app = await buildApp({ db: dub.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
    const r = await app.inject('/api/v1/metricas/E6?periodo=12m');
    expect(r.statusCode).toBe(200);
    return { j: r.json() as RE6, dub };
  };

  it('com E6 no mapa o prazo vem da versão vigente na entrada (não do prazo de hoje) e os três casos sem data saem contados à parte', async () => {
    expect(origemDaMetrica('E6')).toBe('real');
    const { j, dub } = await e6({
      cards: ['OK', 'SEMVERSAO', 'SEMPRAZO', 'NUNCA'].map(projeto),
      transicoes: transicoes(['OK', 'SEMVERSAO', 'SEMPRAZO'], ['NUNCA']),
      versoes: [
        // OK: prazo 29/09 na entrada (02/06 08:00 local = 11:00Z); a versão de agosto o muda para 30/10 e conta como replanejamento
        versao('OK', '2026-06-01T12:00:00Z', '2026-09-29'),
        versao('OK', '2026-08-01T12:00:00Z', '2026-10-30'),
        // SEMVERSAO: a única versão começa depois da entrada no compromisso
        versao('SEMVERSAO', '2026-06-05T12:00:00Z', '2026-09-30'),
        // SEMPRAZO: a versão vigente na entrada não tem prazo
        versao('SEMPRAZO', '2026-06-01T12:00:00Z', null),
        versao('SEMPRAZO', '2026-07-01T12:00:00Z', '2026-09-30'),
        // NUNCA: tem prazo, mas nunca passou pela coluna Comprometido (sem fallback)
        versao('NUNCA', '2026-06-01T12:00:00Z', '2026-09-30'),
      ],
    });
    expect(SCHEMAS_RESULTADO.E6.safeParse(j).success).toBe(true);
    expect(j.projetos).toEqual([expect.objectContaining({ cardId: 'OK', deslizeDiasUteis: 1, replanejamentos: 1 })]);
    expect(j.semData).toBe(2);
    expect(j.semEntradaNoCompromisso).toBe(1);
    expect(dub.chamadas.filter((c) => /dim_card_versao/.test(c.texto))).toHaveLength(1);
  });

  it('o resultado fica no cache: a segunda consulta não lê dim_card_versao de novo', async () => {
    const dub = criarDublePg(banco({ cards: [projeto('OK')], transicoes: transicoes(['OK'], []), versoes: [versao('OK', '2026-06-01T12:00:00Z', '2026-09-30')] }));
    const app = await buildApp({ db: dub.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
    expect((await app.inject('/api/v1/metricas/E6?periodo=12m')).statusCode).toBe(200);
    expect((await app.inject('/api/v1/metricas/E6?periodo=12m')).statusCode).toBe(200);
    expect(dub.chamadas.filter((c) => /dim_card_versao/.test(c.texto))).toHaveLength(1);
  });

  it('as outras métricas do fluxo nunca leem dim_card_versao (a leitura nova é só do E6)', async () => {
    const dub = criarDublePg(banco({ cards: [projeto('OK')], transicoes: transicoes(['OK'], []), versoes: [] }));
    const app = await buildApp({ db: dub.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
    for (const id of ['O1', 'T11', 'E1']) expect((await app.inject(`/api/v1/metricas/${id}`)).statusCode).toBe(200);
    expect(dub.chamadas.filter((c) => /dim_card_versao/.test(c.texto))).toHaveLength(0);
  });
});

describe('lerVinculos e T13 na base real (pedido 110, L7, Q-12)', () => {
  it('lê só ids, o booleano do outro quadro e instantes de fato_vinculo, só predecessor, sem coluna de pessoa e sem escrever', async () => {
    const criado = new Date('2026-10-01T12:00:00Z');
    const linha = { card_id: 'a', card_relacionado_id: 'b', outro_quadro: null, criado_em: criado, removido_em: null, anterior_a_coleta: true };
    const d = criarDublePg(() => [linha]);
    expect(await lerVinculos(d.pool, REAL)).toEqual([linha]);
    expect(d.chamadas).toHaveLength(1);
    const sql = d.chamadas[0]!.texto;
    expect(sql).toContain('FROM r_dspd_bm.fato_vinculo');
    expect(sql).toContain("tipo_vinculo = 'predecessor'");
    expect(sql).not.toMatch(/responsaveis|titulo|quadro_relacionado_id|SELECT \*|INSERT|UPDATE|DELETE|dspd_ac/);
    expect(d.chamadas[0]!.valores).toEqual([]);
  });

  describe('com T13 no mapa real', () => {
    const mapaReal = METRICAS_ORIGEM_REAL as Set<MetricaId>;
    beforeAll(() => { mapaReal.add('T13'); });
    afterAll(() => { mapaReal.delete('T13'); });

    it('o serviço lê fato_vinculo uma vez e entrega os vínculos ao T13 (o vínculo anterior à coleta, para outro quadro, conta); as outras métricas do fluxo nunca o leem', async () => {
      type Bloco = { granularidade: string; entregas: { k: number; n: number } };
      const demanda = { ...projeto('D1'), granularidade: 'story' };
      const base = banco({ cards: [demanda], transicoes: transicoes(['D1'], []), versoes: [] });
      const vinculo = { card_id: 'D1', card_relacionado_id: 'X9', outro_quadro: true, criado_em: new Date('2026-10-09T12:00:00Z'), removido_em: null, anterior_a_coleta: true };
      const comVinculo = async (linhas: unknown[]) => {
        const dub = criarDublePg((c) => (c.texto.includes('FROM r_dspd_bm.fato_vinculo') ? linhas : base(c)));
        const app = await buildApp({ db: dub.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
        const r = await app.inject('/api/v1/metricas/T13?periodo=12m');
        expect(r.statusCode).toBe(200);
        return { dub, app, corpo: r.json() as { porGranularidade: Bloco[] } };
      };
      // sem vínculo na base o card entregue "não dependeu"; com o vínculo (criado só depois da entrega, mas anterior à coleta) ele "dependeu": o efeito é do que o dublê entrega
      const sem = await comVinculo([]);
      const com = await comVinculo([vinculo]);
      const dados = (c: { corpo: { porGranularidade: Bloco[] } }): Bloco => c.corpo.porGranularidade.find((b) => b.granularidade === 'story')!;
      expect(JSON.stringify(sem.corpo)).not.toEqual(JSON.stringify(com.corpo));
      expect(dados(sem).entregas).toMatchObject({ k: 0, n: 1 });
      expect(dados(com).entregas).toMatchObject({ k: 1, n: 1 });
      const dub = com.dub;
      expect(dub.chamadas.filter((c) => /fato_vinculo/.test(c.texto))).toHaveLength(1);
      const app = com.app;
      expect((await app.inject('/api/v1/metricas/O1')).statusCode).toBe(200);
      expect(dub.chamadas.filter((c) => /fato_vinculo/.test(c.texto))).toHaveLength(1);
    });
  });
});
