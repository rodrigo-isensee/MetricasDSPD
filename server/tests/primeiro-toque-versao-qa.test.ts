import { gerarBaseMock } from '@metricas-dspd/mock';
import { describe, expect, it } from 'vitest';

// QA do fix 113 (E18.29/E18.39): a versão de carga do BusinessMap inclui a última carga do toque (sucesso ou parcial). Obrigações: K-545 (pendentes > 0 segue aguardando),
// cache só se renova passado o TTL, base semeada não consulta o toque, outras métricas não mudam de número, a consulta lê só o id da carga do toque.
import { MOTIVO_O22_AGUARDANDO_CARGA } from '@metricas-dspd/contratos';
import { TTL_VERSAO_MS } from '../src/modulos/metricas/servico.js';
import { buildApp } from '../src/app.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg } from './duble-pg.js';

const AGORA = new Date('2026-10-10T15:00:00Z');
const REAL = montarEsquemas('r_');
const doSeed = bancoDoMock(gerarBaseMock({ escala: 0.25 }));
const card = (id: string) => ({
  card_id: id, tipo: 'Melhoria', classe_servico: null, sistema: null, area_solicitante: null, fornecedor: null, objetivo_estrategico: null, card_pai: null,
  criado_em: new Date('2026-09-01T11:00:00Z'), comprometido_em: null, iniciado_em: null, saiu_backlog_em: null, concluido_em: null, arquivado_em: null, motivo_descarte: null, tamanho_declarado: null,
  titulo: 'Card', granularidade: 'story', equipe: 'Time A', quadro_id: '35', coluna_atual_id: '1', excluido_em: null, eh_subtarefa: false, data_acordada: null,
  responsabilidade_atraso: null, origem_demanda: null, fase_deteccao: null, severidade: null, origem_bug: null, causa_raiz: null, adicionado_apos_inicio_pai: false,
});
const COLUNAS = [{ quadro_id: '35', coluna_id: '1', nome: 'Backlog', tipo_coluna: 'fila', papel: 'backlog', ordem: 1, limite_wip: 0, equipe: 'Time A' }];
const TOQUE = [{ card_id: '1', toque_situacao: 'com_toque', primeiro_toque_em: new Date('2026-09-02T12:00:00Z') }];

type Estado = { concluida: boolean; toqueId: string | null; agora: number; consultasId: string[]; consultasMarcador: number; leiturasAC: number };
const montar = async (modoMock = false) => {
  const s: Estado = { concluida: false, toqueId: null, agora: AGORA.getTime(), consultasId: [], consultasMarcador: 0, leiturasAC: 0 };
  const d = criarDublePg((c) => {
    const x = c.texto;
    if (x.includes('max(coleta_id)')) { s.consultasId.push(x); return [{ coleta_id: s.toqueId }]; }
    if (x.includes("tarefa = 'carga_toque'")) { s.consultasMarcador += 1; return [{ concluida: s.concluida }]; }
    if (x.includes('FROM r_dspd_ac.dim_chamado')) { s.leiturasAC += 1; return []; }
    if (!x.includes('r_dspd')) return doSeed(c);
    if (x.includes('FROM r_dspd_bm.dim_card') && x.includes('toque_situacao IN')) return TOQUE;
    if (x.includes('FROM r_dspd_bm.dim_card')) return [card('1')];
    if (x.includes('FROM r_dspd_bm.ref_coluna c')) return COLUNAS;
    if (x.includes('FROM r_dspd_bm.ref_time')) return [{ nome: 'Time A' }];
    if (x.includes('.ctl_coleta')) return [{ coleta_id: '9', finalizado_em: new Date('2026-10-09T12:00:00Z') }];
    if (x.includes('FROM r_dspd_core.ref_versao_criterio')) return [{ versao_id: '1' }];
    return [];
  });
  const app = await buildApp({ db: d.pool, S: REAL, agora: () => new Date(s.agora), nivelLog: 'silent', ...(modoMock ? { modoMock: true } : {}) });
  const ler = async (id: string) => (await app.inject(`/api/v1/metricas/${id}`)).json() as { estado?: string; motivo?: string; base?: { n: number } };
  return { s, ler };
};
const AGUARDANDO = { estado: 'sem-dado-real', metrica: 'O22', motivo: MOTIVO_O22_AGUARDANDO_CARGA };

describe('QA fix 113: versão de carga do BM inclui a última carga do toque', () => {
  it('carga parcial com pendentes: a versão muda, o cache recarrega, e o O22 segue aguardando (K-545)', async () => {
    const { s, ler } = await montar();
    expect(await ler('O22')).toEqual(AGUARDANDO);
    const antes = s.consultasMarcador;
    s.toqueId = '42'; s.concluida = false; s.agora += TTL_VERSAO_MS + 1;
    expect(await ler('O22')).toEqual(AGUARDANDO);
    expect(s.consultasMarcador).toBeGreaterThan(antes); // recarregou (a versão mudou), mas o portão K-545 manteve o motivo
  });

  it('dentro do TTL a carga nova do toque ainda não aparece; no TTL exato aparece', async () => {
    const { s, ler } = await montar();
    expect(await ler('O22')).toEqual(AGUARDANDO);
    s.toqueId = '42'; s.concluida = true;
    s.agora += TTL_VERSAO_MS - 1;
    expect(await ler('O22')).toEqual(AGUARDANDO);
    s.agora += 1;
    expect((await ler('O22')).base?.n).toBe(1);
  });

  it('sem nenhuma carga do toque (max nulo): versão estável, nenhuma recarga, segue aguardando', async () => {
    const { s, ler } = await montar();
    expect(await ler('O22')).toEqual(AGUARDANDO);
    const antes = s.consultasMarcador;
    s.agora += TTL_VERSAO_MS + 1;
    expect(await ler('O22')).toEqual(AGUARDANDO);
    expect(s.consultasMarcador).toBe(antes);
  });

  it('outra métrica do BM não muda de número quando só o toque muda', async () => {
    const { s, ler } = await montar();
    const a = await ler('O1');
    s.toqueId = '42'; s.concluida = true; s.agora += TTL_VERSAO_MS + 1;
    const b = await ler('O1');
    expect(b).toEqual(a);
    expect((await ler('O22')).base?.n).toBe(1);
  });

  it('base semeada (modo mock): a consulta do toque nunca roda', async () => {
    const { s, ler } = await montar(true);
    await ler('O22');
    s.agora += TTL_VERSAO_MS + 1;
    await ler('O22');
    expect(s.consultasId).toHaveLength(0);
  });

  it('a consulta do id lê só ctl_coleta, filtra carga_toque com sucesso ou parcial finalizada e não leva parâmetro', async () => {
    const { s, ler } = await montar();
    await ler('O22');
    expect(s.consultasId.length).toBeGreaterThan(0);
    const q = s.consultasId[0]!;
    expect(q).toContain('r_dspd_bm.ctl_coleta');
    expect(q).toContain("tarefa = 'carga_toque'");
    expect(q).toContain("status IN ('sucesso', 'parcial')");
    expect(q).toContain('finalizado_em IS NOT NULL');
    expect(q).not.toMatch(/parametros|nome|email/i);
  });

  it('a sustentação (Acelerato) não entra na versão do toque: carga nova do toque não recarrega a base do Acelerato', async () => {
    const { s, ler } = await montar();
    await ler('S1');
    const antes = s.leiturasAC;
    expect(antes).toBeGreaterThan(0); // guarda: a leitura do domínio existe e é observada
    s.toqueId = '42'; s.agora += TTL_VERSAO_MS + 1;
    await ler('S1');
    expect(s.leiturasAC).toBe(antes);
  });
});
