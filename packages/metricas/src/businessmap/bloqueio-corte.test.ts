import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, horasUteisEntre, instanteDeIso } from '../core/calendario'
import {
  INSTANTE_CORTE_BLOQUEIO,
  calcularBloqueados,
  calcularO1,
  calcularO19,
  calcularO2,
  calcularT10,
  cortarBloqueiosNoCorte,
} from './index'
import { criarContextoBM } from './indice'
import type { FatoBloqueio } from './modelo'
import { trilhaSimples, umaBase } from './testing'

// K-757 L4, review A1 (E1.629): o corte de 01/11/2026 mantém o tempo depois da data; vive na biblioteca (T2.5), nunca no SQL.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const HOJE = '2026-11-20T18:00-03:00'
const cal = CALENDARIO_PADRAO
const ms = (iso: string) => instanteDeIso(iso, cal)
const bloqueio = (extra: Partial<FatoBloqueio>): FatoBloqueio => ({
  card_id: 'A',
  motivo: 'Aguardando fornecedor',
  coluna_em_que_bloqueou: 'Em desenvolvimento',
  fornecedor: null,
  inicio: ms('2026-10-20T09:00-03:00'),
  fim: null,
  duracao_horas_uteis: null,
  ...extra,
})

describe('cortarBloqueiosNoCorte', () => {
  it('o corte é a meia-noite de Brasília de 01/11/2026', () => {
    expect(INSTANTE_CORTE_BLOQUEIO).toBe(Date.parse('2026-11-01T03:00:00.000Z'))
  })
  it('aberto iniciado antes entra com início no corte, sem duração', () => {
    expect(cortarBloqueiosNoCorte([bloqueio({})], cal)).toEqual([
      bloqueio({ inicio: INSTANTE_CORTE_BLOQUEIO }),
    ])
  })
  it('encerrado que atravessa o corte conta só as horas úteis depois dele', () => {
    const fim = ms('2026-11-04T12:00-03:00')
    const [b] = cortarBloqueiosNoCorte([bloqueio({ fim, duracao_horas_uteis: 99 })], cal)
    expect(b).toMatchObject({
      inicio: INSTANTE_CORTE_BLOQUEIO,
      fim,
      duracao_horas_uteis: horasUteisEntre(INSTANTE_CORTE_BLOQUEIO, fim, cal),
    })
    expect(b!.duracao_horas_uteis).toBeLessThan(99)
  })
  it('encerrado exatamente no corte sai da leitura (fim igual ao corte não vira bloqueio de duração zero)', () => {
    const noCorte = bloqueio({ fim: INSTANTE_CORTE_BLOQUEIO, duracao_horas_uteis: 8 })
    expect(cortarBloqueiosNoCorte([noCorte], cal)).toEqual([])
  })
  it('encerrado até o corte sai da leitura; iniciado depois fica intacto', () => {
    const antes = bloqueio({ fim: ms('2026-10-25T09:00-03:00'), duracao_horas_uteis: 8 })
    const depois = bloqueio({
      inicio: ms('2026-11-03T09:00-03:00'),
      fim: ms('2026-11-03T12:00-03:00'),
      duracao_horas_uteis: 3,
    })
    expect(cortarBloqueiosNoCorte([antes, depois], cal)).toEqual([depois])
  })
})

describe('bloqueio aberto iniciado antes de 01/11 nos cálculos', () => {
  const trilha = trilhaSimples(
    '2026-10-15T09:00-03:00',
    '2026-10-15T10:00-03:00',
    '2026-10-16T08:00-03:00',
    '2026-12-30T08:00-03:00',
  )
  const aberto = [{ id: 'A', criado: '2026-10-15T09:00-03:00', trilha: trilha.slice(0, 3) }]
  const ctxCom = (bl: FatoBloqueio[]) => criarContextoBM(umaBase(aberto, bl), HOJE, cal)
  const cortado = ctxCom(cortarBloqueiosNoCorte([bloqueio({})], cal))
  const esperado = ctxCom([bloqueio({ inicio: INSTANTE_CORTE_BLOQUEIO })])
  const semCorte = ctxCom([bloqueio({})])

  it('O1, O2 e BLOQUEADOS leem o bloqueio com início em 01/11', () => {
    expect(calcularO1(cortado, F).hoje.bloqueados).toBe(1)
    expect(calcularO1(cortado, F)).toEqual(calcularO1(esperado, F))
    expect(calcularO2(cortado, F)).toEqual(calcularO2(esperado, F))
    const itens = calcularBloqueados(cortado, F).itens
    expect(itens).toHaveLength(1)
    expect(itens).toEqual(calcularBloqueados(esperado, F).itens)
    expect(itens[0]!.bloqueadoHaDiasUteis).toBeLessThan(
      calcularBloqueados(semCorte, F).itens[0]!.bloqueadoHaDiasUteis,
    )
  })

  it('O19 e T10 contam o bloqueio encerrado que atravessa o corte só pelo tempo depois dele', () => {
    const fim = ms('2026-11-10T12:00-03:00')
    const bruto = bloqueio({ fim, duracao_horas_uteis: 200 })
    const comCorte = ctxCom(cortarBloqueiosNoCorte([bruto], cal))
    const direto = ctxCom([
      bloqueio({
        inicio: INSTANTE_CORTE_BLOQUEIO,
        fim,
        duracao_horas_uteis: horasUteisEntre(INSTANTE_CORTE_BLOQUEIO, fim, cal),
      }),
    ])
    expect(calcularO19(comCorte, F)).toEqual(calcularO19(direto, F))
    expect(calcularT10(comCorte, F)).toEqual(calcularT10(direto, F))
    expect(calcularT10(comCorte, F).esperaFornecedores?.bloqueios).toBe(1)
    expect(calcularT10(comCorte, F).totalDiasUteis).toBeLessThan(
      calcularT10(ctxCom([bruto]), F).totalDiasUteis,
    )
  })
})
