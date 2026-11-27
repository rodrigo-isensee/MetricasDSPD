import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO } from './core/calendario'
import { criarContextoAC, type BaseAC, ALVOS_PADRAO } from './acelerato'
import { criarContextoBM, type BaseBM } from './businessmap'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './businessmap/testing'
import { calcularVisaoGeral } from './visaoGeral'

// QA do K-663 (pedido 113, 5a): T2 e T4 da Visão geral com 19 (aviso), 0 (fora) e 20 (sem aviso); T2 sem SLE fora.
const acVazio: BaseAC = { chamados: [], etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } }
const vg = (base: BaseBM) =>
  calcularVisaoGeral(
    criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO),
    criarContextoAC(acVazio, HOJE_TESTE, CALENDARIO_PADRAO),
  )
const varios = (n: number, f: (i: number) => EspecCard) => Array.from({ length: n }, (_, i) => f(i))
// ciclo longo (01/09 a 14/09, mais de 5 dias úteis): fora do SLE de 5 dias da classe Média
const lento = (i: number): EspecCard => ({
  id: `L${i}`,
  criado: '2026-09-01T08:00-03:00',
  trilha: trilhaSimples(
    '2026-09-01T08:00-03:00',
    '2026-09-01T09:00-03:00',
    '2026-09-01T10:00-03:00',
    '2026-09-14T16:00-03:00',
  ),
})
const alerta = (r: ReturnType<typeof vg>, codigo: string) =>
  r.alertas.find((a) => a.codigo === codigo)

describe('K-663 T2', () => {
  it('19 entregas fora do SLE: conta e avisa', () => {
    expect(alerta(vg(umaBase(varios(19, lento))), 'T2_ABAIXO_85')).toMatchObject({
      valor: 1,
      de: 1,
      amostraPequena: true,
    })
  })
  it('20 entregas fora do SLE: conta sem aviso', () => {
    const a = alerta(vg(umaBase(varios(20, lento))), 'T2_ABAIXO_85')
    expect(a).toMatchObject({ valor: 1, de: 1 })
    expect(a).not.toHaveProperty('amostraPequena')
  })
  it('0 entregas: sem alerta', () => {
    expect(alerta(vg(umaBase([])), 'T2_ABAIXO_85')).toBeUndefined()
  })
  it('19 entregas sem SLE publicado: fora', () => {
    const base = umaBase(varios(19, lento))
    base.config.sle = []
    expect(alerta(vg(base), 'T2_ABAIXO_85')).toBeUndefined()
  })
})

// 2 entregues (chegada + saída) e o resto só chega: n = chegadas + saídas; razão C/V acima de 1,0 = fora
const t4Cards = (n: number): EspecCard[] => [
  ...varios(2, (i) => ({
    id: `E${i}`,
    criado: '2026-09-02T08:00-03:00',
    trilha: trilhaSimples(
      '2026-09-02T08:00-03:00',
      '2026-09-02T09:00-03:00',
      '2026-09-02T10:00-03:00',
      '2026-09-03T16:00-03:00',
    ),
  })),
  ...varios(n - 4, (i): EspecCard => ({
    id: `C${i}`,
    criado: '2026-09-02T08:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-09-02T08:00-03:00'],
      ['Pronto para desenvolver', '2026-09-02T09:00-03:00'],
    ],
  })),
]
describe('K-663 T4', () => {
  it.each([
    [19, true],
    [20, false],
  ])('n=%i (chegadas + saídas): alerta conta; aviso=%s', (n, aviso) => {
    const cards = t4Cards(n) // V = 2, C = n - 2
    const a = alerta(vg(umaBase(cards)), 'T4_RAZAO_FORA')
    expect(a).toMatchObject({ valor: 1, de: 1 })
    if (aviso) expect(a).toMatchObject({ amostraPequena: true })
    else expect(a).not.toHaveProperty('amostraPequena')
  })
  it('0 itens: sem alerta', () => {
    expect(alerta(vg(umaBase([])), 'T4_RAZAO_FORA')).toBeUndefined()
  })
})
