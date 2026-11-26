import { gerarBaseMock } from '@metricas-dspd/mock';
import { describe, expect, it } from 'vitest';

// Pedido 105 (O22, B8): o serviço lê o primeiro toque de `dim_card` na base real e o entrega à biblioteca, com o mapa de origem real do contrato (o O22 já é 'real'). Nada de pessoa: só instante e situação.
import { MOTIVO_O22_AGUARDANDO_CARGA } from '@metricas-dspd/contratos';
import { TTL_VERSAO_MS } from '../src/modulos/metricas/servico.js';
import { buildApp } from '../src/app.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg } from './duble-pg.js';

const AGORA = new Date('2026-10-10T15:00:00Z');
const REAL = montarEsquemas('r_');
const doSeed = bancoDoMock(gerarBaseMock({ escala: 0.25 }));

const card = (id: string, criado: string) => ({
  card_id: id, tipo: 'Melhoria', classe_servico: null, sistema: null, area_solicitante: null, fornecedor: null, objetivo_estrategico: null, card_pai: null,
  criado_em: new Date(criado), comprometido_em: null, iniciado_em: null, saiu_backlog_em: null, concluido_em: null, arquivado_em: null, motivo_descarte: null, tamanho_declarado: null,
  titulo: 'Card', granularidade: 'story', equipe: 'Time A', quadro_id: '35', coluna_atual_id: '1', excluido_em: null, eh_subtarefa: false, data_acordada: null,
  responsabilidade_atraso: null, origem_demanda: null, fase_deteccao: null, severidade: null, origem_bug: null, causa_raiz: null, adicionado_apos_inicio_pai: false,
});
const COLUNAS = [{ quadro_id: '35', coluna_id: '1', nome: 'Backlog', tipo_coluna: 'fila', papel: 'backlog', ordem: 1, limite_wip: 0, equipe: 'Time A' }];

describe('O22 na base real: primeiro toque de dim_card', () => {
  const montar = async (cards: ReturnType<typeof card>[], toques: object[], marcador: unknown = true, modoMock?: boolean) => {
    const chamadas: string[] = [];
    const d = criarDublePg((c) => {
      const x = c.texto;
      if (x.includes('max(coleta_id)')) return [{ coleta_id: null }];
      if (x.includes("tarefa = 'carga_toque'")) { chamadas.push(x); return [{ concluida: marcador }]; }
      if (!x.includes('r_dspd')) return doSeed(c);
      if (x.includes('FROM r_dspd_bm.dim_card') && x.includes('toque_situacao IN')) return toques;
      if (x.includes('FROM r_dspd_bm.dim_card')) return cards;
      if (x.includes('FROM r_dspd_bm.ref_coluna c')) return COLUNAS;
      if (x.includes('FROM r_dspd_bm.ref_time')) return [{ nome: 'Time A' }];
      if (x.includes('.ctl_coleta')) return [{ coleta_id: '9', finalizado_em: new Date('2026-10-09T12:00:00Z') }];
      if (x.includes('FROM r_dspd_core.ref_versao_criterio')) return [{ versao_id: '1' }];
      return [];
    });
    const app = await buildApp({ db: d.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent', ...(modoMock === true ? { modoMock: true } : {}) });
    return Object.assign(await app.inject('/api/v1/metricas/O22'), { chamadas });
  };

  it('card com_toque conta, sem_toque aberto vira "ainda sem toque" e card de autor pendente fica de fora (nunca "sem toque")', async () => {
    const cards = [card('1', '2026-09-01T11:00:00Z'), card('2', '2026-09-01T11:00:00Z'), card('3', '2026-09-01T11:00:00Z'), card('4', '2026-09-01T11:00:00Z')];
    const r = await montar(cards, [
      { card_id: '1', toque_situacao: 'com_toque', primeiro_toque_em: new Date('2026-09-02T12:00:00Z') },
      { card_id: '2', toque_situacao: 'sem_toque', primeiro_toque_em: null },
      { card_id: '3', toque_situacao: 'autor_pendente', primeiro_toque_em: null },
      { card_id: '4', toque_situacao: 'leitura_incompleta', primeiro_toque_em: null },
    ]);
    expect(r.statusCode).toBe(200);
    const j = r.json() as { base: { n: number }; porTipo: { tipo: string; semToque: { itens: number } }[]; foraDoCalculo: { leituraIncompleta: number; origemPendente: number } };
    expect(j.base.n).toBe(1);
    expect(j.foraDoCalculo).toEqual({ leituraIncompleta: 1, origemPendente: 1 });
    expect(j.porTipo.find((x) => x.tipo === 'Melhoria')?.semToque.itens).toBe(1);
  });

  // K-545 (decisão 2): três bases do critério de parada. O marcador vem de ctl_coleta (a consulta real roda no teste pg do repositório).
  const umCard = [card('1', '2026-09-01T11:00:00Z')];
  const umToque = [{ card_id: '1', toque_situacao: 'com_toque', primeiro_toque_em: new Date('2026-09-02T12:00:00Z') }];

  it('sem carga do passado concluída (nenhuma, ou parada pela janela com pendentes > 0): "Sem dado real" com o motivo próprio, sem número', async () => {
    for (const marcador of [false, null, 0]) {
      const r = await montar(umCard, umToque, marcador);
      expect(r.statusCode).toBe(200);
      expect(r.json()).toEqual({ estado: 'sem-dado-real', metrica: 'O22', motivo: MOTIVO_O22_AGUARDANDO_CARGA });
    }
  });

  it('carga concluída (sucesso e pendentes = 0): o O22 publica o número real', async () => {
    const r = await montar(umCard, umToque, true);
    expect((r.json() as { base: { n: number } }).base.n).toBe(1);
    expect(r.chamadas[0]).toContain("parametros ->> 'tipo' = 'carga'");
    expect(r.chamadas[0]).toContain("status = 'sucesso'");
    expect(r.chamadas[0]).toContain("(parametros ->> 'pendentes')::int = 0");
  });

  it('modo mock explícito: o portão não dispara, mesmo sem carga', async () => {
    const r = await montar(umCard, umToque, false, true);
    expect((r.json() as { estado?: string }).estado).toBeUndefined();
  });

  // Fix 113 (E18.29): a carga do toque fecha sem nova coleta incremental; a versão de carga tem de mudar, ou o cache segue "aguardando a carga" (motivo antigo).
  it('a carga do toque fecha depois do primeiro acesso: passado o TTL, o motivo antigo some e o número real aparece', async () => {
    let concluida = false;
    let toqueId = '0';
    let agora = AGORA.getTime();
    const d = criarDublePg((c) => {
      const x = c.texto;
      if (x.includes('max(coleta_id)')) return [{ coleta_id: toqueId }];
      if (x.includes("tarefa = 'carga_toque'")) return [{ concluida }];
      if (!x.includes('r_dspd')) return doSeed(c);
      if (x.includes('FROM r_dspd_bm.dim_card') && x.includes('toque_situacao IN')) return umToque;
      if (x.includes('FROM r_dspd_bm.dim_card')) return umCard;
      if (x.includes('FROM r_dspd_bm.ref_coluna c')) return COLUNAS;
      if (x.includes('FROM r_dspd_bm.ref_time')) return [{ nome: 'Time A' }];
      if (x.includes('.ctl_coleta')) return [{ coleta_id: '9', finalizado_em: new Date('2026-10-09T12:00:00Z') }];
      if (x.includes('FROM r_dspd_core.ref_versao_criterio')) return [{ versao_id: '1' }];
      return [];
    });
    const app = await buildApp({ db: d.pool, S: REAL, agora: () => new Date(agora), nivelLog: 'silent' });
    const antes = (await app.inject('/api/v1/metricas/O22')).json() as { estado?: string; motivo?: string };
    expect(antes).toEqual({ estado: 'sem-dado-real', metrica: 'O22', motivo: MOTIVO_O22_AGUARDANDO_CARGA });
    concluida = true;
    toqueId = '42';
    agora += TTL_VERSAO_MS + 1;
    const depois = (await app.inject('/api/v1/metricas/O22')).json() as { estado?: string; motivo?: string; base?: { n: number } };
    expect(depois.estado).toBeUndefined();
    expect(depois.motivo).toBeUndefined();
    expect(depois.base?.n).toBe(1);
  });
});
