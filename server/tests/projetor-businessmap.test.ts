import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { EtapaDeteccao, FaseDeteccao } from '@metricas-dspd/contratos';
import { ErroColetaBm } from '../src/modulos/businessmap/coleta.js';
import { agrupar, instanteDoBm, type Referencia } from '../src/modulos/businessmap/normalizador.js';
import {
  analisarArgumentosProjetor, chaveNotaViaTempos, executarProjetor, projetarBusinessMap, projetarFasesDeteccao, TABELAS_LIMPAS_NA_RECONSTRUCAO, TAMANHO_LOTE,
} from '../src/modulos/businessmap/projetor.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// F4 do plano 052: o projetor contra um banco falso (sem PostgreSQL); o comportamento real fica em projetor-businessmap.pg.test.ts.
const S = montarEsquemas('');
const AGORA = new Date('2026-11-02T12:00:00Z');
const V = { vigente_de: '2020-01-01', vigente_ate: null, motivo: null };
const REF_LINHAS: Record<string, unknown[]> = {
  ref_coluna: [
    { ...V, quadro_id: 'Q', coluna_id: '2', workflow_id: 'W', section: 2, eh_descarte: false, papel: 'compromisso', tipo_coluna: 'fila', ordem: 2 },
    { ...V, quadro_id: 'Q', coluna_id: '3', workflow_id: 'W', section: 3, eh_descarte: false, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 3 },
    { ...V, quadro_id: 'Q', coluna_id: '8', workflow_id: 'W', section: 4, eh_descarte: true, papel: null, tipo_coluna: null, ordem: 8 },
    { ...V, quadro_id: 'Q', coluna_id: '9', workflow_id: 'W', section: 4, eh_descarte: false, papel: 'entrega', tipo_coluna: 'execucao', ordem: 9 },
    // vigência antiga de entrega, depois trabalho (A1 do review do 4a): o card nela hoje não está em marco de saída
    { ...V, vigente_ate: '2026-10-31', quadro_id: 'Q', coluna_id: '10', workflow_id: 'W', section: 4, eh_descarte: false, papel: 'entrega', tipo_coluna: 'execucao', ordem: 10 },
    { ...V, vigente_de: '2026-10-31', quadro_id: 'Q', coluna_id: '10', workflow_id: 'W', section: 3, eh_descarte: false, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 10 },
  ],
  ref_dominio: [{ campo: 'campo_customizado', codigo: '5001', rotulo: 'fornecedor' }, { campo: 'campo_customizado', codigo: '52', rotulo: 'finalidade_principal' }, { campo: 'motivo_bloqueio', codigo: '11', rotulo: 'Dependência Externa' }],
  ref_workflow: [{ ...V, quadro_id: 'Q', workflow_id: 'W', nivel: 'story' }],
  ref_time_workflow: [{ ...V, workflow_id: 'W', time_id: 1, situacao: 'time' }],
  ref_time: [{ ...V, time_id: 1, nome: 'Time A' }],
  ref_tipo_card: [{ ...V, tipo_id: '10', eh_item: true, categoria: 'bug_interno' }, { ...V, tipo_id: '12', eh_item: false, categoria: null }],
};
const stg = (id: string, payload: Record<string, unknown> = {}, sk = Number(id) * 10) => ({
  stg_sk: String(sk), id_origem: id, excluido_detectado: false, fora_do_recorte: false, coletado_em: new Date('2026-11-01T09:00:00Z'),
  payload: { card_id: Number(id), type_id: 10, created_at: '2026-10-01T10:00:00Z', board_id: 'Q', workflow_id: 'W', column_id: 3, title: 'T', ...payload },
});
const rev = (card: string, coluna: number, start: unknown, end: string | null = null): { card_id: string; payload: Record<string, unknown> } => ({ card_id: card, payload: { board_id: 'Q', workflow_id: 'W', column_id: coluna, start, end } });

interface Cenario {
  ids?: string[];
  stg?: ReturnType<typeof stg>[];
  revisoes?: ReturnType<typeof rev>[];
  pais?: { id_origem: string; tipo: string | null }[];
  versoes?: Record<string, unknown>[];
  dimCard?: { card_id: string; responsaveis: string[] }[];
  versaoDoResponsavel?: { vigente_de: Date; responsaveis: string[] | null };
  bloqueios?: Record<string, unknown>[];
  fatos?: Record<string, unknown>[];
  calendario?: boolean;
  trava?: boolean;
  /** 110 (L7): versões do `stg_card` com a lista de vínculos e o quadro mais recente de cada card. */
  versoesVinculo?: { id_origem: string; coletado_em: Date; linked_cards: unknown }[];
  quadros?: { id_origem: string; quadro_id: string | null }[];
  /** K-567 (A2): a cadeia de marcas de exclusão do `stg_card`, uma linha por versão, em ordem. */
  cadeia?: { id_origem: string; excluido_detectado: boolean; coletado_em: Date }[];
}
function montar(c: Cenario) {
  const ids = c.ids ?? (c.stg ?? []).map((x) => x.id_origem);
  const responder = (q: Chamada): Resposta => {
    const t = q.texto;
    const n = (t.match(/\(\$/g) ?? []).length;
    if (t.includes('pg_try_advisory_lock')) return [{ ok: c.trava !== false }];
    if (t.includes("'projecao'")) return [{ coleta_id: '88' }];
    for (const [tabela, linhas] of Object.entries(REF_LINHAS)) if (t.includes(`FROM dspd_bm.${tabela}`)) return linhas as never[];
    if (t.startsWith('SELECT DISTINCT id_origem')) return ids.filter((i) => i > (q.valores[0] as string)).slice(0, TAMANHO_LOTE).map((id_origem) => ({ id_origem }));
    if (t.includes('SELECT DISTINCT ON (id_origem) stg_sk')) return (c.stg ?? []).filter((x) => (q.valores[0] as string[]).includes(x.id_origem));
    if (t.startsWith('SELECT id_origem, excluido_detectado, coletado_em FROM dspd_bm.stg_card')) return c.cadeia ?? [];
    if (t.includes("payload -> 'is_blocked'")) return c.bloqueios ?? [];
    if (t.includes('AS ini')) return c.fatos ?? [];
    if (t.includes('ref_calendario_aplicacao')) return c.calendario === true ? [{ calendario_id: '1', offset_minutos: 0 }] : [];
    if (t.includes("payload -> 'linked_cards' AS linked_cards")) return c.versoesVinculo ?? [];
    if (t.startsWith('SELECT DISTINCT ON (id_origem) id_origem, quadro_id')) return c.quadros ?? [];
    if (t.includes('FROM dspd_bm.stg_revision')) return c.revisoes ?? [];
    if (t.includes("payload ->> 'type_id' AS tipo")) return c.pais ?? [];
    if (t.includes('SELECT DISTINCT ON (card_id) card_id, vigente_de')) return c.versoes ?? [];
    if (t.includes('SELECT card_id, responsaveis FROM dspd_bm.dim_card WHERE')) return c.dimCard ?? [];
    if (t.includes('SELECT vigente_de, responsaveis FROM dspd_bm.dim_card_versao')) return c.versaoDoResponsavel === undefined ? [] : [c.versaoDoResponsavel];
    if (t.startsWith('INSERT INTO dspd_bm.evt_card') || t.startsWith('INSERT INTO dspd_bm.fato_transicao') || t.startsWith('INSERT INTO dspd_bm.fato_bloqueio') || t.startsWith('INSERT INTO dspd_bm.dim_card_versao')) return { rows: [], rowCount: n };
    return [];
  };
  return criarDublePg(responder);
}
const com = (d: ReturnType<typeof montar>, trecho: string): Chamada[] => d.chamadas.filter((x) => x.texto.includes(trecho));
const proj = (d: ReturnType<typeof montar>, extra: Record<string, unknown> = {}) => projetarBusinessMap({ pool: d.pool, S, agora: () => AGORA, ...extra });

describe('projetarBusinessMap (F4)', () => {
  it('projeta fatos, versão e projeção numa transação, registra a execução e as contagens (só números) e conta o que ficou de fora', async () => {
    const d = montar({
      stg: [
        stg('1', { linked_cards: [{ card_id: 9, link_type: 'parent' }, { card_id: 'x', link_type: 'parent' }, null] }),
        stg('2', { created_at: 'sem data' }),
        stg('3', { type_id: 12 }),
      ],
      revisoes: [rev('1', 2, '2026-10-02 10:00:00'), rev('1', 3, '2026-10-03 10:00:00'), rev('1', 3, '2026-10-03 10:00:00', '2026-10-04 10:00:00'), rev('1', 3, 'sem data'), rev('1', 3, '2026-10-05 10:00:00'), { card_id: '1', payload: { start: '2026-10-06 10:00:00' } }, { card_id: '1', payload: { column_id: {}, start: '2026-10-06 10:00:00' } }],
      pais: [{ id_origem: '9', tipo: '12' }, { id_origem: '8', tipo: null }],
    });
    const r = await proj(d);
    expect(r).toMatchObject({
      coletaId: 88, cards: 3, semCriacao: 1, versoes: 2, eventos: { lidos: 2, inseridos: 2 }, transicoes: { lidas: 3, inseridas: 3, semInstante: 3 }, responsaveisGravados: 0,
    });
    expect(r.notas).toMatchObject({ pai_sprint: 1, nao_item: 1 });
    expect(d.chamadas[0]!.texto).toBe('BEGIN');
    expect(d.chamadas.at(-1)!.texto).toBe('COMMIT');
    expect(com(d, 'INSERT INTO dspd_bm.evt_card')[0]!.texto).toContain('ON CONFLICT ON CONSTRAINT uq_evt_card DO NOTHING');
    const fato = com(d, 'INSERT INTO dspd_bm.fato_transicao')[0]!;
    expect(fato.texto).toContain('ON CONFLICT ON CONSTRAINT uq_fato_transicao DO NOTHING');
    expect(fato.valores).toContain('revision');
    expect(com(d, 'INSERT INTO dspd_bm.dim_card_versao')[0]!.texto).toContain('ON CONFLICT ON CONSTRAINT uq_dim_card_versao DO NOTHING');
    expect(com(d, 'DELETE FROM dspd_bm.dim_card WHERE')[0]!.valores).toEqual([['1', '3']]);
    expect(com(d, 'INSERT INTO dspd_bm.dim_card ')[0]!.texto).toContain('::text[]');
    // 105 (O22, B7b): o DELETE + INSERT zera o primeiro toque; ele se refaz do controle e da staging do toque, para os mesmos cards, depois do INSERT, sem API
    const toque = com(d, 'UPDATE dspd_bm.dim_card d SET primeiro_toque_em')[0]!;
    expect(toque.valores).toEqual([['1', '3']]);
    expect(d.chamadas.indexOf(toque)).toBeGreaterThan(d.chamadas.indexOf(com(d, 'INSERT INTO dspd_bm.dim_card ')[0]!));
    expect(com(d, 'UPDATE dspd_bm.ctl_coleta')[0]!.valores[0]).toBe(88);
    const entidades = com(d, 'INSERT INTO dspd_bm.ctl_coleta_contagem').map((x) => x.valores[1]);
    expect(entidades).toEqual(expect.arrayContaining(['projecao_card', 'projecao_transicao', 'projecao_evento', 'projecao_versao', 'nota_pai_sprint']));
    // nenhuma contagem leva id de card, de coluna ou nome: as entidades são nomes fixos
    expect(entidades.every((e) => /^[a-z_]+$/.test(String(e)))).toBe(true);
  });

  it('K-567 (A2): a cadeia de marcas do card vira os eventos de exclusão e de volta, na ordem das versões', async () => {
    const em = (h: string) => new Date(`2026-11-01T${h}:00Z`);
    const d = montar({
      stg: [stg('1')],
      cadeia: [
        { id_origem: '1', excluido_detectado: false, coletado_em: em('08') },
        { id_origem: '1', excluido_detectado: true, coletado_em: em('09') },
        { id_origem: '1', excluido_detectado: false, coletado_em: em('10') },
      ],
    });
    await proj(d);
    const evt = com(d, 'INSERT INTO dspd_bm.evt_card')[0]!;
    const todos = evt.valores.flat() as unknown[];
    expect(todos).toEqual(expect.arrayContaining(['excluido_detectado', 'restaurado', em('09'), em('10')]));
  });

  it('pagina a staging por id: lê lotes até acabar', async () => {
    const ids = Array.from({ length: TAMANHO_LOTE + 1 }, (_, i) => String(1000 + i));
    const d = montar({ ids });
    const r = await proj(d);
    expect(r.cards).toBe(0);
    expect(com(d, 'SELECT DISTINCT id_origem')).toHaveLength(3);
    expect(com(d, 'SELECT DISTINCT id_origem')[1]!.valores).toEqual([ids[TAMANHO_LOTE - 1]]);
  });

  it('105: a fase de detecção já gravada na versão vigente passa adiante: não conta como mudança e vai na versão nova, sem sobrescrever', async () => {
    const atual = (id: string, titulo: string) => ({
      card_id: id, vigente_de: new Date('2026-10-01T00:00:00Z'), responsaveis: ['7'], titulo, tipo: 'Bug interno', granularidade: 'story', equipe: 'Time A', quadro_id: 'Q', coluna_atual_id: '3', card_pai: null,
      motivo_descarte: null, fase_deteccao: 'Produção', fora_do_recorte: false,
    });
    const d = montar({ stg: [stg('1'), stg('2')], versoes: [atual('1', 'T'), atual('2', 'Outro título')], dimCard: [{ card_id: '1', responsaveis: ['7'] }, { card_id: '2', responsaveis: ['7'] }] });
    const r = await proj(d);
    expect(r.versoes).toBe(1);
    const v = com(d, 'INSERT INTO dspd_bm.dim_card_versao')[0]!;
    expect(v.valores[0]).toBe('2');
    expect(v.valores).toContain('Produção');
  });

  it('SCD2: versão igual não gera versão; atributo mudado gera uma, com vigente_de depois da anterior; o conjunto de responsáveis é copiado', async () => {
    const atual = (id: string, titulo: string, vigente: string) => ({
      card_id: id, vigente_de: new Date(vigente), responsaveis: ['7'], titulo, tipo: 'Bug interno', granularidade: 'story', equipe: 'Time A', quadro_id: 'Q', coluna_atual_id: '3', card_pai: null,
      motivo_descarte: null, fora_do_recorte: false,
    });
    const d = montar({
      stg: [stg('1'), stg('2')],
      versoes: [atual('1', 'T', '2026-10-01T00:00:00Z'), atual('2', 'Outro título', '2026-11-05T00:00:00Z')],
      dimCard: [{ card_id: '1', responsaveis: ['7'] }],
    });
    const r = await proj(d);
    expect(r.versoes).toBe(1);
    const v = com(d, 'INSERT INTO dspd_bm.dim_card_versao')[0]!;
    expect(v.valores[0]).toBe('2');
    expect((v.valores[1] as Date).toISOString()).toBe('2026-11-05T00:00:00.001Z');
    expect(v.valores).toContainEqual(['7']);
    // dim_card refeita com o conjunto que já estava gravado, não com o do staging (que não tem responsável)
    expect(com(d, 'INSERT INTO dspd_bm.dim_card ')[0]!.valores).toContainEqual(['7']);
  });

  it('K-567 L3a: a marca fora_do_recorte da staging vai a dim_card e à versão nova (saída gera versão); sem mudança de marca, nenhuma versão', async () => {
    const vigente = (id: string, fora: boolean) => ({
      card_id: id, vigente_de: new Date('2026-10-01T00:00:00Z'), responsaveis: ['7'], titulo: 'T', tipo: 'Bug interno', granularidade: 'story', equipe: 'Time A', quadro_id: 'Q', coluna_atual_id: '3', card_pai: null,
      motivo_descarte: null, fora_do_recorte: fora,
    });
    const d = montar({
      stg: [stg('1'), { ...stg('2'), fora_do_recorte: true }],
      versoes: [vigente('1', false), vigente('2', false)],
      dimCard: [{ card_id: '1', responsaveis: ['7'] }, { card_id: '2', responsaveis: ['7'] }],
    });
    const r = await proj(d);
    expect(r.versoes).toBe(1);
    const v = com(d, 'INSERT INTO dspd_bm.dim_card_versao')[0]!;
    expect(v.valores[0]).toBe('2');
    expect(v.texto).toContain('fora_do_recorte');
    expect(v.valores).toContain(true);
    expect(com(d, 'SELECT DISTINCT ON (id_origem) stg_sk')[0]!.texto).toContain('fora_do_recorte');
    expect(com(d, 'INSERT INTO dspd_bm.dim_card ')[0]!.texto).toContain('fora_do_recorte');
  });

  it('119 C1 (E1.83): a finalidade principal (campo 52) vai a dim_card e à versão nova; troca de valor gera versão (SCD2), valor igual e valor desconhecido (nulo) não; nada é sobrescrito', async () => {
    const vigente = (id: string, finalidade: string | null) => ({
      card_id: id, vigente_de: new Date('2026-10-01T00:00:00Z'), responsaveis: ['7'], titulo: 'T', tipo: 'Bug interno', granularidade: 'story', equipe: 'Time A', quadro_id: 'Q', coluna_atual_id: '3', card_pai: null,
      motivo_descarte: null, fora_do_recorte: false, finalidade_principal: finalidade,
    });
    const campo52 = (id: string, valor: string) => stg(id, { custom_fields: [{ field_id: '52', valor }] });
    const d = montar({
      stg: [campo52('1', 'saude_tecnologica'), campo52('2', 'evolucao_negocio'), campo52('3', 'desconhecido')],
      versoes: [vigente('1', 'evolucao_negocio'), vigente('2', 'evolucao_negocio'), vigente('3', null)],
      dimCard: [{ card_id: '1', responsaveis: ['7'] }, { card_id: '2', responsaveis: ['7'] }, { card_id: '3', responsaveis: ['7'] }],
    });
    const r = await proj(d);
    expect(r.versoes).toBe(1);
    const v = com(d, 'INSERT INTO dspd_bm.dim_card_versao')[0]!;
    expect(v.valores[0]).toBe('1');
    expect(v.texto).toContain('finalidade_principal');
    expect(v.valores).toContain('saude_tecnologica');
    const dim = com(d, 'INSERT INTO dspd_bm.dim_card ')[0]!;
    expect(dim.texto).toContain('finalidade_principal');
    expect(dim.valores).toContain('saude_tecnologica');
    expect(dim.valores).toContain('evolucao_negocio');
    expect(dim.valores).not.toContain('desconhecido');
    expect(com(d, 'DELETE FROM dspd_bm.dim_card_versao')).toHaveLength(0);
  });

  it('119 C1 (A4): valor conhecido que vira desconhecido (opção nova no BusinessMap) grava nulo numa versão nova, sem apagar a anterior', async () => {
    const vigente = {
      card_id: '1', vigente_de: new Date('2026-10-01T00:00:00Z'), responsaveis: ['7'], titulo: 'T', tipo: 'Bug interno', granularidade: 'story', equipe: 'Time A', quadro_id: 'Q', coluna_atual_id: '3', card_pai: null,
      motivo_descarte: null, fora_do_recorte: false, finalidade_principal: 'evolucao_negocio',
    };
    const d = montar({
      stg: [stg('1', { custom_fields: [{ field_id: '52', valor: 'desconhecido' }] })],
      versoes: [vigente],
      dimCard: [{ card_id: '1', responsaveis: ['7'] }],
    });
    const r = await proj(d);
    expect(r.versoes).toBe(1);
    const v = com(d, 'INSERT INTO dspd_bm.dim_card_versao')[0]!;
    expect(v.valores[0]).toBe('1');
    expect(v.texto).toContain('finalidade_principal');
    expect(v.valores).not.toContain('evolucao_negocio');
    expect(v.valores).not.toContain('desconhecido');
    expect(com(d, 'DELETE FROM dspd_bm.dim_card_versao')).toHaveLength(0);
  });

  it('K916-B1 (119): o esforco do staging vai a dim_card e à versão nova; valor novo abre versão (SCD2), valor igual (numeric volta como texto 8.80) e card sem o campo não; nada é sobrescrito', async () => {
    const vigente = (id: string, esforco: string | null) => ({
      card_id: id, vigente_de: new Date('2026-10-01T00:00:00Z'), responsaveis: ['7'], titulo: 'T', tipo: 'Bug interno', granularidade: 'story', equipe: 'Time A', quadro_id: 'Q', coluna_atual_id: '3', card_pai: null,
      motivo_descarte: null, fora_do_recorte: false, esforco_declarado: esforco,
    });
    const d = montar({
      stg: [stg('71', { esforco: 17.6 }), stg('72', { esforco: 8.8 }), stg('73', {}), stg('74', { esforco: 4.4 })],
      versoes: [vigente('71', '8.80'), vigente('72', '8.80'), vigente('73', null), vigente('74', null)],
      dimCard: [{ card_id: '71', responsaveis: ['7'] }, { card_id: '72', responsaveis: ['7'] }, { card_id: '73', responsaveis: ['7'] }, { card_id: '74', responsaveis: ['7'] }],
    });
    const r = await proj(d);
    expect(r.versoes).toBe(2);
    const v = com(d, 'INSERT INTO dspd_bm.dim_card_versao')[0]!;
    expect(v.texto).toContain('esforco_declarado');
    expect(v.valores).toContain('71');
    expect(v.valores).toContain('74');
    expect(v.valores).toContain(17.6);
    expect(v.valores).toContain(4.4);
    expect(v.valores).not.toContain('72');
    expect(v.valores).not.toContain('73');
    const dim = com(d, 'INSERT INTO dspd_bm.dim_card ')[0]!;
    expect(dim.texto).toContain('esforco_declarado');
    expect(dim.valores).toEqual(expect.arrayContaining([17.6, 8.8, 4.4]));
    expect(com(d, 'DELETE FROM dspd_bm.dim_card_versao')).toHaveLength(0);
    expect(com(d, 'UPDATE dspd_bm.dim_card_versao')).toHaveLength(0);
  });

  it('I-2: o conjunto lido pela coleta da mesma execução entra por gravarResponsaveis; null e card sem entrada não mudam nada', async () => {
    const d = montar({ stg: [stg('1'), stg('2'), stg('3')], versaoDoResponsavel: { vigente_de: new Date('2026-10-01T00:00:00Z'), responsaveis: ['5'] } });
    const r = await proj(d, { responsaveis: new Map<string, readonly string[] | null>([['1', ['5', '6']], ['2', null]]) });
    expect(r.responsaveisGravados).toBe(0);
    expect(com(d, 'SELECT vigente_de, responsaveis FROM dspd_bm.dim_card_versao').map((x) => x.valores[0])).toEqual(['1']);
    expect(com(d, 'INSERT INTO dspd_bm.dim_card ')[0]!.valores).toContainEqual(['5', '6']);
  });

  it('I-2: responsáveis gravados contam quando a projeção os altera (dim_card ou versão)', async () => {
    const d = criarDublePg((q) => {
      const t = q.texto;
      const n = (t.match(/\(\$/g) ?? []).length;
      if (t.includes("'projecao'")) return [{ coleta_id: '88' }];
      if (t.startsWith('SELECT DISTINCT id_origem')) return (q.valores[0] as string) < '1' ? [{ id_origem: '1' }] : [];
      if (t.includes('SELECT DISTINCT ON (id_origem) stg_sk')) return [stg('1')];
      if (t.includes('SELECT vigente_de, responsaveis FROM dspd_bm.dim_card_versao')) return [{ vigente_de: new Date('2026-10-01T00:00:00Z'), responsaveis: ['5'] }];
      if (t.startsWith('UPDATE dspd_bm.dim_card SET responsaveis')) return { rows: [], rowCount: 1 };
      if (t.startsWith('INSERT INTO')) return { rows: [], rowCount: n };
      return [];
    });
    const r = await projetarBusinessMap({ pool: d.pool, S, agora: () => AGORA, responsaveis: new Map([['1', ['9']]]) });
    expect(r.responsaveisGravados).toBe(1);
  });

  it('segurança A1 (105): o relatório conta as linhas da régua de time que não existe em ref_time, só a contagem', async () => {
    const d = criarDublePg((q) => {
      const t = q.texto;
      if (t.includes("'projecao'")) return [{ coleta_id: '88' }];
      if (t.includes('FROM dspd_bm.ref_time') && !t.includes('ref_time_workflow')) return [{ time_id: 26, nome: 'a', motivo: 'carga_inicial', vigente_de: '2020-01-01', vigente_ate: null }];
      if (t.includes('FROM dspd_bm.ref_dominio') && q.valores[0] === 'tamanho_regua') {
        return [{ campo: 'tamanho_regua', codigo: '26:1', rotulo: 'P' }, { campo: 'tamanho_regua', codigo: '99:1', rotulo: 'M' }, { campo: 'tamanho_regua', codigo: '77:2', rotulo: 'G' }];
      }
      return [];
    });
    const r = await projetarBusinessMap({ pool: d.pool, S, agora: () => AGORA });
    expect(r.reguaLinhasDescartadas).toBe(2);
    const vazio = await projetarBusinessMap({ pool: criarDublePg((q) => (q.texto.includes("'projecao'") ? [{ coleta_id: '89' }] : [])).pool, S, agora: () => AGORA });
    expect(vazio.reguaLinhasDescartadas).toBe(0);
  });

  it('reconstrução limpa só a lista explícita (dim_card), nunca dim_responsavel, e não tem como chamar o BusinessMap', async () => {
    const d = montar({ stg: [stg('1')] });
    await proj(d, { reconstruir: true });
    const apagou = d.chamadas.filter((x) => /^DELETE|^TRUNCATE|^DROP/.test(x.texto)).map((x) => x.texto);
    // 105 (E7.499): dim_sprint é projeção por card, refeita no lote como dim_card; fato_sprint_filho nunca é apagada
    expect(apagou).toEqual(['DELETE FROM dspd_bm.dim_card', 'DELETE FROM dspd_bm.dim_card WHERE card_id = ANY($1::text[])', 'DELETE FROM dspd_bm.dim_sprint WHERE sprint_id = ANY($1::text[])']);
    expect([...TABELAS_LIMPAS_NA_RECONSTRUCAO]).toEqual(['dim_card']);
    expect(d.chamadas.map((x) => x.texto).join('\n')).not.toContain('dim_responsavel');
    // estrutural: o módulo do projetor não importa cliente HTTP nem a leitura de /users
    const fonte = readFileSync(new URL('../src/modulos/businessmap/projetor.ts', import.meta.url), 'utf8');
    const importa = (t: string): string => t.split('\n').filter((l) => l.startsWith('import ')).join('\n');
    expect(importa(fonte)).not.toMatch(/http|usuarios|nodemailer/);
    expect(fonte).not.toMatch(/resolverResponsaveis|fetch\(/);
    const norm = readFileSync(new URL('../src/modulos/businessmap/normalizador.ts', import.meta.url), 'utf8');
    // K-791: só o módulo puro de constantes (sem dependência, ADR 0013 §9) é aceito de plataforma/; qualquer outro import de plataforma continua proibido
    const semConstantesPuras = importa(norm).split('\n').filter((l) => !l.includes("'../../plataforma/produto-agregado.js'")).join('\n');
    expect(semConstantesPuras).not.toMatch(/http|usuarios|plataforma/);
    expect(norm).not.toMatch(/realname|fetch\(/);
  });

  it('110 (L7, Q-12): fato_vinculo sem DELETE, UPDATE só do que mudou e INSERT idempotente; outro_quadro só com os dois quadros conhecidos; só ids e instantes', async () => {
    const P = (id: number) => ({ card_id: id, link_type: 'predecessor' });
    const d = montar({
      stg: [stg('1'), stg('2')],
      versoesVinculo: [
        { id_origem: '1', coletado_em: new Date('2026-10-05T12:00:00Z'), linked_cards: [P(7), P(8), P(9)] },
        { id_origem: '1', coletado_em: new Date('2026-10-08T12:00:00Z'), linked_cards: [P(7), P(8)] },
        { id_origem: '2', coletado_em: new Date('2026-10-05T12:00:00Z'), linked_cards: [{ card_id: 1, link_type: 'parent' }] },
      ],
      quadros: [{ id_origem: '1', quadro_id: 'Q' }, { id_origem: '7', quadro_id: 'OUTRO' }, { id_origem: '8', quadro_id: 'Q' }],
    });
    const r = await proj(d);
    expect(r.vinculos).toEqual({ lidos: 3, inseridos: 0 });
    expect(d.chamadas.filter((x) => /^DELETE/.test(x.texto) && x.texto.includes('fato_vinculo'))).toEqual([]);
    const ins = com(d, 'INSERT INTO dspd_bm.fato_vinculo')[0]!;
    expect(ins.texto).toContain('ON CONFLICT ON CONSTRAINT uq_fato_vinculo DO NOTHING');
    // 7: outro quadro; 8: mesmo quadro; 9: relacionado fora da base (desconhecido, nulo)
    expect(ins.valores.slice(0, 8)).toEqual(['1', '7', 'predecessor', 'OUTRO', true, new Date('2026-10-05T12:00:00Z'), null, true]);
    expect(ins.valores.slice(10, 18)).toEqual(['1', '8', 'predecessor', 'Q', false, new Date('2026-10-05T12:00:00Z'), null, true]);
    expect(ins.valores.slice(20, 28)).toEqual(['1', '9', 'predecessor', null, null, new Date('2026-10-05T12:00:00Z'), new Date('2026-10-08T12:00:00Z'), true]);
    const up = com(d, 'UPDATE dspd_bm.fato_vinculo')[0]!;
    expect(up.texto).toContain('IS DISTINCT FROM');
    // o UPDATE nunca reescreve a história da linha: só `removido_em`, o quadro do relacionado e a marca da coleta
    const set = up.texto.slice(up.texto.indexOf(' SET ') + 5, up.texto.indexOf(' FROM '));
    expect(set).not.toMatch(/criado_em|anterior_a_coleta|tipo_vinculo|card_id|card_relacionado_id/);
    // nunca sobrescrever (K-473, A2 do L7): `removido_em` já gravado vale mais que o recalculado, no SET e na comparação que decide se há o que atualizar
    expect(set).toContain('removido_em = COALESCE(f.removido_em, v.removido_em)');
    expect(up.texto).toContain('IS DISTINCT FROM (COALESCE(f.removido_em, v.removido_em), v.quadro, v.outro)');
    expect((await proj(montar({ stg: [stg('1')] }))).vinculos).toEqual({ lidos: 0, inseridos: 0 });
  });

  it('110 (L7, Q-12): card sem quadro conhecido na base deixa o outro_quadro desconhecido (nulo), mesmo com o quadro do relacionado conhecido', async () => {
    const d = montar({
      stg: [stg('1')],
      versoesVinculo: [{ id_origem: '1', coletado_em: new Date('2026-10-05T12:00:00Z'), linked_cards: [{ card_id: 7, link_type: 'predecessor' }] }],
      quadros: [{ id_origem: '7', quadro_id: 'OUTRO' }],
    });
    await proj(d);
    const ins = com(d, 'INSERT INTO dspd_bm.fato_vinculo')[0]!;
    expect(ins.valores.slice(0, 8)).toEqual(['1', '7', 'predecessor', 'OUTRO', null, new Date('2026-10-05T12:00:00Z'), null, true]);
  });

  it('sem reconstruir nada é apagado além da projeção do lote', async () => {
    const d = montar({ stg: [stg('1')] });
    await proj(d);
    expect(d.chamadas.filter((x) => /^DELETE/.test(x.texto)).map((x) => x.texto)).toEqual(['DELETE FROM dspd_bm.dim_card WHERE card_id = ANY($1::text[])', 'DELETE FROM dspd_bm.dim_sprint WHERE sprint_id = ANY($1::text[])']);
  });

  it('nenhum card com criação utilizável: fatos e dim_card não são tocados', async () => {
    const d = montar({ stg: [stg('1', { created_at: 'x' })] });
    const r = await proj(d);
    expect(r).toMatchObject({ cards: 1, semCriacao: 1, versoes: 0 });
    expect(com(d, 'INSERT INTO dspd_bm.dim_card')).toHaveLength(0);
    expect(com(d, 'DELETE FROM dspd_bm.dim_card WHERE')).toHaveLength(0);
  });
});

describe('projetarBusinessMap: bordas do banco', () => {
  it('rowCount nulo conta zero; transição sem quadro nem workflow no registro vale o do card; sem esquema informado usa o do ambiente', async () => {
    const d = criarDublePg((q) => {
      const t = q.texto;
      if (t.includes("'projecao'")) return [{ coleta_id: '88' }];
      if (t.startsWith('SELECT DISTINCT id_origem')) return (q.valores[0] as string) < '1' ? [{ id_origem: '1' }] : [];
      if (t.includes('SELECT DISTINCT ON (id_origem) stg_sk')) return [stg('1')];
      if (t.includes('FROM dspd_bm.stg_revision')) return [{ card_id: '1', payload: { column_id: 3, start: '2026-10-07 10:00:00' } }];
      if (t.startsWith('INSERT INTO dspd_bm.evt_card')) return { rows: [], rowCount: null } as unknown as Resposta;
      return [];
    });
    const r = await projetarBusinessMap({ pool: d.pool, agora: () => AGORA });
    expect(r).toMatchObject({ cards: 1, eventos: { lidos: 1, inseridos: 0 }, transicoes: { lidas: 1 } });
    expect(com(d, 'INSERT INTO dspd_bm.fato_transicao')[0]!.valores).toContain('3');
  });
});

describe('projetarBusinessMap: evt_bloqueio (lote 4a do 075)', () => {
  const ver = (id: string, hora: number, extra: Record<string, unknown> = {}) => ({
    id_origem: id, coletado_em: new Date(Date.UTC(2026, 10, 1, hora)), excluido_detectado: false, is_blocked: false, block_reason_id: null, column_id: 3, archived_at: null, custom_fields: null, ...extra,
  });
  const gravados = (d: ReturnType<typeof montar>) => com(d, 'INSERT INTO dspd_bm.evt_bloqueio').flatMap((x) => {
    const v = x.valores;
    return Array.from({ length: v.length / 10 }, (_, i) => v.slice(i * 10, i * 10 + 10));
  });
  const BLOQ = { is_blocked: true, block_reason_id: 7, custom_fields: [{ field_id: '5001', valor: 'FORN_A' }] };

  it('K-757 L3: block_times vira evento com fonte tempos, ao lado da via A; a leitura pede só a chave block_times, nunca o payload inteiro', async () => {
    const bt = [{ reason_id: 7, start: '2026-11-01T08:30:00Z', end: '2026-11-01T08:45:00Z', column_id: 3, lane_id: 1 }];
    const d = montar({ stg: [stg('1')], bloqueios: [ver('1', 9, { block_times: bt }), ver('1', 10, { is_blocked: true, block_reason_id: 7, block_times: bt })] });
    const r = await proj(d);
    const g = gravados(d);
    expect(g.map((e) => [e[2], e[9]])).toEqual([['inicio', 'comparacao'], ['inicio', 'tempos'], ['fim', 'tempos']]);
    expect(g[1]![6]).toEqual(new Date('2026-11-01T08:30:00Z'));
    expect(g[2]![6]).toEqual(new Date('2026-11-01T08:45:00Z'));
    expect(g[1]![1]).not.toBe(g[0]![1]);
    expect(r.notas.bloqueio_is_blocked_diverge).toBe(1);
    expect(com(d, "payload -> 'is_blocked'")[0]!.texto).toContain("payload -> 'block_times' AS block_times");
  });
  it('abre e fecha por is_blocked, grava idempotente só com os campos usados, e conta só números; nunca lê dspd_ac', async () => {
    const d = montar({ stg: [stg('1')], bloqueios: [ver('1', 9), ver('1', 10, BLOQ), ver('1', 11)] });
    const r = await proj(d);
    expect(r.bloqueios).toEqual({ lidos: 2, inseridos: 0 });
    const [inicio, fim] = gravados(d);
    expect(inicio).toEqual(['1', expect.stringMatching(/^[0-9a-f]{32}$/), 'inicio', '7', '3', 'FORN_A', new Date(Date.UTC(2026, 10, 1, 10)), AGORA, 88, 'comparacao']);
    expect(fim).toEqual(['1', inicio![1], 'fim', null, '3', null, new Date(Date.UTC(2026, 10, 1, 11)), AGORA, 88, 'comparacao']);
    const q = com(d, 'INSERT INTO dspd_bm.evt_bloqueio')[0]!.texto;
    expect(q).toContain('ON CONFLICT ON CONSTRAINT uq_evt_bloqueio DO NOTHING');
    const leitura = com(d, "payload -> 'is_blocked'")[0]!.texto;
    expect(leitura).not.toMatch(/payload\s*,|payload\s+FROM|SELECT\s+payload/);
    expect(com(d, 'INSERT INTO dspd_bm.ctl_coleta_contagem').find((x) => x.valores[1] === 'projecao_bloqueio_evento')!.valores).toEqual([88, 'projecao_bloqueio_evento', 2, 0, 2, 0]);
    expect(d.chamadas.some((x) => x.texto.includes('dspd_ac'))).toBe(false);
  });

  it('marcos: arquivado depois da coleta fecha na coleta (SEG-A1), arquivado antes fecha nele, entrega, descarte e excluído fecham; nota por código sem o valor', async () => {
    const d = montar({
      stg: [stg('1'), stg('2'), stg('3'), stg('4'), stg('5'), stg('6'), stg('7'), stg('8')],
      bloqueios: [
        ver('1', 10, BLOQ), ver('1', 12, { ...BLOQ, archived_at: '2099-01-01T00:00:00Z' }),
        ver('2', 10, BLOQ), ver('2', 12, { ...BLOQ, archived_at: '2026-11-01T11:00:00Z' }),
        ver('3', 10, BLOQ), ver('3', 11, { ...BLOQ, column_id: 9 }),
        ver('4', 10, BLOQ), ver('4', 11, { ...BLOQ, column_id: 8 }),
        ver('5', 10, BLOQ), ver('5', 11, { ...BLOQ, excluido_detectado: true }),
        ver('6', 10, { ...BLOQ, block_reason_id: 'MARCADOR-PESSOA-075' }),
        ver('7', 10, { ...BLOQ, column_id: 10 }), ver('7', 11, { ...BLOQ, column_id: 10 }), ver('8', 10, { ...BLOQ, column_id: 99 }), ver('8', 11, { ...BLOQ, column_id: 99 }),
      ],
    });
    await proj(d);
    const fins = Object.fromEntries(gravados(d).filter((e) => e[2] === 'fim').map((e) => [e[0], (e[6] as Date).toISOString()]));
    expect(fins).toEqual({
      '1': '2026-11-01T12:00:00.000Z', '2': '2026-11-01T11:00:00.000Z', '3': '2026-11-01T11:00:00.000Z', '4': '2026-11-01T11:00:00.000Z', '5': '2026-11-01T11:00:00.000Z',
    });
    expect(gravados(d).find((e) => e[0] === '6')![3]).toBeNull();
    const nota = com(d, 'INSERT INTO dspd_bm.ctl_coleta_contagem').find((x) => x.valores[1] === 'nota_bloqueio_motivo_codigo_invalido')!;
    expect(nota.valores).toEqual([88, 'nota_bloqueio_motivo_codigo_invalido', 1, 1, 0, 0]);
    expect(JSON.stringify(d.chamadas.filter((x) => x.texto.includes('ctl_coleta')))).not.toContain('MARCADOR');
  });

  it('vigência de ref_coluna no instante da versão (A1 do QA do 4b): a coluna 10 era entrega até 2026-10-31, então a versão de 2026-10-21 nela fecha o bloqueio', async () => {
    const em = (dia: number) => ({ coletado_em: new Date(Date.UTC(2026, 9, dia, 10)) });
    const d = montar({ stg: [stg('1')], bloqueios: [ver('1', 0, { ...BLOQ, ...em(20) }), ver('1', 0, { ...BLOQ, column_id: 10, ...em(21) })] });
    await proj(d);
    expect(gravados(d).map((e) => [e[2], (e[6] as Date).toISOString()])).toEqual([['inicio', '2026-10-20T10:00:00.000Z'], ['fim', '2026-10-21T10:00:00.000Z']]);
  });
});

describe('projetarBusinessMap: fato_bloqueio (lote 4b do 075)', () => {
  const ini = new Date(Date.UTC(2026, 10, 3, 12));
  const ev = (id: string, motivo: string | null, fim: Date | null) => ({ card_id: '1', id_origem: id, motivo_codigo: motivo, coluna_id: '3', fornecedor_codigo: 'F', fonte: 'comparacao', ini, fim });
  const fatos = (d: ReturnType<typeof montar>) => com(d, 'INSERT INTO dspd_bm.fato_bloqueio').flatMap((x) => Array.from({ length: x.valores.length / 11 }, (_, i) => x.valores.slice(i * 11, i * 11 + 11)));
  const eventos = [ev('a', '11',new Date(Date.UTC(2026, 10, 3, 14))), ev('b', null, ini), ev('c', '8', null)];

  it('monta o fato dos eventos: motivo do mapa ou "não classificado", duração pelo calendário vigente, aberto sem fim e sem duração, fim = início com 0', async () => {
    const d = montar({ stg: [stg('1')], fatos: eventos });
    const r = await proj(d);
    expect(fatos(d).map((f) => [f[2], f[7]])).toEqual([['Dependência Externa', 2],['não classificado', 0], ['não classificado', null]]);
    expect(fatos(d)[2]).toEqual(['1', 'c', 'não classificado', '3', 'F', ini, null, null, AGORA, 88, 'comparacao']);
    expect(r.fatosBloqueio).toEqual({ lidos: 3, inseridos: 3 });
    expect(com(d, 'UPDATE dspd_bm.fato_bloqueio')[0]!.texto).toContain('IS DISTINCT FROM');
    expect(com(d, 'INSERT INTO dspd_bm.fato_bloqueio')[0]!.texto).toContain('ON CONFLICT ON CONSTRAINT uq_fato_bloqueio DO NOTHING');
    expect(com(d, 'INSERT INTO dspd_bm.ctl_coleta_contagem').find((x) => x.valores[1] === 'projecao_bloqueio_fato')!.valores).toEqual([88, 'projecao_bloqueio_fato', 3, 3, 0, 0]);
    expect(com(d, 'DELETE FROM dspd_bm.fato_bloqueio')).toHaveLength(0);
    // M5 e M13: só o evento de início vira fato, o fim vem do evento de fim, e o motivo do mapa vai ao SET do UPDATE
    expect(com(d, 'AS ini')[0]!.texto).toMatch(/WHERE i\.tipo = 'inicio'[\s\S]*f\.tipo = 'fim'|f\.tipo = 'fim'[\s\S]*WHERE i\.tipo = 'inicio'/);
    const up = com(d, 'UPDATE dspd_bm.fato_bloqueio')[0]!;
    expect(up.texto).toContain('motivo = v.motivo');
    expect(up.texto).toContain('(f.fim, f.duracao_horas_uteis, f.motivo) IS DISTINCT FROM (v.fim, v.horas, v.motivo)');
    expect(up.valores[2]).toEqual(['Dependência Externa', 'não classificado', 'não classificado']);
  });
  it('troca de calendário recalcula a duração (offset e feriados da referência)', async () => {
    const d = montar({ stg: [stg('1')], fatos: eventos, calendario: true });
    await proj(d);
    expect(fatos(d)[0]![7]).toBe(1);
  });
});

describe('comando bm:projetar', () => {
  it('argumentos: nenhum ou --reconstruir; o resto é recusado só com a linha de uso', () => {
    expect(analisarArgumentosProjetor([])).toEqual({ reconstruir: false });
    expect(analisarArgumentosProjetor(['--reconstruir'])).toEqual({ reconstruir: true });
    for (const ruim of [['x'], ['--reconstruir', '--reconstruir'], ['--reconstruir=1']]) {
      expect(() => analisarArgumentosProjetor(ruim)).toThrow(ErroColetaBm);
      expect(() => analisarArgumentosProjetor(ruim)).toThrow(/^uso: bm:projetar \[--reconstruir\]$/);
    }
  });

  it('roda sob a trava da fonte e recusa quando outra coleta ou projeção a segura', async () => {
    const livre = montar({ stg: [stg('1')] });
    expect((await executarProjetor({ pool: livre.pool, S, agora: () => AGORA })).cards).toBe(1);
    expect(livre.chamadas.some((x) => x.texto.includes('pg_advisory_unlock'))).toBe(true);
    const ocupada = montar({ stg: [stg('1')], trava: false });
    await expect(executarProjetor({ pool: ocupada.pool, S, agora: () => AGORA })).rejects.toMatchObject({ codigo: 'trava' });
    expect(ocupada.chamadas.some((x) => x.texto.includes('INSERT INTO dspd_bm.ctl_coleta '))).toBe(false);
  });
});

// Pedido 105 (E7.5): a passada da fase de detecção, depois dos lotes. O que muda no banco é conferido pelo SQL; o comportamento real fica no `.pg`.
describe('projetarFasesDeteccao (105, E7.5)', () => {
  const acc = () => ({ notas: {} as Record<string, number>, deteccoesGravadas: 0 }) as unknown as Parameters<typeof projetarFasesDeteccao>[5];
  const ref = (fases: [string, 'Desenvolvimento' | 'Produção'][]): Referencia => ({
    colunas: agrupar([{ ...V, quadro_id: 'Q', coluna_id: '2', workflow_id: 'W', section: 2, eh_descarte: false, papel: 'compromisso', tipo_coluna: 'fila' as const, ordem: 2 }], (c) => `${c.quadro_id}|${c.coluna_id}`),
    workflows: new Map(), timesDoWorkflow: new Map(), times: new Map(), tipos: new Map(), camposLista: new Map(), tipoProjeto: null, fasesDeteccao: new Map(fases),
  });
  const montarFase = (bugs: Record<string, unknown>[], pais: Record<string, unknown>[], transicoes: Record<string, unknown>[]) => criarDublePg((q) => {
    if (q.texto.includes('WHERE tipo = ANY')) return bugs;
    if (q.texto.includes('SELECT card_id, concluido_em, coluna_atual_id')) return pais;
    if (q.texto.includes('FROM dspd_bm.fato_transicao')) return transicoes;
    return { rows: [], rowCount: 1 };
  });
  const BUG = (id: string, pai: string | null, criado: string, fase: string | null = null) => ({ card_id: id, tipo: 'Bug interno', card_pai: pai, criado_em: new Date(criado), fase_deteccao: fase, etapa_deteccao: null });

  it('referência sem a tabela (campo ausente) também não lê nem escreve nada', async () => {
    const d = montarFase([BUG('1', '9', '2026-10-10T12:00:00Z')], [], []);
    const semCampo: Referencia = { ...ref([]), fasesDeteccao: undefined };
    await projetarFasesDeteccao(d.pool, S, semCampo, 88, AGORA, acc());
    expect(d.chamadas).toEqual([]);
  });

  it('coluna do pai sem linha na referência e fora do mapa: sem fase, nota fase_sem_mapa (papel desconhecido não é "antes do desenvolvimento")', async () => {
    const d = montarFase([BUG('1', '9', '2026-10-10T12:00:00Z')], [{ card_id: '9', concluido_em: null, coluna_atual_id: '77' }], []);
    const a = acc();
    await projetarFasesDeteccao(d.pool, S, ref([['3', 'Desenvolvimento']]), 88, AGORA, a);
    expect(a.notas).toEqual({ fase_sem_mapa: 1 });
    expect(a.deteccoesGravadas).toBe(0);
  });

  it('sem tabela carregada não lê nem escreve nada', async () => {
    const d = montarFase([], [], []);
    await projetarFasesDeteccao(d.pool, S, ref([]), 88, AGORA, acc());
    expect(d.chamadas).toEqual([]);
  });

  it('grava a fase por UPDATE e uma versão nova (cópia da vigente), sem DELETE; conta as notas só com números; o que não mudou não é escrito', async () => {
    const d = montarFase(
      [BUG('1', '9', '2026-10-10T12:00:00Z'), BUG('2', null, '2026-10-10T12:00:00Z'), BUG('3', '8', '2026-10-10T12:00:00Z'), BUG('4', '9', '2026-10-10T12:00:00Z', 'Desenvolvimento'), BUG('5', '7', '2026-10-10T12:00:00Z')],
      [{ card_id: '9', concluido_em: null, coluna_atual_id: '3' }, { card_id: '7', concluido_em: null, coluna_atual_id: '2' }],
      [{ card_id: '9', coluna_origem_id: null, coluna_destino_id: '3', ocorrido_em: new Date('2026-10-01T00:00:00Z') }],
    );
    const a = acc();
    await projetarFasesDeteccao(d.pool, S, ref([['3', 'Desenvolvimento']]), 88, AGORA, a);
    expect(a.notas).toEqual({ bug_sem_card_pai: 1, bug_pai_fora_da_base: 1, fase_pai_antes_do_desenvolvimento: 1 });
    expect(a.deteccoesGravadas).toBe(1);
    const escritas = d.chamadas.filter((x) => /^(UPDATE|INSERT|DELETE)/.test(x.texto));
    expect(escritas.map((x) => x.texto.split(' ').slice(0, 3).join(' '))).toEqual(['UPDATE dspd_bm.dim_card SET', 'INSERT INTO dspd_bm.dim_card_versao']);
    expect(escritas[0]!.valores).toEqual(['1', 'Desenvolvimento', 88, null]);
    expect(escritas[1]!.texto).toContain('ON CONFLICT ON CONSTRAINT uq_dim_card_versao DO NOTHING');
    expect(escritas[1]!.valores).toEqual(['1', AGORA, 'Desenvolvimento', 88, null]);
    expect(d.chamadas.some((x) => x.texto.includes('DELETE'))).toBe(false);
    expect(Object.keys(a.notas).every((k) => /^[a-z_]+$/.test(k))).toBe(true);
  });

  it('quem já tem fase e não é bug volta a não ter, sem nota; pai já entregue é Produção', async () => {
    const d = montarFase(
      [{ ...BUG('1', null, '2026-10-10T12:00:00Z', 'Produção'), tipo: 'História' }, BUG('2', '9', '2026-10-10T12:00:00Z')],
      [{ card_id: '9', concluido_em: new Date('2026-10-09T00:00:00Z'), coluna_atual_id: '2' }], [],
    );
    const a = acc();
    await projetarFasesDeteccao(d.pool, S, ref([['3', 'Desenvolvimento']]), 88, AGORA, a);
    expect(a.notas).toEqual({});
    expect(d.chamadas.filter((x) => x.texto.startsWith('UPDATE')).map((x) => x.valores)).toEqual([['1', null, 88, null], ['2', 'Produção', 88, null]]);
  });
});

// Pedido 113 (K-623b L2b): a etapa é gravada na mesma passada da fase, pela mesma coluna do pai; o `.pg` confere o efeito no banco.
describe('projetarFasesDeteccao: etapa do bug (113, K-623b L2b)', () => {
  const acc = () => ({ notas: {} as Record<string, number>, deteccoesGravadas: 0 }) as unknown as Parameters<typeof projetarFasesDeteccao>[5];
  const ref = (etapas: [string, EtapaDeteccao][]): Referencia => ({
    colunas: agrupar([{ ...V, quadro_id: 'Q', coluna_id: '2', workflow_id: 'W', section: 2, eh_descarte: false, papel: 'compromisso', tipo_coluna: 'fila' as const, ordem: 2 }], (c) => `${c.quadro_id}|${c.coluna_id}`),
    workflows: new Map(), timesDoWorkflow: new Map(), times: new Map(), tipos: new Map(), camposLista: new Map(),
    fasesDeteccao: new Map<string, FaseDeteccao>([['3', 'Desenvolvimento'], ['4', 'Desenvolvimento'], ['5', 'Produção']]), etapasDeteccao: new Map(etapas), tipoProjeto: null,
  });
  const montarFase = (bugs: Record<string, unknown>[], pais: Record<string, unknown>[], transicoes: Record<string, unknown>[]) => criarDublePg((q) => {
    if (q.texto.includes('WHERE tipo = ANY')) return bugs;
    if (q.texto.includes('SELECT card_id, concluido_em, coluna_atual_id')) return pais;
    if (q.texto.includes('FROM dspd_bm.fato_transicao')) return transicoes;
    return { rows: [], rowCount: 1 };
  });
  const BUG = (id: string, pai: string | null, etapa: string | null = null, fase: string | null = null) =>
    ({ card_id: id, tipo: 'Bug interno', card_pai: pai, criado_em: new Date('2026-10-10T12:00:00Z'), fase_deteccao: fase, etapa_deteccao: etapa });
  const PAI_EM_3 = { card_id: '9', concluido_em: null, coluna_atual_id: '3' };
  const PAI_ENTREGUE = { card_id: '8', concluido_em: new Date('2026-10-09T00:00:00Z'), coluna_atual_id: '4' };

  it('grava fase e etapa no UPDATE e na versão nova (cópia da vigente), sem DELETE', async () => {
    const d = montarFase([BUG('1', '9')], [PAI_EM_3], []);
    await projetarFasesDeteccao(d.pool, S, ref([['3', 'Desenvolvimento pronto']]), 88, AGORA, acc());
    const escritas = d.chamadas.filter((x) => /^(UPDATE|INSERT|DELETE)/.test(x.texto));
    expect(escritas[0]!.valores).toEqual(['1', 'Desenvolvimento', 88, 'Desenvolvimento pronto']);
    expect(escritas[1]!.valores).toEqual(['1', AGORA, 'Desenvolvimento', 88, 'Desenvolvimento pronto']);
    expect(escritas[1]!.texto).toContain('v.etapa_deteccao IS DISTINCT FROM $5::text');
    expect(d.chamadas.some((x) => x.texto.includes('DELETE'))).toBe(false);
  });

  // K-799 (A2 do L2b): a contagem é de bugs regravados (fase ou etapa), por isso se chama deteccoesGravadas.
  it('fase igual e etapa nova: ainda escreve e conta em deteccoesGravadas; fase e etapa iguais: nada é escrito nem contado', async () => {
    const a = montarFase([BUG('1', '9', null, 'Desenvolvimento')], [PAI_EM_3], []);
    const contaA = acc();
    await projetarFasesDeteccao(a.pool, S, ref([['3', 'Desenvolvimento']]), 88, AGORA, contaA);
    expect(a.chamadas.filter((x) => x.texto.startsWith('UPDATE')).map((x) => x.valores)).toEqual([['1', 'Desenvolvimento', 88, 'Desenvolvimento']]);
    expect(contaA.deteccoesGravadas).toBe(1);
    const b = montarFase([BUG('1', '9', 'Desenvolvimento', 'Desenvolvimento')], [PAI_EM_3], []);
    const contaB = acc();
    await projetarFasesDeteccao(b.pool, S, ref([['3', 'Desenvolvimento']]), 88, AGORA, contaB);
    expect(b.chamadas.filter((x) => /^(UPDATE|INSERT)/.test(x.texto))).toEqual([]);
    expect(contaB.deteccoesGravadas).toBe(0);
  });

  it('conta as notas das etapas só como números: coluna com fase e sem etapa, e pai entregue fora de etapa de Produção (a etapa vira Em produção)', async () => {
    const d = montarFase([BUG('1', '9'), BUG('2', '8')], [PAI_EM_3, PAI_ENTREGUE], []);
    const a = acc();
    await projetarFasesDeteccao(d.pool, S, ref([['5', 'Em produção']]), 88, AGORA, a);
    expect(a.notas).toEqual({ etapa_sem_mapa: 1, etapa_pai_entregue_fora_de_producao: 1 });
    expect(d.chamadas.filter((x) => x.texto.startsWith('UPDATE')).map((x) => x.valores)).toEqual([['1', 'Desenvolvimento', 88, null], ['2', 'Produção', 88, 'Em produção']]);
    expect(Object.keys(a.notas).every((k) => /^[a-z_]+$/.test(k) && k.length + 5 <= 40)).toBe(true);
  });

  it('sem a tabela de etapas (vazia ou ausente): a fase é gravada como sempre, a etapa de quem não tinha segue nula e nenhuma nota de etapa é contada', async () => {
    for (const etapasDeteccao of [new Map<string, EtapaDeteccao>(), undefined]) {
      const d = montarFase([BUG('1', '9'), BUG('2', '8')], [PAI_EM_3, PAI_ENTREGUE], []);
      const a = acc();
      await projetarFasesDeteccao(d.pool, S, { ...ref([]), etapasDeteccao }, 88, AGORA, a);
      expect(a.notas).toEqual({});
      expect(d.chamadas.filter((x) => x.texto.startsWith('UPDATE')).map((x) => x.valores)).toEqual([['1', 'Desenvolvimento', 88, null], ['2', 'Produção', 88, null]]);
    }
  });

  // K-799 A1 (decisão expressa do dono, 28/11): tabela de etapas vazia ou ausente não escreve nada na etapa (igual à fase); a etapa já gravada fica.
  it('sem a tabela de etapas: bug que já tem etapa e fase iguais não é regravado, e a etapa gravada não é anulada quando só a fase muda', async () => {
    for (const etapasDeteccao of [new Map<string, EtapaDeteccao>(), undefined]) {
      const a = montarFase([BUG('1', '9', 'Desenvolvimento pronto', 'Desenvolvimento')], [PAI_EM_3], []);
      const contaA = acc();
      await projetarFasesDeteccao(a.pool, S, { ...ref([]), etapasDeteccao }, 88, AGORA, contaA);
      expect(a.chamadas.filter((x) => /^(UPDATE|INSERT|DELETE)/.test(x.texto))).toEqual([]);
      expect(contaA.deteccoesGravadas).toBe(0);
      const b = montarFase([BUG('1', '9', 'Desenvolvimento pronto', 'Produção')], [PAI_EM_3], []);
      await projetarFasesDeteccao(b.pool, S, { ...ref([]), etapasDeteccao }, 88, AGORA, acc());
      expect(b.chamadas.filter((x) => x.texto.startsWith('UPDATE')).map((x) => x.valores)).toEqual([['1', 'Desenvolvimento', 88, 'Desenvolvimento pronto']]);
    }
  });

  it('quem já tem etapa e deixou de ser bug volta a não ter nem fase nem etapa', async () => {
    const d = montarFase([{ ...BUG('1', null, 'Em produção', 'Produção'), tipo: 'História' }], [], []);
    await projetarFasesDeteccao(d.pool, S, ref([['3', 'Desenvolvimento']]), 88, AGORA, acc());
    expect(d.chamadas.filter((x) => x.texto.startsWith('UPDATE')).map((x) => x.valores)).toEqual([['1', null, 88, null]]);
  });
});

describe('K-757 L3: chave do contador de nota da via B', () => {
  it('as quatro notas comuns às duas vias levam bloqueio_b_; as demais, bloqueio_ uma vez só', () => {
    for (const n of ['motivo_ausente', 'motivo_codigo_invalido', 'campo_sem_selecao', 'campo_fora_do_dominio']) expect(chaveNotaViaTempos(n)).toBe(`bloqueio_b_${n}`);
    expect(chaveNotaViaTempos('inicio_repetido')).toBe('bloqueio_inicio_repetido');
    expect(chaveNotaViaTempos('is_blocked_diverge')).toBe('bloqueio_is_blocked_diverge');
  });
  it('a nota que já nasce bloqueio_* não é prefixada de novo (ADR 0041 item 3.5)', () => {
    expect(chaveNotaViaTempos('bloqueio_sumiu_da_lista')).toBe('bloqueio_sumiu_da_lista');
  });
});

describe('instante usado nos testes', () => {
  it('a forma com espaço da transição vale UTC', () => {
    expect(instanteDoBm('2026-10-02 10:00:00')).toBe(Date.parse('2026-10-02T10:00:00Z'));
  });
});
