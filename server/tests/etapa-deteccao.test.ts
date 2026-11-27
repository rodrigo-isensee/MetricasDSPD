import { describe, expect, it } from 'vitest';
import { ETAPAS_DETECCAO, FASE_DA_ETAPA, type EtapaDeteccao, type FaseDeteccao } from '@metricas-dspd/contratos';
import { etapaDeDeteccao, type PaiParaFase } from '../src/modulos/businessmap/fase-deteccao.js';

// K-623b L2b (pedido 113, docs/architecture/113-k623b-etapa-do-defeito.md 2 e 3): etapa da coluna do card da demanda na abertura do bug. Ids e instantes inventados;
// a tabela coluna -> etapa e a tabela coluna -> fase são escritas AQUI, coerentes entre si (FASE_DA_ETAPA).
const ETAPAS: ReadonlyMap<string, EtapaDeteccao> = new Map<string, EtapaDeteccao>([
  ['10', 'Desenvolvimento'], ['11', 'Desenvolvimento pronto'], ['12', 'Construção pronta'], ['20', 'Aguardando revisão'], ['21', 'Revisão de código'], ['22', 'Revisão pronta'],
  ['30', 'Aguardando teste'], ['31', 'Teste interno'], ['32', 'Teste da equipe da Unifique'],
  ['50', 'Aguardando GMUD'], ['51', 'Preparação da mudança (RDM e GMUD)'], ['52', 'Pré-release e beta'], ['53', 'Aguardando publicação'], ['54', 'Publicação'], ['55', 'Em produção'],
]);
const em = (iso: string): Date => new Date(iso);
const T = em('2026-10-10T12:00:00Z');
const BUG: { criadoEm: Date; cardPai: string | null } = { criadoEm: T, cardPai: '7' };
const tr = (origem: string | null, destino: string, iso: string) => ({ origem, destino, em: em(iso) });
const pai = (extra: Partial<PaiParaFase> = {}): PaiParaFase => ({ concluidoEm: null, colunaAtualId: '55', transicoes: [], ...extra });
const naColuna = (c: string, extra: Partial<PaiParaFase> = {}): PaiParaFase => pai({ transicoes: [tr(null, c, '2026-10-01T09:00:00Z')], ...extra });
const FASES_POR_ETAPA = (e: EtapaDeteccao): FaseDeteccao => FASE_DA_ETAPA[e];
const etapa = (p: PaiParaFase | undefined, fase: FaseDeteccao | null, bug = BUG, mapa = ETAPAS) => etapaDeDeteccao(bug, p, fase, mapa);

describe('etapaDeDeteccao: a etapa da coluna do pai no instante do bug', () => {
  it('é a etapa da coluna em T (mesma coluna que dá a fase), na transição mais recente até o instante', () => {
    const p = pai({ transicoes: [tr(null, '10', '2026-10-01T09:00:00Z'), tr('10', '21', '2026-10-05T09:00:00Z'), tr('21', '31', '2026-10-12T09:00:00Z')] });
    expect(etapa(p, 'Revisão de código')).toEqual({ etapa: 'Revisão de código', nota: null });
  });

  it('todas as transições depois do bug: a coluna inicial; sem transição: a coluna atual', () => {
    expect(etapa(pai({ transicoes: [tr('11', '21', '2026-10-11T09:00:00Z')] }), 'Desenvolvimento')).toEqual({ etapa: 'Desenvolvimento pronto', nota: null });
    expect(etapa(pai({ colunaAtualId: '31' }), 'Teste interno')).toEqual({ etapa: 'Teste interno', nota: null });
  });

  it('fila de entrada fica na etapa Aguardando e saída na etapa pronta, nunca na de atividade (decisão 2.3)', () => {
    expect(etapa(naColuna('20'), 'Revisão de código').etapa).toBe('Aguardando revisão');
    expect(etapa(naColuna('22'), 'Revisão de código').etapa).toBe('Revisão pronta');
    expect(etapa(naColuna('30'), 'Teste interno').etapa).toBe('Aguardando teste');
    expect(etapa(naColuna('11'), 'Desenvolvimento').etapa).toBe('Desenvolvimento pronto');
  });

  it('Construção pronta é espera de Desenvolvimento e Testes Unifique é Teste da equipe da Unifique (2.1)', () => {
    expect(etapa(naColuna('12'), 'Desenvolvimento')).toEqual({ etapa: 'Construção pronta', nota: null });
    expect(etapa(naColuna('32'), 'Teste interno')).toEqual({ etapa: 'Teste da equipe da Unifique', nota: null });
  });

  it('sem fase, sem etapa e sem nota (a nota da fase já diz por quê)', () => {
    expect(etapa(naColuna('10'), null)).toEqual({ etapa: null, nota: null });
    expect(etapa(undefined, null)).toEqual({ etapa: null, nota: null });
  });

  it('coluna com fase e sem etapa: etapa nula, a nota etapa_sem_mapa e a fase fica com quem a calculou', () => {
    expect(etapa(naColuna('999'), 'Desenvolvimento')).toEqual({ etapa: null, nota: 'etapa_sem_mapa' });
  });

  it('etapa de outra fase que a da coluna não é aceita (mapa de etapas contradiz o de fases): sem etapa, nota etapa_sem_mapa', () => {
    expect(etapa(naColuna('55'), 'Desenvolvimento')).toEqual({ etapa: null, nota: 'etapa_sem_mapa' });
  });

  it('mapa vazio: nenhum bug tem etapa e todos com fase contam a nota', () => {
    expect(etapa(naColuna('10'), 'Desenvolvimento', BUG, new Map())).toEqual({ etapa: null, nota: 'etapa_sem_mapa' });
  });

  it('pai sem nenhuma coluna conhecida com fase: sem etapa e sem nota', () => {
    expect(etapa(pai({ colunaAtualId: null }), 'Desenvolvimento')).toEqual({ etapa: null, nota: null });
  });
});

describe('etapaDeDeteccao: pai já entregue na abertura do bug (decisão 2.2)', () => {
  const entregue = (extra: Partial<PaiParaFase>): PaiParaFase => pai({ concluidoEm: em('2026-10-09T00:00:00Z'), ...extra });

  it('coluna em T é de etapa de Produção: fica nessa etapa, sem nota', () => {
    for (const [coluna, esperada] of [['50', 'Aguardando GMUD'], ['51', 'Preparação da mudança (RDM e GMUD)'], ['52', 'Pré-release e beta'], ['53', 'Aguardando publicação'], ['54', 'Publicação'], ['55', 'Em produção']] as const) {
      expect(etapa(entregue({ transicoes: [tr(null, coluna, '2026-10-01T09:00:00Z')] }), 'Produção')).toEqual({ etapa: esperada, nota: null });
    }
  });

  it('coluna em T de etapa de outra fase: Em produção, com a nota etapa_pai_entregue_fora_de_producao', () => {
    expect(etapa(entregue({ transicoes: [tr(null, '21', '2026-10-01T09:00:00Z')] }), 'Produção')).toEqual({ etapa: 'Em produção', nota: 'etapa_pai_entregue_fora_de_producao' });
  });

  it('coluna sem etapa, ou sem coluna nenhuma: Em produção, com a mesma nota', () => {
    expect(etapa(entregue({ transicoes: [tr(null, '999', '2026-10-01T09:00:00Z')] }), 'Produção')).toEqual({ etapa: 'Em produção', nota: 'etapa_pai_entregue_fora_de_producao' });
    expect(etapa(entregue({ colunaAtualId: null }), 'Produção')).toEqual({ etapa: 'Em produção', nota: 'etapa_pai_entregue_fora_de_producao' });
  });

  it('a coluna usada é a de T, não a atual: pai entregue que depois voltou para Revisão continua pela coluna do dia do bug', () => {
    const p = entregue({ transicoes: [tr(null, '54', '2026-10-01T09:00:00Z'), tr('54', '21', '2026-10-11T09:00:00Z')] });
    expect(etapa(p, 'Produção')).toEqual({ etapa: 'Publicação', nota: null });
  });

  it('concluído exatamente na abertura conta como entregue (<=); um milissegundo depois, não', () => {
    expect(etapa(pai({ concluidoEm: T, colunaAtualId: '21' }), 'Produção')).toEqual({ etapa: 'Em produção', nota: 'etapa_pai_entregue_fora_de_producao' });
    expect(etapa(pai({ concluidoEm: em('2026-10-10T12:00:00.001Z'), transicoes: [tr(null, '21', '2026-10-01T09:00:00Z')] }), 'Revisão de código')).toEqual({ etapa: 'Revisão de código', nota: null });
  });

  it('pai entregue sem fase calculada (bug sem pai, pai fora da base): nada, sem nota', () => {
    expect(etapa(undefined, null, { criadoEm: T, cardPai: null })).toEqual({ etapa: null, nota: null });
  });
});

describe('etapaDeDeteccao: invariantes', () => {
  it('a etapa devolvida sempre tem FASE_DA_ETAPA igual à fase recebida, em qualquer coluna do mapa e em qualquer fase', () => {
    for (const fase of ['Desenvolvimento', 'Revisão de código', 'Teste interno', 'Homologação do negócio', 'Produção'] as const) {
      for (const coluna of [...ETAPAS.keys(), '999']) {
        for (const concluidoEm of [null, em('2026-10-09T00:00:00Z')]) {
          const r = etapa(pai({ concluidoEm, transicoes: [tr(null, coluna, '2026-10-01T09:00:00Z')] }), fase);
          if (r.etapa !== null) expect(FASES_POR_ETAPA(r.etapa), `${fase} ${coluna}`).toBe(fase);
        }
      }
    }
  });

  it('o mapa de teste só usa etapas do enum do contrato', () => {
    for (const e of ETAPAS.values()) expect(ETAPAS_DETECCAO).toContain(e);
  });
});
