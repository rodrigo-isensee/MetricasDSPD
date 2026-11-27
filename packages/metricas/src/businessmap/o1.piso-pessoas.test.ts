import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularO1 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase } from './testing'
import type { BaseBM } from './modelo'

// Cobertura do aviso de piso de pessoas do O1 (K-621/K-670, 118 E4.16): time do recorte sem limite no
// BusinessMap e com menos pessoas que o piso entra no aviso; time ausente da contagem conta como 0.
const trilha = trilhaSimples(
  '2026-09-01T09:00-03:00',
  '2026-09-01T10:00-03:00',
  '2026-09-02T08:00-03:00',
  '2026-09-30T17:00-03:00',
).slice(0, 3)

function base(
  nomes: string[],
  limiteFluxo: Record<string, number>,
  extra: {
    pessoas?: Record<string, number>
    piso?: number
    porColuna?: boolean
    semFonte?: boolean
  },
): BaseBM {
  const b = umaBase([{ id: 'W1', criado: '2026-09-01T09:00-03:00', trilha }])
  b.cards[0]!.quadro_id = '35'
  return {
    ...b,
    config: {
      ...b.config,
      limite_wip_fluxo: limiteFluxo,
      ...(extra.porColuna === false ? {} : { limite_wip_por_coluna: true }),
      equipes: nomes.map((nome) => ({ nome, sistemas: [] })),
      ...(extra.pessoas ? { pessoas_por_time: extra.pessoas } : {}),
      ...(extra.semFonte ? { horas_sem_fonte: true } : {}),
      ...(extra.piso !== undefined ? { piso_pessoas_por_time: extra.piso } : {}),
    },
  }
}
const o1 = (b: BaseBM, equipe: string[] = []) =>
  calcularO1(criarContextoBM(b, HOJE_TESTE, CALENDARIO_PADRAO), {
    equipe,
    tipo: [],
    sistema: [],
    periodo: { tipo: '12s' },
  })

const nomes = ['Equipe A', 'Equipe B', 'Equipe C', 'Equipe D']

describe('O1: aviso de piso de pessoas por time', () => {
  it('lista só o time sem limite no BusinessMap com menos pessoas que o piso; ausente da contagem conta 0', () => {
    const r = o1(
      base(
        nomes,
        { 'Equipe A': 3, 'Equipe B': 0 },
        { pessoas: { 'Equipe B': 1, 'Equipe D': 2 }, piso: 2 },
      ),
    )
    expect(r.avisoPisoTime).toEqual({ piso: 2, times: ['Equipe B', 'Equipe C'] })
  })

  it('limite do BusinessMap positivo dispensa o piso, mesmo sem pessoas', () => {
    const r = o1(base(['Equipe A'], { 'Equipe A': 4 }, { pessoas: {}, piso: 2 }))
    expect(r.avisoPisoTime).toBeUndefined()
  })

  // K-752: o filtro do limite no BusinessMap é o que separa o time com limite do time sem limite; com 1 pessoa (abaixo do piso)
  // o time com limite não entra no aviso, e o limite calculado segue sendo o do BusinessMap, não 2 itens por pessoa.
  it('K-752: time com limite no BusinessMap e abaixo do piso de pessoas não entra no aviso e mantém o limite do quadro', () => {
    const r = o1(
      base(
        ['Equipe A', 'Equipe B'],
        { 'Equipe A': 5, 'Equipe B': 0 },
        { pessoas: { 'Equipe A': 1, 'Equipe B': 1 }, piso: 2 },
      ),
    )
    expect(r.avisoPisoTime).toEqual({ piso: 2, times: ['Equipe B'] })
    const so = o1(base(['Equipe A'], { 'Equipe A': 5 }, { pessoas: { 'Equipe A': 1 }, piso: 2 }), [
      'equipe-a',
    ])
    expect(so.avisoPisoTime).toBeUndefined()
    expect(so.serie.every((d) => d.limite === 5)).toBe(true)
  })

  it('time ausente de limite_wip_fluxo e das pessoas entra no aviso', () => {
    const r = o1(base(['Equipe A'], {}, { pessoas: { 'Equipe Z': 5 }, piso: 2 }), ['equipe-a'])
    expect(r.avisoPisoTime).toEqual({ piso: 2, times: ['Equipe A'] })
  })

  it('sem o piso, sem a contagem de pessoas ou sem a marca por coluna, não há aviso', () => {
    expect(o1(base(nomes, {}, { pessoas: {} })).avisoPisoTime).toBeUndefined()
    expect(o1(base(nomes, {}, { piso: 2 })).avisoPisoTime).toBeUndefined()
    expect(
      o1(base(nomes, {}, { pessoas: {}, piso: 2, porColuna: false })).avisoPisoTime,
    ).toBeUndefined()
  })

  // K-754 (A2 = a): fonte de horas vazia = sem informação; o time sem limite no BusinessMap não é 0 pessoas.
  it('K-754: fonte de horas vazia tira o aviso de piso e marca o time sem limite como sem fonte de horas; time com limite no BusinessMap fica de fora', () => {
    const r = o1(base(nomes, { 'Equipe A': 3 }, { pessoas: {}, piso: 2, semFonte: true }))
    expect(r.avisoPisoTime).toBeUndefined()
    expect(r.semFonteHoras).toEqual({ times: ['Equipe B', 'Equipe C', 'Equipe D'] })
    expect(r.hoje.limite).toBe(0)
  })

  it('K-754: com a fonte de horas presente, o time de 0 ou 1 pessoa segue com o aviso e sem semFonteHoras', () => {
    const r = o1(base(['Equipe A'], {}, { pessoas: { 'Equipe Z': 5 }, piso: 2 }), ['equipe-a'])
    expect(r.avisoPisoTime).toEqual({ piso: 2, times: ['Equipe A'] })
    expect(r.semFonteHoras).toBeUndefined()
  })
})
