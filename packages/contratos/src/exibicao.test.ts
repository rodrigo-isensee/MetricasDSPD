import { describe, expect, it } from 'vitest'
import { CARTOES_RETIRADOS, CATALOGO_CARTOES, PAINEIS_COM_CARTOES } from './cartoes'
import {
  MARCACAO_PADRAO,
  corpoMarcacaoExibicaoSchema,
  lerMarcacaoExibicao,
  lugarEfetivo,
  marcacaoExibicaoSchema,
} from './exibicao'

const nucleo = CATALOGO_CARTOES.find((c) => c.grupo === 'nucleo')!
const compl = CATALOGO_CARTOES.find((c) => c.grupo === 'complementar')!
const perc = CATALOGO_CARTOES.find((c) => c.grupo === 'percepcao')!
const outroPainel = CATALOGO_CARTOES.find((c) => c.painel !== nucleo.painel)!

const marca = (painel: string, lugar: Record<string, string>) => ({
  versao: 1,
  revisao: 3,
  paineis: { [painel]: { lugar } },
  atualizadoEm: '2026-11-26T12:00:00.000Z',
})

describe('lugarEfetivo', () => {
  it('marcação vazia = catálogo (painel de hoje) para todos os cartões fora da percepção', () => {
    for (const c of CATALOGO_CARTOES) {
      expect(lugarEfetivo(c.painel, c.id, MARCACAO_PADRAO)).toBe(
        c.grupo === 'complementar' ? 'complementares' : 'painel',
      )
    }
  })
  it('sem o argumento usa a marcação padrão', () => {
    expect(lugarEfetivo(nucleo.painel, nucleo.id)).toBe('painel')
  })
  it('a marcação decide o lugar nos dois sentidos', () => {
    const m = lerMarcacaoExibicao({
      versao: 1,
      revisao: 1,
      atualizadoEm: null,
      paineis: {
        [nucleo.painel]: {
          lugar: {
            [nucleo.id]: 'complementares',
            ...(compl.painel === nucleo.painel ? { [compl.id]: 'painel' } : {}),
          },
        },
        ...(compl.painel === nucleo.painel
          ? {}
          : { [compl.painel]: { lugar: { [compl.id]: 'painel' } } }),
      },
    })
    expect(lugarEfetivo(nucleo.painel, nucleo.id, m)).toBe('complementares')
    expect(lugarEfetivo(compl.painel, compl.id, m)).toBe('painel')
  })
})

describe('marcacaoExibicaoSchema (escrita estrita)', () => {
  it('aceita a marcação padrão e uma marcação válida', () => {
    expect(marcacaoExibicaoSchema.safeParse(MARCACAO_PADRAO).success).toBe(true)
    expect(
      marcacaoExibicaoSchema.safeParse(marca(nucleo.painel, { [nucleo.id]: 'complementares' }))
        .success,
    ).toBe(true)
  })
  it('recusa id de outro painel', () => {
    const outro = CATALOGO_CARTOES.find((c) => c.painel !== nucleo.painel && c.id !== nucleo.id)!
    expect(
      marcacaoExibicaoSchema.safeParse(marca(nucleo.painel, { [outro.id]: 'painel' })).success,
    ).toBe(false)
    expect(outroPainel.painel).not.toBe(nucleo.painel)
  })
  it('recusa id do grupo percepcao', () => {
    expect(
      marcacaoExibicaoSchema.safeParse(marca(perc.painel, { [perc.id]: 'painel' })).success,
    ).toBe(false)
  })
  it('recusa chave desconhecida (topo, painel, bloco) e lugar desconhecido', () => {
    const base = marca(nucleo.painel, { [nucleo.id]: 'painel' })
    expect(marcacaoExibicaoSchema.safeParse({ ...base, origem: 'x' }).success).toBe(false)
    expect(
      marcacaoExibicaoSchema.safeParse({ ...base, paineis: { inexistente: { lugar: {} } } })
        .success,
    ).toBe(false)
    expect(
      marcacaoExibicaoSchema.safeParse({
        ...base,
        paineis: { [nucleo.painel]: { lugar: {}, extra: 1 } },
      }).success,
    ).toBe(false)
    expect(
      marcacaoExibicaoSchema.safeParse(marca(nucleo.painel, { [nucleo.id]: 'escondido' })).success,
    ).toBe(false)
  })
  it('recusa revisão negativa ou fracionária e versão diferente de 1', () => {
    const base = marca(nucleo.painel, {})
    expect(marcacaoExibicaoSchema.safeParse({ ...base, revisao: -1 }).success).toBe(false)
    expect(marcacaoExibicaoSchema.safeParse({ ...base, revisao: 1.5 }).success).toBe(false)
    expect(marcacaoExibicaoSchema.safeParse({ ...base, versao: 2 }).success).toBe(false)
  })
})

describe('corpoMarcacaoExibicaoSchema', () => {
  it('aceita só revisao e paineis válidos e recusa origem', () => {
    const ok = { revisao: 0, paineis: { [nucleo.painel]: { lugar: { [nucleo.id]: 'painel' } } } }
    expect(corpoMarcacaoExibicaoSchema.safeParse(ok).success).toBe(true)
    expect(corpoMarcacaoExibicaoSchema.safeParse({ ...ok, origem: 'x' }).success).toBe(false)
    expect(corpoMarcacaoExibicaoSchema.safeParse({ ...ok, revisao: -1 }).success).toBe(false)
    expect(
      corpoMarcacaoExibicaoSchema.safeParse({
        revisao: 0,
        paineis: { [perc.painel]: { lugar: { [perc.id]: 'painel' } } },
      }).success,
    ).toBe(false)
  })
})

describe('lerMarcacaoExibicao (leitura tolerante)', () => {
  it('estrutura inválida ou versão diferente de 1 vira o padrão', () => {
    for (const v of [null, undefined, 'x', [], 7, { versao: 2, revisao: 1, paineis: {} }]) {
      expect(lerMarcacaoExibicao(v)).toEqual(MARCACAO_PADRAO)
    }
  })
  it('id desconhecido, de outro painel ou da percepcao descarta só a entrada', () => {
    const m = lerMarcacaoExibicao(
      marca(nucleo.painel, {
        [nucleo.id]: 'complementares',
        'id-do-futuro': 'painel',
        [perc.id]: 'painel',
      }),
    )
    expect(m.paineis[nucleo.painel]?.lugar).toEqual({ [nucleo.id]: 'complementares' })
    expect(m.revisao).toBe(3)
    expect(m.atualizadoEm).toBe('2026-11-26T12:00:00.000Z')
  })
  it('lugar desconhecido descarta só a entrada', () => {
    const m = lerMarcacaoExibicao(
      marca(nucleo.painel, { [nucleo.id]: 'sumido', [compl.id]: 'painel' }),
    )
    const lugar = m.paineis[nucleo.painel]?.lugar
    expect(lugar).toEqual(compl.painel === nucleo.painel ? { [compl.id]: 'painel' } : {})
    expect(Object.hasOwn(lugar ?? {}, nucleo.id)).toBe(false)
    expect(marcacaoExibicaoSchema.safeParse(m).success).toBe(true)
  })
  it('id da percepcao no próprio painel da percepcao é descartado na leitura', () => {
    const m = lerMarcacaoExibicao(
      marca(perc.painel, { [perc.id]: 'painel', [nucleo.id]: 'painel' }),
    )
    const lugar = m.paineis[perc.painel]?.lugar ?? {}
    expect(Object.hasOwn(lugar, perc.id)).toBe(false)
  })
  it('revisão -1, 1.5 ou string na leitura vira o padrão', () => {
    for (const revisao of [-1, 1.5, '3']) {
      const m = lerMarcacaoExibicao({ ...marca(nucleo.painel, { [nucleo.id]: 'painel' }), revisao })
      expect(m).toEqual(MARCACAO_PADRAO)
    }
  })
  it('painel só com entradas inválidas some de paineis', () => {
    const m = lerMarcacaoExibicao(
      marca(nucleo.painel, { 'id-do-futuro': 'painel', [nucleo.id]: 'sumido' }),
    )
    expect(m.paineis).toEqual({})
  })
  it('paineis ausente ou não objeto, e bloco sem lugar, não lançam', () => {
    for (const paineis of [undefined, null, 'x', [], 7]) {
      expect(lerMarcacaoExibicao({ versao: 1, revisao: 2, paineis }).paineis).toEqual({})
    }
    const m = lerMarcacaoExibicao({
      versao: 1,
      revisao: 2,
      paineis: { [nucleo.painel]: {} },
    })
    expect(m.paineis).toEqual({})
    expect(m.revisao).toBe(2)
  })
  it('o padrão devolvido é cópia: alterá-lo não altera MARCACAO_PADRAO', () => {
    const m = lerMarcacaoExibicao(null)
    m.paineis[nucleo.painel] = { lugar: { [nucleo.id]: 'complementares' } }
    expect(MARCACAO_PADRAO.paineis).toEqual({})
    expect(lerMarcacaoExibicao(null).paineis).toEqual({})
  })
  it('descarta painel desconhecido e mantém os demais', () => {
    const m = lerMarcacaoExibicao({
      versao: 1,
      revisao: 2,
      atualizadoEm: null,
      paineis: {
        fantasma: { lugar: { a: 'painel' } },
        [nucleo.painel]: { lugar: { [nucleo.id]: 'painel' } },
      },
    })
    expect(Object.keys(m.paineis)).toEqual([nucleo.painel])
  })
  it('cartão retirado é mapeado para o novo id e, se sem destino, descartado', () => {
    const alvo = nucleo.id
    const mutavel = CARTOES_RETIRADOS as Record<string, string | null>
    mutavel['antigo-x'] = alvo
    mutavel['antigo-y'] = null
    try {
      const m = lerMarcacaoExibicao(
        marca(nucleo.painel, { 'antigo-x': 'complementares', 'antigo-y': 'painel' }),
      )
      expect(m.paineis[nucleo.painel]?.lugar).toEqual({ [alvo]: 'complementares' })
    } finally {
      delete mutavel['antigo-x']
      delete mutavel['antigo-y']
    }
  })
  it('a leitura de qualquer saída válida passa na escrita estrita', () => {
    const m = lerMarcacaoExibicao(
      marca(nucleo.painel, { [nucleo.id]: 'complementares', zz: 'painel' }),
    )
    expect(marcacaoExibicaoSchema.safeParse(m).success).toBe(true)
    expect(PAINEIS_COM_CARTOES).toContain(nucleo.painel)
  })
})
