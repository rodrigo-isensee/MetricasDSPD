import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  ALVOS_PADRAO,
  calcularS2,
  calcularS4,
  criarContextoAC,
  type BaseAC,
  type Chamado,
} from './index'
import { calcularTendenciaSust } from './tendencia'

// K-708 (D-9, decisão do time 1a): o S2 deixa o chamado sem agente fora, mas diz quantos ficaram de fora e quantos não têm primeiro atendimento.
const HOJE = '2026-10-09T18:00:00-03:00'
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const F = { equipe: [], prioridade: [], periodo: { tipo: '12s' as const } }

const chamado = (i: number, extra: Partial<Chamado> = {}): Chamado => ({
  chamado_id: `T${String(i)}`,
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
// 10 com agente (2 sem primeiro atendimento), 3 sem agente.
const base13 = () => [
  ...Array.from({ length: 10 }, (_, i) => chamado(i, i < 2 ? { status_sla_pa: null } : {})),
  ...Array.from({ length: 3 }, (_, i) => chamado(100 + i, { sem_agente: true })),
]

describe('S2: base sem agente e sem primeiro atendimento (K-708)', () => {
  it('sem agente sai da base e do n da restauração; a contagem diz quantos ficaram fora', () => {
    const r = calcularS2(ctxDe(base13()), F)
    expect(r.base.n).toBe(10)
    expect(r.foraSemAtribuicao).toBe(3)
    const p3 = r.prioridades.find((p) => p.prioridade === 'P3')
    expect(p3?.restauracao.taxa.n).toBe(10)
  })
  it('conta os da base sem primeiro atendimento (o n do primeiro atendimento é menor)', () => {
    const r = calcularS2(ctxDe(base13()), F)
    expect(r.semPrimeiroAtendimento).toBe(2)
    const p3 = r.prioridades.find((p) => p.prioridade === 'P3')
    expect(p3?.primeiroAtendimento.taxa.n).toBe(8)
  })
  it('o S4 segue contando os 13: o S2 mostra 10 na base mais 3 fora', () => {
    const ctx = ctxDe(base13())
    expect(calcularS4(ctx, F).base.n).toBe(13)
    const s2 = calcularS2(ctx, F)
    expect(s2.base.n + (s2.foraSemAtribuicao ?? 0)).toBe(13)
  })
  it('chamado sem agente fora do período ou do filtro não entra na contagem', () => {
    const cs = [
      ...base13(),
      chamado(200, { sem_agente: true, prioridade: 'P1' }),
      chamado(201, { sem_agente: true, data_finalizado: t('2025-01-10T10:00-03:00') }),
    ]
    const r = calcularS2(ctxDe(cs), { ...F, prioridade: ['P3'] })
    expect(r.foraSemAtribuicao).toBe(3)
  })
  it('a tendência mensal também deixa o sem agente fora (mesmo núcleo do S2)', () => {
    const ctx = ctxDe(base13())
    const set = calcularTendenciaSust(ctx)
    const sem = calcularTendenciaSust(ctxDe(base13().filter((c) => c.sem_agente !== true)))
    expect(set.meses.map((m) => m.prioridades)).toEqual(sem.meses.map((m) => m.prioridades))
    expect(set.meses.map((m) => m.volume)).toEqual(sem.meses.map((m) => m.volume))
    expect(set.base.n).toBe(sem.base.n)
    expect(set.base.n).toBe(10)
  })
})
