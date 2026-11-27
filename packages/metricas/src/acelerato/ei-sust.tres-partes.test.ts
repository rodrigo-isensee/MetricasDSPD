import { describe, expect, it } from 'vitest'
import { calcularMetrica } from '../calcular'
import { gerarBaseMock } from '@metricas-dspd/mock'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import { criarContextoBM } from '../businessmap'
import {
  ALVOS_PADRAO,
  calcularEIAcelerato,
  criarContextoAC,
  type BaseAC,
  type Chamado,
  type EtapaChamado,
} from './index'

// K-705 L2 (critério `118:EI_SUST-tres-partes`): as três partes do EI_SUST pelo contrato. Dados fictícios, nomes de etapa do domínio real.
const HOJE = '2026-10-09T18:00:00-03:00'
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const F = { equipe: [], prioridade: [], periodo: { tipo: '12s' as const } }

/** Chamado fechado em 14/09 com as etapas em sequência (hora cheia, a partir das 9 h); só as horas úteis contam. */
function chamado(i: number, etapas: [string, number][]) {
  const id = `T${i}`
  const c = {
    chamado_id: id,
    organizacao: 'DSPD Sustentação',
    tipo_fila: 'DSPD - SSSC',
    equipe: 'SSSC TOTVS',
    natureza: 'incidente',
    categoria_sistema: 'Protheus - Financeiro',
    excluido: false,
    status: 'Concluído',
    prioridade: 'P3',
    aberto_em: t('2026-09-14T09:00-03:00'),
    primeiro_atendimento_em: null,
    restaurado_em: null,
    data_finalizado: t('2026-09-14T17:00-03:00'),
    excecao_sla_registro_posterior: false,
  } as unknown as Chamado
  let hora = 9
  const hh = (n: number) => `${String(n).padStart(2, '0')}:00`
  const e: EtapaChamado[] = etapas.map(([etapa, h]) => {
    const a = hora
    hora += h
    return {
      chamado_id: id,
      etapa: etapa as EtapaChamado['etapa'],
      entrada: t(`2026-09-14T${hh(a)}-03:00`),
      saida: t(`2026-09-14T${hh(hora)}-03:00`),
      motivo_pendencia: null,
    }
  })
  return { c, e }
}

const ctxDe = (xs: { c: Chamado; e: EtapaChamado[] }[]) => {
  const base: BaseAC = {
    chamados: xs.map((x) => x.c),
    etapas: xs.flatMap((x) => x.e),
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
  return criarContextoAC(base, HOJE, CALENDARIO_PADRAO)
}

// Fila inicial (Novo) 3 h, espera (Aguardando Solicitante, das 12 às 14: o almoço não conta, vale 1 h útil) 1 h, time (Em Andamento) 2 h,
// depois a etapa final fora das três partes.
// Fila inicial e espera têm valores DIFERENTES de propósito: se ei.ts trocar uma pela outra, os testes caem (A1 do review e do QA do L1).
const ETAPAS_DISTINTAS: [string, number][] = [
  ['Novo', 3],
  ['Aguardando Solicitante', 2],
  ['Em Andamento', 2],
  ['Concluído', 1],
]

const vinteDois = (etapas: [string, number][]) =>
  Array.from({ length: 22 }, (_, i) => chamado(i, etapas))

describe('EI_SUST em três partes (K-705 L2)', () => {
  it('fila inicial e espera de valores diferentes saem cada uma na sua parte (cai se trocadas em ei.ts)', () => {
    const r = calcularEIAcelerato(ctxDe(vinteDois(ETAPAS_DISTINTAS)), F)
    const p3 = r.segmentos.find((s) => s.chave === 'p3')
    expect(p3?.estatistica.status).toBe('ok')
    if (p3?.estatistica.status !== 'ok') return
    const v = p3.estatistica.valor
    expect(v.filaInicial).toBeCloseTo(3, 6)
    expect(v.time).toBeCloseTo(2, 6)
    expect(v.espera).toBeCloseTo(1, 6)
    expect(r.composicao?.filaInicial).toEqual({ chamados: 22, horasUteis: 66 })
    expect(r.composicao?.time).toEqual({ chamados: 22, horasUteis: 44 })
    expect(r.composicao?.espera).toEqual({ chamados: 22, horasUteis: 22 })
  })

  it('por chamado a soma das três partes é o cliente (aqui, chamados iguais: as medianas e a composição fecham)', () => {
    const r = calcularEIAcelerato(ctxDe(vinteDois(ETAPAS_DISTINTAS)), F)
    const p3 = r.segmentos.find((s) => s.chave === 'p3')
    if (p3?.estatistica.status !== 'ok') throw new Error('esperava ok')
    const v = p3.estatistica.valor
    expect((v.filaInicial ?? NaN) + v.time + (v.espera ?? NaN)).toBeCloseTo(v.cliente, 6)
    const c = r.composicao
    expect(
      (c?.filaInicial.horasUteis ?? NaN) +
        (c?.time?.horasUteis ?? NaN) +
        (c?.espera?.horasUteis ?? NaN),
    ).toBeCloseTo(v.cliente * 22, 6)
  })

  it('a série mensal traz as três partes; abaixo de 20 elas saem nulas e as medianas vão para a amostra pequena', () => {
    const cheio = calcularEIAcelerato(ctxDe(vinteDois(ETAPAS_DISTINTAS)), F)
    const mes = cheio.segmentos.find((s) => s.chave === 'p3')?.serie.find((x) => x.n === 22)
    expect(mes?.filaInicial).toBeCloseTo(3, 6)
    expect(mes?.espera).toBeCloseTo(1, 6)
    const pouco = calcularEIAcelerato(
      ctxDe(Array.from({ length: 5 }, (_, i) => chamado(i, ETAPAS_DISTINTAS))),
      F,
    )
    const m5 = pouco.segmentos.find((s) => s.chave === 'p3')?.serie.find((x) => x.n === 5)
    expect(m5?.filaInicial).toBeNull()
    expect(m5?.espera).toBeNull()
    expect(m5?.medianasAmostraPequena?.valor.filaInicial).toBeCloseTo(3, 6)
    expect(m5?.medianasAmostraPequena?.valor.espera).toBeCloseTo(1, 6)
  })

  it('semTempoDoTime conta os chamados sem etapa do time (fila inicial e espera apenas)', () => {
    const xs = [
      ...vinteDois(ETAPAS_DISTINTAS),
      chamado(900, [
        ['Novo', 2],
        ['Aguardando Solicitante', 1],
        ['Concluído', 1],
      ]),
      chamado(901, [
        ['Novo', 1],
        ['Aguardando Solicitante', 1],
        ['Concluído', 1],
      ]),
    ]
    const r = calcularEIAcelerato(ctxDe(xs), F)
    expect(r.composicao?.chamados).toBe(24)
    expect(r.composicao?.semTempoDoTime).toBe(2)
    expect(r.composicao?.time?.chamados).toBe(22)
  })

  it('tempo do time entre 0 e 1 h útil conta como tempo do time (mata o limite <= 1 em semTempoDoTime)', () => {
    const meia = chamado(902, [
      ['Novo', 1],
      ['Em Andamento', 1],
      ['Concluído', 1],
    ])
    const andamento = meia.e.find((x) => (x.etapa as string) === 'Em Andamento')!
    andamento.saida = andamento.entrada + 30 * 60 * 1000
    const r = calcularEIAcelerato(ctxDe([...vinteDois(ETAPAS_DISTINTAS), meia]), F)
    expect(r.composicao?.chamados).toBe(23)
    expect(r.composicao?.semTempoDoTime).toBe(0)
    expect(r.composicao?.time?.chamados).toBe(23)
  })

  it('EI_FL1, EI_FL2 e EI_FL3 seguem sem os campos novos (BusinessMap nunca recebe as partes da SUST)', () => {
    const b = gerarBaseMock({})
    const ctx = {
      bm: criarContextoBM(b.bm, b.config.hoje, CALENDARIO_PADRAO),
      ac: criarContextoAC(b.ac, b.config.hoje, CALENDARIO_PADRAO),
    }
    const filtros = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' as const } }
    for (const id of ['EI_FL1', 'EI_FL2', 'EI_FL3'] as const) {
      const r = calcularMetrica(id, filtros as never, ctx as never)
      const texto = JSON.stringify(r)
      expect(texto, id).not.toContain('filaInicial')
      expect(texto, id).not.toContain('"espera":')
      expect(texto, id).not.toContain('semTempoDoTime')
      expect(r.segmentos.length, id).toBeGreaterThan(0)
    }
  })
})
