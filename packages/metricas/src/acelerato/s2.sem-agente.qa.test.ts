import { describe, expect, it } from 'vitest'
import type { FiltrosSustentacao } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  ALVOS_PADRAO,
  calcularS2,
  calcularS4,
  criarContextoAC,
  type BaseAC,
  type Chamado,
} from './index'

// QA do K-708 (decisão do time 1a): a base do S2 mais foraSemAtribuicao fecha com a base do S4 nos mesmos filtros; nenhuma taxa muda.
const HOJE = '2026-10-09T18:00:00-03:00'
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)

const chamado = (i: number, extra: Partial<Chamado> = {}): Chamado => ({
  chamado_id: `Q${String(i)}`,
  organizacao: 'DSPD Sustentação',
  tipo_fila: 'DSPD - SSSC',
  equipe: 'SSSC TOTVS',
  natureza: 'incidente',
  categoria_sistema: 'Protheus - Financeiro',
  excluido: false,
  status: 'Concluído',
  impacto: 'Alto',
  urgencia: 'Baixa',
  prioridade: 'P3',
  prioridade_ajustada_manualmente: false,
  justificativa_ajuste: null,
  aberto_em: t('2026-09-14T09:00-03:00'),
  primeiro_atendimento_em: t('2026-09-14T09:30-03:00'),
  restaurado_em: t('2026-09-15T17:00-03:00'),
  data_finalizado: t('2026-09-15T17:00-03:00'),
  status_sla_r: 'REALIZADO_NO_PRAZO',
  status_sla_pa: 'NO_PRAZO',
  motivo_escalacao: null,
  motivo_pendencia_atual: null,
  previsao_retorno: null,
  motivo_encerramento: 'Resolução definitiva',
  avaliacao_problema: null,
  excecao_sla_registro_posterior: false,
  incidente_critico_coordenado: false,
  nivel_resolucao: 'N1',
  ...extra,
})
const ctxDe = (chamados: Chamado[]) => {
  const base: BaseAC = { chamados, etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } }
  return criarContextoAC(base, HOJE, CALENDARIO_PADRAO)
}
const FORA = t('2025-01-10T10:00-03:00')
// Base pequena: 2 equipes, 2 prioridades, 1 fora do período; 4 sem agente espalhados.
const base = (): Chamado[] => [
  chamado(1),
  chamado(2, { status_sla_r: 'REALIZADO_APOS_VENCIMENTO' }),
  chamado(3, { prioridade: 'P2' }),
  chamado(4, { equipe: 'Outra', status_sla_pa: null }),
  chamado(5, { equipe: 'Outra', prioridade: 'P2' }),
  chamado(6, { sem_agente: true }),
  chamado(7, { sem_agente: true, prioridade: 'P2' }),
  chamado(8, { sem_agente: true, equipe: 'Outra' }),
  chamado(9, { sem_agente: true, data_finalizado: FORA }),
  chamado(10, { data_finalizado: FORA }),
]
const semMarca = (cs: Chamado[]) => cs.filter((c) => c.sem_agente !== true)
const periodo = { tipo: '12s' } as const
const TODOS: FiltrosSustentacao = { equipe: [], prioridade: [], periodo }
const filtros: FiltrosSustentacao[] = [
  { equipe: [], prioridade: [], periodo },
  { equipe: ['SSSC TOTVS'], prioridade: [], periodo },
  { equipe: ['Outra'], prioridade: [], periodo },
  { equipe: [], prioridade: ['P2'], periodo },
  { equipe: ['Outra'], prioridade: ['P2'], periodo },
]

describe('K-708 QA: fecho S2 + foraSemAtribuicao = S4 e taxas intactas', () => {
  it.each(filtros)('base.n do S2 mais foraSemAtribuicao = base.n do S4 (filtro %#)', (f) => {
    const ctx = ctxDe(base())
    const s2 = calcularS2(ctx, f)
    expect(s2.base.n + (s2.foraSemAtribuicao ?? -1)).toBe(calcularS4(ctx, f).base.n)
  })
  it('sem filtro: 5 na base, 3 fora (o sem agente fora do período não conta), 8 no S4', () => {
    const s2 = calcularS2(ctxDe(base()), TODOS)
    expect([s2.base.n, s2.foraSemAtribuicao]).toEqual([5, 3])
  })
  it.each(filtros)(
    'nenhuma taxa muda: prioridades iguais às da base sem os chamados sem agente (filtro %#)',
    (f) => {
      const com = calcularS2(ctxDe(base()), f)
      const sem = calcularS2(ctxDe(semMarca(base())), f)
      expect(com.prioridades).toEqual(sem.prioridades)
      expect(com.base.n).toBe(sem.base.n)
    },
  )
  it('base sem nenhum sem agente: foraSemAtribuicao = 0 e S2 igual ao S4 (campo ausente = com agente)', () => {
    const ctx = ctxDe(semMarca(base()))
    const s2 = calcularS2(ctx, TODOS)
    expect(s2.foraSemAtribuicao).toBe(0)
    expect(s2.base.n).toBe(calcularS4(ctx, TODOS).base.n)
  })
  it('fronteira: todos sem agente: base 0 e foraSemAtribuicao = n do S4', () => {
    const cs = [chamado(1, { sem_agente: true }), chamado(2, { sem_agente: true })]
    const ctx = ctxDe(cs)
    const s2 = calcularS2(ctx, TODOS)
    expect([s2.base.n, s2.foraSemAtribuicao]).toEqual([0, 2])
    expect(calcularS4(ctx, TODOS).base.n).toBe(2)
  })
})
