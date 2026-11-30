import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import { ALVOS_PADRAO, calcularS1, criarContextoAC, type BaseAC, type Chamado } from './index'

// K-592 L10 (ADR 0039, decisão 11a; achado A5 do QA): razão do S1 com 1 a 19 chamados. Campo velho null; irmão { n, valor }.
const HOJE = '2026-10-09T18:00:00-03:00'
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const F = { equipe: [], prioridade: [], periodo: { tipo: '12s' as const } }

const chamado = (i: number): Chamado => ({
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
})
const ctxDe = (n: number) => {
  const base: BaseAC = {
    chamados: Array.from({ length: n }, (_, i) => chamado(i)),
    etapas: [],
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
  return criarContextoAC(base, HOJE, CALENDARIO_PADRAO)
}
const r2 = (x: number) => Math.round(x * 100) / 100

describe('S1: razaoMedianaAmostraPequena e razaoP85AmostraPequena', () => {
  const classe = (n: number, p: 'P2' | 'P3' = 'P3') =>
    calcularS1(ctxDe(n), F).prioridades.find((x) => x.prioridade === p)?.restauracao
  it.each([1, 5, 19])('n %i: razões velhas null; irmãos com n e a razão do valor', (n) => {
    const c = classe(n)
    expect(c?.estatistica.status).toBe('insuficiente')
    expect(c?.razaoMediana).toBeNull()
    expect(c?.razaoP85).toBeNull()
    const v = c?.estatistica.valor
    expect(v).toBeDefined()
    expect(c?.razaoMedianaAmostraPequena).toEqual({
      n,
      valor: r2((v?.p50 as number) / (c?.alvoHoras as number)),
    })
    expect(c?.razaoP85AmostraPequena).toEqual({
      n,
      valor: r2((v?.p85 as number) / (c?.alvoHoras as number)),
    })
    expect(c?.razaoMedianaAmostraPequena?.valor).toBeGreaterThan(0)
    // o statusMeta da classe não muda neste lote (A5 só pede a razão)
    expect(c?.statusMeta).toBe('sem-referencia')
  })
  it('n 20: razões como sempre, sem irmãos', () => {
    const c = classe(20)
    expect(c?.razaoMediana).not.toBeNull()
    expect(c?.razaoP85).not.toBeNull()
    expect(c).not.toHaveProperty('razaoMedianaAmostraPequena')
    expect(c).not.toHaveProperty('razaoP85AmostraPequena')
  })
  it('n 0 na prioridade: sem razão e sem irmãos', () => {
    const c = classe(5, 'P2')
    expect(c?.razaoMediana).toBeNull()
    expect(c).not.toHaveProperty('razaoMedianaAmostraPequena')
    expect(c).not.toHaveProperty('razaoP85AmostraPequena')
  })
})
