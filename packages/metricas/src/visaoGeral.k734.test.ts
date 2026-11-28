import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from './core/calendario'
import { ALVOS_PADRAO, criarContextoAC, type BaseAC } from './acelerato'
import { calcularE1, calcularE4, calcularE5, calcularE9, criarContextoBM } from './businessmap'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './businessmap/testing'
import { calcularVisaoGeral } from './visaoGeral'

// K-734 (pedido 118, W3-1; decisão do dono de 27/11 = a): o Estratégico da Visão geral mostra os quatro indicadores com dado real
// (E4 entregas de projeto, E9 portfólio, E5 frentes, E1 tempo de projeto) só como informação: o número e de quando é, sem meta e sem alerta.
// E2 e E3, sem dado real, ficam fora até terem dado.
const acVazio: BaseAC = { chamados: [], etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } }
const ac = criarContextoAC(acVazio, HOJE_TESTE, CALENDARIO_PADRAO)
const F12M: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12m' } }

const aguardando = (id: string, criado: string): EspecCard => ({
  id,
  gran: 'projeto',
  criado,
  trilha: [['Aguardando priorização', criado]],
})
const concluido = (id: string, inicio: string, entrega: string): EspecCard => ({
  id,
  gran: 'projeto',
  criado: '2026-07-01T08:00:00-03:00',
  trilha: trilhaSimples('2026-07-01T08:00:00-03:00', '2026-07-02T08:00:00-03:00', inicio, entrega),
})
const cards: EspecCard[] = [
  aguardando('P-novo', '2026-10-05T08:00:00-03:00'),
  aguardando('P-velho', '2026-01-05T08:00:00-03:00'),
  ...Array.from({ length: 20 }, (_, i) =>
    concluido(
      `c${i}`,
      `2026-07-${String(2 + i).padStart(2, '0')}T09:00:00-03:00`,
      // entregas em dias diferentes: p50 e p85 do tempo de projeto diferem
      `2026-09-${String(1 + i).padStart(2, '0')}T10:00:00-03:00`,
    ),
  ),
]
const bm = criarContextoBM(umaBase(cards), HOJE_TESTE, CALENDARIO_PADRAO)

function estrategico(soDadoReal: boolean) {
  const r = calcularVisaoGeral(bm, ac, soDadoReal)
  return { r, nivel: r.niveis.find((n) => n.nivel === 'estrategico') }
}

describe('K-734 Estratégico da Visão geral com os quatro de dado real', () => {
  it('na API real: o nível sai com E4, E9, E5 e E1 (E2 e E3 ficam fora), cada um só informativo e sem meta', () => {
    const { r, nivel } = estrategico(true)
    expect(nivel?.indicadores.map((i) => i.codigo)).toEqual(['E4', 'E9', 'E5', 'E1'])
    for (const i of nivel?.indicadores ?? []) {
      expect(i.informativo).toBe(true)
      expect(i.status).toBe('sem-meta')
      expect(i.periodo).toBeDefined()
    }
    // sem meta, sem alerta e fora do status do nível
    expect(nivel?.status).toBe('sem-meta')
    expect(r.alertas.filter((a) => a.nivel === 'estrategico')).toEqual([])
    // E2 e E3 seguem listados como sem dado real, com o motivo
    expect(r.semDadoReal?.map((x) => x.parte)).toContain('estrategico')
  })

  it('os números são os da biblioteca, e de quando é cada um vem do cálculo', () => {
    const { nivel } = estrategico(true)
    const por = (c: string) => nivel?.indicadores.find((i) => i.codigo === c)
    const e4 = calcularE4(bm, F12M)
    const e9 = calcularE9(bm, F12M)
    const e5 = calcularE5(bm, F12M)
    const e1 = calcularE1(bm, F12M)
    expect(por('E4')?.valor).toBe(e4.trimestres.reduce((t, x) => t + x.concluidos, 0))
    expect(por('E4')?.periodo).toEqual(e4.base.janela)
    expect(por('E9')?.valor).toBe(2)
    expect(por('E9')?.valor).toBe(e9.projetos.length)
    expect(por('E9')?.periodo).toEqual({ inicio: '2026-10-09', fim: '2026-10-09' })
    expect(por('E5')?.valor).toBe(e5.vazaoSemanal.mediana)
    expect(por('E5')?.base.n).toBe(e5.vazaoSemanal.n)
    const est = e1.segmentos[0]?.estatistica
    expect(est?.status).toBe('ok')
    expect(por('E1')?.valor).toBe(est?.status === 'ok' ? est.valor.total.p50 : undefined)
    expect(por('E1')?.base.n).toBe(20)
    expect(por('E1')?.periodo).toEqual({
      inicio: e1.janelaPercentis.inicio,
      fim: e1.janelaPercentis.fim,
    })
  })

  it('abaixo de 20 projetos concluídos o tempo de projeto não publica o número (valor nulo e amostra)', () => {
    const poucos = criarContextoBM(umaBase(cards.slice(0, 5)), HOJE_TESTE, CALENDARIO_PADRAO)
    const r = calcularVisaoGeral(poucos, ac, true)
    const e1 = r.niveis
      .find((n) => n.nivel === 'estrategico')
      ?.indicadores.find((i) => i.codigo === 'E1')
    expect(e1?.valor).toBeNull()
    expect(e1?.amostra).toEqual({ n: 3, minimo: 20, unidade: 'projetos concluídos' })
  })

  it('abaixo de 20 frentes concluídas o E5 não publica o número (valor nulo e amostra); com 25 publica a mediana', () => {
    const frentes = (n: number): EspecCard[] =>
      Array.from({ length: n }, (_, i) => ({
        id: `F${i}`,
        gran: 'frente' as const,
        pai: 'PX',
        criado: '2026-06-03T09:00-03:00',
        trilha: trilhaSimples(
          '2026-06-03T09:00-03:00',
          '2026-06-04T09:00-03:00',
          '2026-06-05T09:00-03:00',
          `2026-${i < 28 ? '08' : '09'}-${String(1 + (i % 28)).padStart(2, '0')}T15:00-03:00`,
        ),
      }))
    const e5De = (n: number) =>
      calcularVisaoGeral(
        criarContextoBM(umaBase(frentes(n)), HOJE_TESTE, CALENDARIO_PADRAO),
        ac,
        true,
      )
        .niveis.find((x) => x.nivel === 'estrategico')
        ?.indicadores.find((i) => i.codigo === 'E5')
    const poucas = e5De(3)
    expect(poucas?.valor).toBeNull()
    expect(poucas?.amostra).toEqual({
      n: poucas?.base.n,
      minimo: 20,
      unidade: 'frentes concluídas',
    })
    expect(poucas?.base.n).toBeLessThan(20)
    const muitas = e5De(25)
    expect(muitas?.valor).not.toBeNull()
    expect(muitas?.amostra).toBeNull()
  })

  it('no mock (sem a opção): E3 e E2 com meta seguem e os quatro informativos vêm depois, fora do status do nível', () => {
    const { nivel } = estrategico(false)
    const codigos = nivel?.indicadores.map((i) => i.codigo)
    expect(codigos).toEqual(['E3', 'E2', 'E4', 'E9', 'E5', 'E1'])
    expect(nivel?.indicadores.filter((i) => i.informativo === true)).toHaveLength(4)
    expect(nivel?.indicadores.slice(0, 2).every((i) => i.informativo === undefined)).toBe(true)
    // E3 e E2 sem amostra saem `insuficiente`: os informativos (sem-meta) não desmancham o status do nível
    expect(nivel?.indicadores.slice(0, 2).map((i) => i.status)).toEqual([
      'insuficiente',
      'insuficiente',
    ])
    expect(nivel?.status).toBe('insuficiente')
  })
})
