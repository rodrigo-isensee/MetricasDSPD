import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  ALVOS_PADRAO,
  calcularS3,
  calcularS4,
  calcularS5,
  calcularS6,
  criarContextoAC,
  type BaseAC,
  type Chamado,
} from './index'

// K-592 L3c (ADR 0039, decisão 11a): de 1 a 19 o campo velho fica null e o irmão `<campo>AmostraPequena` traz { n, valor }.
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
const ctxDe = (n: number, ajuste: (i: number) => Partial<Chamado> = () => ({})) => {
  const base: BaseAC = {
    chamados: Array.from({ length: n }, (_, i) => chamado(i, ajuste(i))),
    etapas: [],
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
  return criarContextoAC(base, HOJE, CALENDARIO_PADRAO)
}
const MOTIVO_ESC = 'Sem conhecimento técnico no N1' as const

describe('S3: percentual por prioridade e P1+P2 do mês', () => {
  const p1p2 = (i: number) => ({ prioridade: i < 5 ? ('P1' as const) : ('P3' as const) })
  it('n 19: campo velho null e irmão com n e valor', () => {
    const [mes] = calcularS3(ctxDe(19, p1p2), F).meses.filter((m) => m.total > 0)
    expect(mes?.p1p2Pct).toBeNull()
    expect(mes?.p1p2PctAmostraPequena).toEqual({ n: 19, valor: 26.32 })
    const p1 = mes?.porPrioridade.find((p) => p.prioridade === 'P1')
    expect(p1?.pct).toBeNull()
    expect(p1?.pctAmostraPequena).toEqual({ n: 19, valor: 26.32 })
  })
  it('n 20: campo velho como antes e sem irmão', () => {
    const [mes] = calcularS3(ctxDe(20, p1p2), F).meses.filter((m) => m.total > 0)
    expect(mes?.p1p2Pct).toBe(25)
    expect(mes).not.toHaveProperty('p1p2PctAmostraPequena')
    for (const p of mes?.porPrioridade ?? []) expect(p).not.toHaveProperty('pctAmostraPequena')
  })
  it('n 0: nenhum irmão', () => {
    for (const m of calcularS3(ctxDe(0), F).meses) {
      expect(m).not.toHaveProperty('p1p2PctAmostraPequena')
      for (const p of m.porPrioridade) expect(p).not.toHaveProperty('pctAmostraPequena')
    }
  })
})

describe('S3: semPrioridade por mês (121, P-L6-3)', () => {
  const sem = (n: number, semN: number) => {
    const chamados = Array.from({ length: n }, (_, i) => {
      const { prioridade: _p, ...c } = chamado(i)
      return i < semN ? c : { ...c, prioridade: 'P3' as const }
    })
    const base: BaseAC = { chamados, etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } }
    return calcularS3(criarContextoAC(base, HOJE, CALENDARIO_PADRAO), F).meses.filter(
      (m) => m.total > 0,
    )[0]
  }
  it('25 chamados, 5 sem prioridade: n 5, pct 20 e a soma fecha o total', () => {
    const m = sem(25, 5)
    expect(m?.semPrioridade).toEqual({ n: 5, pct: 20 })
    expect((m?.porPrioridade.reduce((a, p) => a + p.n, 0) ?? 0) + (m?.semPrioridade?.n ?? 0)).toBe(
      m?.total,
    )
  })
  it('19 chamados: pct null e irmão com n e valor', () => {
    expect(sem(19, 5)?.semPrioridade).toEqual({
      n: 5,
      pct: null,
      pctAmostraPequena: { n: 19, valor: 26.32 },
    })
  })
  it('sem chamado sem prioridade: n 0', () => {
    expect(sem(25, 0)?.semPrioridade).toEqual({ n: 0, pct: 0 })
  })
})

describe('S4: percentual do nível dentro da prioridade', () => {
  const niveis = (i: number) => ({ nivel_resolucao: i < 4 ? ('N2' as const) : ('N1' as const) })
  const nivelN2 = (n: number) =>
    calcularS4(ctxDe(n, niveis), F)
      .prioridades.find((p) => p.prioridade === 'P3')
      ?.niveis.find((x) => x.nivel === 'N2')
  it('n 19: pct null e irmão com n e valor', () => {
    const c = nivelN2(19)
    expect(c?.pct).toBeNull()
    expect(c?.pctAmostraPequena).toEqual({ n: 19, valor: 21.05 })
  })
  it('n 20: pct como antes e sem irmão', () => {
    const c = nivelN2(20)
    expect(c?.pct).toBe(20)
    expect(c).not.toHaveProperty('pctAmostraPequena')
  })
})

describe('S5 e S6: percentual por motivo (total e por mês)', () => {
  const esc = (i: number) => ({
    nivel_resolucao: 'N2' as const,
    motivo_escalacao: i < 3 ? MOTIVO_ESC : null,
  })
  it('S5 n 19: motivos e evolução com o irmão; n 20: sem irmão', () => {
    const r = calcularS5(ctxDe(19, esc), F)
    const m = r.motivos.find((x) => x.motivo === MOTIVO_ESC)
    expect(m?.pct).toBeNull()
    expect(m?.pctAmostraPequena).toEqual({ n: 19, valor: 15.79 })
    const mes = r.evolucao.find((x) => x.n > 0)
    expect(mes?.motivos.find((x) => x.motivo === MOTIVO_ESC)?.pctAmostraPequena).toEqual({
      n: 19,
      valor: 15.79,
    })
    const m20 = calcularS5(ctxDe(20, esc), F).motivos.find((x) => x.motivo === MOTIVO_ESC)
    expect(m20?.pct).toBe(15)
    expect(m20).not.toHaveProperty('pctAmostraPequena')
  })
  it('S6 n 19: motivos com o irmão; n 20: sem irmão; n 0: nenhum', () => {
    const enc = (i: number) => ({
      motivo_encerramento:
        i < 4 ? ('Contorno aplicado' as const) : ('Resolução definitiva' as const),
    })
    const m = calcularS6(ctxDe(19, enc), F).motivos.find((x) => x.motivo === 'Contorno aplicado')
    expect(m?.pct).toBeNull()
    expect(m?.pctAmostraPequena).toEqual({ n: 19, valor: 21.05 })
    const m20 = calcularS6(ctxDe(20, enc), F).motivos.find((x) => x.motivo === 'Contorno aplicado')
    expect(m20?.pct).toBe(20)
    expect(m20).not.toHaveProperty('pctAmostraPequena')
    expect(calcularS6(ctxDe(0), F).motivos.every((x) => !('pctAmostraPequena' in x))).toBe(true)
  })
})
