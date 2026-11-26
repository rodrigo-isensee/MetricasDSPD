import { describe, expect, it } from 'vitest'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  ALVOS_PADRAO,
  calcularEIAcelerato,
  calcularS10,
  criarContextoAC,
  type BaseAC,
  type Chamado,
  type EtapaChamado,
} from './index'

// K-592 L9 (ADR 0039, decisão 11a; achados A1 e A2): histograma do S10 e série mensal da EI da sustentação mostram o valor de 1 a 19
// itens no irmão de amostra pequena, com `n`; com 20 ou mais, só o campo velho.
const HOJE = '2026-10-09T18:00:00-03:00'
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const F = { equipe: [], prioridade: [], periodo: { tipo: '12s' as const } }

function chamado(i: number): { c: Chamado; e: EtapaChamado[] } {
  const id = `T${i}`
  const c: Chamado = {
    chamado_id: id,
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
    primeiro_atendimento_em: t('2026-09-14T11:00-03:00'),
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
  }
  const e = (
    etapa: EtapaChamado['etapa'],
    a: string,
    z: string | null,
    motivo: EtapaChamado['motivo_pendencia'] = null,
  ): EtapaChamado => ({
    chamado_id: id,
    etapa,
    entrada: t(a),
    saida: z ? t(z) : null,
    motivo_pendencia: motivo,
  })
  return {
    c,
    e: [
      e('Novo', '2026-09-14T09:00-03:00', '2026-09-14T09:30-03:00'),
      e('Aguardando atribuição', '2026-09-14T09:30-03:00', '2026-09-14T11:00-03:00'),
      e('Em atendimento N1', '2026-09-14T11:00-03:00', '2026-09-14T12:00-03:00'),
      e('Pendente', '2026-09-14T12:00-03:00', '2026-09-15T09:00-03:00', 'Aguardando solicitante'),
      e('Em atendimento N1', '2026-09-15T09:00-03:00', '2026-09-15T16:00-03:00'),
      e('Aguardando validação', '2026-09-15T16:00-03:00', '2026-09-15T17:00-03:00'),
      e('Encerrado', '2026-09-15T17:00-03:00', null),
    ],
  }
}
const ctxDe = (n: number) => {
  const xs = Array.from({ length: n }, (_, i) => chamado(i))
  const base: BaseAC = {
    chamados: xs.map((x) => x.c),
    etapas: xs.flatMap((x) => x.e),
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
  return criarContextoAC(base, HOJE, CALENDARIO_PADRAO)
}

describe('L9 S10: histograma da fila de atribuição', () => {
  const p3 = (n: number) => calcularS10(ctxDe(n), F).prioridades.find((p) => p.prioridade === 'P3')
  it.each([1, 5, 19])('n %i: histograma null e irmão com n e as faixas', (n) => {
    const p = p3(n)
    expect(p?.n).toBe(n)
    expect(p?.histograma).toBeNull()
    expect(p?.histogramaAmostraPequena?.n).toBe(n)
    expect(p?.histogramaAmostraPequena?.valor.reduce((s, x) => s + x.contagem, 0)).toBe(n)
    expect(SCHEMAS_RESULTADO.S10.safeParse(calcularS10(ctxDe(n), F)).success).toBe(true)
  })
  it('n 20: histograma publicado e sem irmão', () => {
    const p = p3(20)
    expect(p?.histograma?.reduce((s, x) => s + x.contagem, 0)).toBe(20)
    expect(p).not.toHaveProperty('histogramaAmostraPequena')
  })
  it('n 0: nem histograma nem irmão', () => {
    const p = p3(0)
    expect(p?.histograma).toBeNull()
    expect(p).not.toHaveProperty('histogramaAmostraPequena')
  })
})

describe('L9 EI da sustentação: série mensal', () => {
  const pontos = (n: number) =>
    (calcularEIAcelerato(ctxDe(n), F).segmentos.find((s) => s.chave === 'p3')?.serie ?? []).filter(
      (p) => p.n === n,
    )
  it.each([1, 5, 19])('n %i: medianas nulas e irmão com n e valor', (n) => {
    const ps = pontos(n)
    expect(ps.length).toBeGreaterThan(0)
    for (const p of ps) {
      expect(p.cliente).toBeNull()
      expect(p.indicePct).toBeNull()
      expect(p.medianasAmostraPequena?.n).toBe(n)
      expect(p.medianasAmostraPequena?.valor.cliente).toEqual(expect.any(Number))
    }
    expect(SCHEMAS_RESULTADO.EI_SUST.safeParse(calcularEIAcelerato(ctxDe(n), F)).success).toBe(true)
  })
  it('n 20: medianas publicadas e sem irmão', () => {
    const ps = pontos(20)
    expect(ps.length).toBeGreaterThan(0)
    for (const p of ps) {
      expect(p.cliente).not.toBeNull()
      expect(p).not.toHaveProperty('medianasAmostraPequena')
    }
  })
})
