import { describe, expect, it } from 'vitest'
import { CAUSAS_RAIZ_BUG, type FiltrosFluxo, type TipoCard } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularO2, calcularO27, calcularT5, calcularT7, type BaseBM } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

// K-592 L10 (ADR 0039, decisão 11a; achados A4 a A7 do QA): situação por item do O2 e T7, statusMeta do O2, causas do O27 e ranking do T5
// abaixo de 20 itens. Campo velho igual com 20 ou mais; de 1 a 19 o irmão `<campo>AmostraPequena { n, valor }`; com 0 item, nada.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (base: BaseBM) => criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO)
const varios = (n: number, f: (i: number) => EspecCard) => Array.from({ length: n }, (_, i) => f(i))
const nenhum = (o: object, ...ks: string[]) => ks.forEach((k) => expect(o, k).not.toHaveProperty(k))

/** Concluído na janela com ciclo de 1 dia útil (2026-09-01 a 2026-09-02). */
const concluido = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: '2026-08-31T08:00-03:00',
  trilha: trilhaSimples(
    '2026-08-31T08:00-03:00',
    '2026-09-01T09:00-03:00',
    '2026-09-01T10:00-03:00',
    '2026-09-02T10:00-03:00',
  ),
  ...extra,
})
/** Em andamento desde `inicio`. */
const aberto = (id: string, inicio: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: inicio,
  trilha: [
    ['Aguardando priorização', inicio],
    ['Pronto para desenvolver', inicio],
    ['Em desenvolvimento', inicio],
  ],
  ...extra,
})
const VELHO = '2026-08-03T08:00-03:00' // muito acima do P95 do ciclo de 1 dia útil
const NOVO = '2026-10-09T08:00-03:00' // menos de 1 dia útil de idade

describe('O2 e T7: situação do item e statusMeta com referência de 1 a 19 concluídos', () => {
  const o2 = (nRef: number, abertos: EspecCard[]) =>
    calcularO2(ctxDe(umaBase([...varios(nRef, (i) => concluido(`C${i}`)), ...abertos])), F)

  it.each([1, 5, 19])(
    'O2 n %i: situacao segue sem-referencia; o irmão traz a situação com o n da referência',
    (n) => {
      const r = o2(n, [aberto('V', VELHO), aberto('N', NOVO)])
      const velho = r.itens.find((i) => i.cardId === 'V')
      const novo = r.itens.find((i) => i.cardId === 'N')
      expect(velho?.situacao).toBe('sem-referencia')
      expect(velho?.situacaoAmostraPequena).toEqual({ n, valor: 'acima-p95' })
      expect(novo?.situacao).toBe('sem-referencia')
      expect(novo?.situacaoAmostraPequena).toEqual({ n, valor: 'dentro' })
      expect(r.statusMeta).toBe('sem-referencia')
      expect(r.statusMetaAmostraPequena).toEqual({ n, valor: 'fora' })
      expect(SCHEMAS_RESULTADO.O2.safeParse(r).success).toBe(true)
    },
  )
  it('O2 n 5, só itens dentro: o veredito do irmão é dentro', () => {
    const r = o2(5, [aberto('N', NOVO)])
    expect(r.statusMeta).toBe('sem-referencia')
    expect(r.statusMetaAmostraPequena).toEqual({ n: 5, valor: 'dentro' })
  })
  it('O2 n 20: como sempre, sem irmãos', () => {
    const r = o2(20, [aberto('V', VELHO), aberto('N', NOVO)])
    expect(r.itens.map((i) => i.situacao)).toEqual(['dentro', 'acima-p95'])
    expect(r.statusMeta).toBe('fora')
    nenhum(r, 'statusMetaAmostraPequena')
    r.itens.forEach((i) => nenhum(i, 'situacaoAmostraPequena'))
  })
  it('O2 n 0 concluídos: sem referência e sem irmãos', () => {
    const r = o2(0, [aberto('V', VELHO)])
    expect(r.itens[0]?.situacao).toBe('sem-referencia')
    nenhum(r, 'statusMetaAmostraPequena')
    nenhum(r.itens[0] ?? {}, 'situacaoAmostraPequena')
  })
  it('O2: com um tipo de 20 e outro de 5, o statusMeta é do tipo de 20 e não há irmão no statusMeta; o tipo pequeno leva o irmão no item', () => {
    const r = o2(0, [
      ...varios(20, (i) => concluido(`P${i}`, { tipo: 'Trabalho de produto' })),
      ...varios(5, (i) => concluido(`H${i}`, { tipo: 'Habilitador' })),
      aberto('AP', VELHO, { tipo: 'Trabalho de produto' }),
      aberto('AH', VELHO, { tipo: 'Habilitador' }),
    ])
    expect(r.statusMeta).toBe('fora')
    nenhum(r, 'statusMetaAmostraPequena')
    expect(r.itens.find((i) => i.cardId === 'AP')?.situacao).toBe('acima-p95')
    expect(r.itens.find((i) => i.cardId === 'AH')?.situacaoAmostraPequena).toEqual({
      n: 5,
      valor: 'acima-p95',
    })
  })
  it('O2: com dois tipos pequenos, o n do veredito é o menor deles', () => {
    const r = o2(0, [
      ...varios(12, (i) => concluido(`P${i}`, { tipo: 'Trabalho de produto' })),
      ...varios(5, (i) => concluido(`H${i}`, { tipo: 'Habilitador' })),
      aberto('AP', NOVO, { tipo: 'Trabalho de produto' }),
      aberto('AH', NOVO, { tipo: 'Habilitador' }),
    ])
    expect(r.statusMetaAmostraPequena).toEqual({ n: 5, valor: 'dentro' })
  })

  const t7 = (nRef: number, abertas: EspecCard[]) =>
    calcularT7(
      ctxDe(
        umaBase(
          [...varios(nRef, (i) => concluido(`F${i}`)), ...abertas].map((e) => ({
            ...e,
            gran: 'frente' as const,
          })),
        ),
      ),
      F,
    )
  it.each([1, 5, 19])('T7 n %i: situacao sem-referencia e o irmão com a situação e o n', (n) => {
    const r = t7(n, [aberto('V', VELHO), aberto('N', NOVO)])
    const velho = r.idades.find((i) => i.cardId === 'V')
    const novo = r.idades.find((i) => i.cardId === 'N')
    expect(velho?.situacao).toBe('sem-referencia')
    expect(velho?.situacaoAmostraPequena).toEqual({ n, valor: 'acima-p95' })
    expect(novo?.situacaoAmostraPequena).toEqual({ n, valor: 'dentro' })
    expect(SCHEMAS_RESULTADO.T7.safeParse(r).success).toBe(true)
  })
  it('T7 n 20: como sempre, sem irmão; n 0: sem irmão', () => {
    const r = t7(20, [aberto('V', VELHO)])
    expect(r.idades[0]?.situacao).toBe('acima-p95')
    nenhum(r.idades[0] ?? {}, 'situacaoAmostraPequena')
    const vazio = t7(0, [aberto('V', VELHO)])
    expect(vazio.idades[0]?.situacao).toBe('sem-referencia')
    nenhum(vazio.idades[0] ?? {}, 'situacaoAmostraPequena')
  })
})

describe('O27: causasAmostraPequena com 1 a 19 bugs com causa', () => {
  const bug = (id: string, tipo: TipoCard, causa: string | null): EspecCard => ({
    ...concluido(id, { tipo, causaRaiz: causa }),
  })
  const coluna = (nComCausa: number, tipo: TipoCard = 'Bug interno', semCausa = 0) => {
    const r = calcularO27(
      ctxDe(
        umaBase([
          ...varios(nComCausa, (i) =>
            bug(`a${i}`, tipo, i % 2 === 0 ? 'efeito_colateral' : 'nao_e_bug'),
          ),
          ...varios(semCausa, (i) => bug(`s${i}`, tipo, null)),
        ]),
      ),
      F,
    )
    expect(SCHEMAS_RESULTADO.O27.safeParse(r).success).toBe(true)
    return r.porTipo.find((x) => x.tipo === tipo)
  }
  it.each([1, 5, 19])(
    'n %i: causas segue null; o irmão traz as 12 linhas com n = comCausa',
    (n) => {
      const c = coluna(n, 'Bug interno', 3)
      expect(c?.causas).toBeNull()
      expect(c?.causasAmostraPequena?.n).toBe(n)
      expect(c?.causasAmostraPequena?.valor).toHaveLength(CAUSAS_RAIZ_BUG.length)
      expect(c?.causasAmostraPequena?.valor.map((l) => l.causa)).toEqual(
        CAUSAS_RAIZ_BUG.map((x) => x.codigo),
      )
      const ef = c?.causasAmostraPequena?.valor.find((l) => l.causa === 'efeito_colateral')
      expect(ef).toMatchObject({ n: Math.ceil(n / 2), pct: (Math.ceil(n / 2) / n) * 100 })
      expect(c?.naoInformada).toBe(3) // os sem causa nunca entram no denominador
    },
  )
  it('n 20: causas como sempre, sem irmão; n 0 com causa: sem irmão e causas null', () => {
    const c = coluna(20)
    expect(c?.causas).not.toBeNull()
    nenhum(c ?? {}, 'causasAmostraPequena')
    const z = coluna(0, 'Bug interno', 4)
    expect(z?.causas).toBeNull()
    nenhum(z ?? {}, 'causasAmostraPequena')
  })
  it('o mínimo vale por tipo: um tipo com 20 publica, o outro com 5 leva o irmão; sem somar', () => {
    const r = calcularO27(
      ctxDe(
        umaBase([
          ...varios(20, (i) => bug(`a${i}`, 'Bug interno', 'efeito_colateral')),
          ...varios(5, (i) => bug(`b${i}`, 'Defeito em produção', 'efeito_colateral')),
        ]),
      ),
      F,
    )
    const [interno, producao] = r.porTipo
    expect(interno?.causas).not.toBeNull()
    nenhum(interno ?? {}, 'causasAmostraPequena')
    expect(producao?.causas).toBeNull()
    expect(producao?.causasAmostraPequena?.n).toBe(5)
  })
})

describe('T5: ranking de variacaoSemestre com sistemas de 1 a 19 itens', () => {
  const entregue = (id: string, sistema: string, d: string): EspecCard => ({
    id,
    sistema,
    criado: d + 'T08:00-03:00',
    trilha: trilhaSimples(
      d + 'T08:00-03:00',
      d + 'T09:00-03:00',
      d + 'T10:00-03:00',
      d + 'T16:00-03:00',
    ),
  })
  // n itens do sistema no semestre atual (nA, `kA` de falha) e no anterior (nB, `kB` de falha)
  const base = (sistema: string, nA: number, kA: number, nB: number, kB: number) => {
    const b = umaBase([
      ...varios(nA, (i) => entregue(`A${sistema}${i}`, sistema, '2026-09-02')),
      ...varios(nB, (i) => entregue(`B${sistema}${i}`, sistema, '2026-02-10')),
    ])
    b.cards.forEach((c) => {
      const k = Number(c.card_id.replace(/\D/g, ''))
      const falha = c.card_id.startsWith('A') ? k < kA : k < kB
      if (falha) c.origem_demanda = 'Erro em entrega anterior'
    })
    return b
  }
  const juntar = (...bs: BaseBM[]): BaseBM => {
    const [p, ...resto] = bs as [BaseBM, ...BaseBM[]]
    for (const b of resto) {
      p.cards.push(...b.cards)
      p.transicoes.push(...b.transicoes)
    }
    return p
  }
  it.each([1, 5, 19])(
    'sistema com n %i no atual e anterior de 20: atualPct null, irmão com n; variação no irmão (n do menor lado)',
    (n) => {
      const r = calcularT5(ctxDe(base('Sis', n, 1, 20, 10)), F)
      const v = r.variacaoSemestre[0]
      expect(r.variacaoSemestre).toHaveLength(1)
      expect(v?.atualPct).toBeNull()
      expect(v?.atualPctAmostraPequena?.n).toBe(n)
      expect(v?.atualPctAmostraPequena?.valor).toBeCloseTo((1 / n) * 100, 1)
      expect(v?.anteriorPct).toBe(50)
      expect(v?.variacaoPct).toBeNull()
      expect(v?.variacaoPctAmostraPequena?.n).toBe(n)
      nenhum(v ?? {}, 'anteriorPctAmostraPequena')
    },
  )
  it('atual de 5 e anterior de 8: os dois irmãos; n da variação = 5, o menor dos dois', () => {
    const v = calcularT5(ctxDe(base('Sis', 5, 1, 8, 4)), F).variacaoSemestre[0]
    expect(v?.atualPctAmostraPequena).toEqual({ n: 5, valor: 20 })
    expect(v?.anteriorPctAmostraPequena).toEqual({ n: 8, valor: 50 })
    expect(v?.variacaoPctAmostraPequena).toEqual({ n: 5, valor: -60 })
  })
  it('atual de 20: igual a antes, sem o irmão do atual', () => {
    const v = calcularT5(ctxDe(base('Sis', 20, 4, 20, 10)), F).variacaoSemestre[0]
    expect(v?.atualPct).toBe(20)
    expect(v?.variacaoPct).toBe(-60)
    nenhum(
      v ?? {},
      'atualPctAmostraPequena',
      'variacaoPctAmostraPequena',
      'anteriorPctAmostraPequena',
    )
  })
  it('sem anterior: o atual pequeno aparece, sem variação; anterior sem falha (0%): sem variação', () => {
    const v = calcularT5(ctxDe(base('Sis', 5, 1, 0, 0)), F).variacaoSemestre[0]
    expect(v?.atualPctAmostraPequena).toEqual({ n: 5, valor: 20 })
    nenhum(v ?? {}, 'variacaoPctAmostraPequena', 'anteriorPctAmostraPequena')
    const z = calcularT5(ctxDe(base('Sis', 5, 1, 4, 0)), F).variacaoSemestre[0]
    expect(z?.anteriorPctAmostraPequena).toEqual({ n: 4, valor: 0 })
    nenhum(z ?? {}, 'variacaoPctAmostraPequena')
  })
  it('o ranking mistura sistema de 20 e sistemas pequenos pela parcela de falha, só dois entram', () => {
    const r = calcularT5(
      ctxDe(
        juntar(
          base('Grande', 20, 2, 20, 4),
          base('Pequeno', 4, 3, 4, 1),
          base('Outro', 6, 0, 6, 1),
        ),
      ),
      F,
    )
    expect(r.variacaoSemestre.map((v) => v.sistema)).toEqual(['Pequeno', 'Grande'])
    expect(r.variacaoSemestre[0]?.atualPctAmostraPequena).toEqual({ n: 4, valor: 75 })
    expect(r.variacaoSemestre[1]?.atualPct).toBe(10)
    expect(SCHEMAS_RESULTADO.T5.safeParse(r).success).toBe(true)
  })
})
