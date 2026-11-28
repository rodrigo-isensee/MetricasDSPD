import { describe, expect, it } from 'vitest'
import { CARTOES_RETIRADOS, CATALOGO_CARTOES, PAINEIS_COM_CARTOES } from './cartoes'
import {
  MARCACAO_PADRAO,
  corpoMarcacaoExibicaoSchema,
  habilitadaEfetiva,
  lerMarcacaoExibicao,
  lugarEfetivo,
  marcacaoExibicaoSchema,
} from './exibicao'

const nucleo = CATALOGO_CARTOES.find((c) => c.grupo === 'nucleo')!
const compl = CATALOGO_CARTOES.find((c) => c.grupo === 'complementar')!
const perc = CATALOGO_CARTOES.find((c) => c.grupo === 'percepcao')!
const outroPainel = CATALOGO_CARTOES.find((c) => c.painel !== nucleo.painel)!

const marca = (painel: string, lugar: Record<string, string>) => ({
  versao: 2,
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
      versao: 2,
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
  it('recusa revisão negativa ou fracionária e versão diferente de 2', () => {
    const base = marca(nucleo.painel, {})
    expect(marcacaoExibicaoSchema.safeParse({ ...base, revisao: -1 }).success).toBe(false)
    expect(marcacaoExibicaoSchema.safeParse({ ...base, revisao: 1.5 }).success).toBe(false)
    expect(marcacaoExibicaoSchema.safeParse({ ...base, versao: 1 }).success).toBe(false)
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
  it('estrutura inválida ou versão fora de 1 e 2 vira o padrão', () => {
    for (const v of [null, undefined, 'x', [], 7, { versao: 3, revisao: 1, paineis: {} }]) {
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
      expect(lerMarcacaoExibicao({ versao: 2, revisao: 2, paineis }).paineis).toEqual({})
    }
    const m = lerMarcacaoExibicao({
      versao: 2,
      revisao: 2,
      paineis: { [nucleo.painel]: {} },
    })
    expect(m.paineis).toEqual({})
    expect(m.revisao).toBe(2)
  })
  it('o padrão devolvido é cópia: alterá-lo não altera MARCACAO_PADRAO', () => {
    const m = lerMarcacaoExibicao(null)
    m.paineis[nucleo.painel] = { lugar: { [nucleo.id]: 'complementares' }, desabilitar: [] }
    expect(MARCACAO_PADRAO.paineis).toEqual({})
    expect(lerMarcacaoExibicao(null).paineis).toEqual({})
  })
  it('descarta painel desconhecido e mantém os demais', () => {
    const m = lerMarcacaoExibicao({
      versao: 2,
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

const desab = (painel: string, desabilitar: unknown, lugar: Record<string, string> = {}) => ({
  versao: 2,
  revisao: 4,
  paineis: { [painel]: { lugar, desabilitar } },
  atualizadoEm: '2026-11-28T12:00:00.000Z',
})

describe('habilitadaEfetiva', () => {
  it('marcação vazia = todas habilitadas, sem o argumento também', () => {
    for (const c of CATALOGO_CARTOES) {
      expect(habilitadaEfetiva(c.painel, c.id, MARCACAO_PADRAO)).toBe(true)
    }
    expect(habilitadaEfetiva(nucleo.painel, nucleo.id)).toBe(true)
  })
  it('desabilitada vale só no painel e no id marcados; núcleo pode ser desabilitado (P3)', () => {
    const m = lerMarcacaoExibicao(desab(nucleo.painel, [nucleo.id]))
    expect(habilitadaEfetiva(nucleo.painel, nucleo.id, m)).toBe(false)
    expect(habilitadaEfetiva(outroPainel.painel, outroPainel.id, m)).toBe(true)
    const outroDoPainel = CATALOGO_CARTOES.find(
      (c) => c.painel === nucleo.painel && c.id !== nucleo.id,
    )
    if (outroDoPainel) expect(habilitadaEfetiva(nucleo.painel, outroDoPainel.id, m)).toBe(true)
  })
  it('o lugar guardado de uma desabilitada fica preservado e volta ao reabilitar', () => {
    const m = lerMarcacaoExibicao(
      desab(nucleo.painel, [nucleo.id], { [nucleo.id]: 'complementares' }),
    )
    expect(habilitadaEfetiva(nucleo.painel, nucleo.id, m)).toBe(false)
    expect(lugarEfetivo(nucleo.painel, nucleo.id, m)).toBe('complementares')
    expect(m.paineis[nucleo.painel]?.lugar).toEqual({ [nucleo.id]: 'complementares' })
  })
})

describe('desabilitar na escrita estrita', () => {
  it('ausente ou vazio = todas habilitadas, e entra como lista vazia', () => {
    const sem = marcacaoExibicaoSchema.parse(marca(nucleo.painel, { [nucleo.id]: 'painel' }))
    expect(sem.paineis[nucleo.painel]?.desabilitar).toEqual([])
    expect(marcacaoExibicaoSchema.safeParse(desab(nucleo.painel, [])).success).toBe(true)
  })
  it('só desabilitar, sem lugar, é válido no corpo', () => {
    const r = corpoMarcacaoExibicaoSchema.safeParse({
      revisao: 1,
      paineis: { [nucleo.painel]: { desabilitar: [nucleo.id] } },
    })
    expect(r.success).toBe(true)
    expect(r.data?.paineis[nucleo.painel]).toEqual({ lugar: {}, desabilitar: [nucleo.id] })
  })
  it('aceita id do painel, inclusive de núcleo e de complementar', () => {
    expect(marcacaoExibicaoSchema.safeParse(desab(nucleo.painel, [nucleo.id])).success).toBe(true)
    expect(marcacaoExibicaoSchema.safeParse(desab(compl.painel, [compl.id])).success).toBe(true)
  })
  it('recusa id de outro painel', () => {
    expect(marcacaoExibicaoSchema.safeParse(desab(nucleo.painel, [outroPainel.id])).success).toBe(
      false,
    )
    expect(
      corpoMarcacaoExibicaoSchema.safeParse({
        revisao: 0,
        paineis: { [nucleo.painel]: { desabilitar: [outroPainel.id] } },
      }).success,
    ).toBe(false)
  })
  it('recusa id da percepcao, id desconhecido e id repetido', () => {
    expect(marcacaoExibicaoSchema.safeParse(desab(perc.painel, [perc.id])).success).toBe(false)
    expect(marcacaoExibicaoSchema.safeParse(desab(nucleo.painel, ['id-do-futuro'])).success).toBe(
      false,
    )
    expect(
      marcacaoExibicaoSchema.safeParse(desab(nucleo.painel, [nucleo.id, nucleo.id])).success,
    ).toBe(false)
  })
  it('recusa desabilitar que não é lista de texto e chave extra no bloco', () => {
    expect(marcacaoExibicaoSchema.safeParse(desab(nucleo.painel, nucleo.id)).success).toBe(false)
    expect(marcacaoExibicaoSchema.safeParse(desab(nucleo.painel, [1])).success).toBe(false)
    expect(
      marcacaoExibicaoSchema.safeParse({
        ...desab(nucleo.painel, []),
        paineis: { [nucleo.painel]: { lugar: {}, desabilitar: [], x: 1 } },
      }).success,
    ).toBe(false)
  })
})

describe('desabilitar na leitura tolerante', () => {
  it('a versão 1, sem desabilitar, é lida como a 2 com tudo habilitado', () => {
    const m = lerMarcacaoExibicao({
      versao: 1,
      revisao: 5,
      atualizadoEm: null,
      paineis: { [nucleo.painel]: { lugar: { [nucleo.id]: 'complementares' } } },
    })
    expect(m.versao).toBe(2)
    expect(m.paineis[nucleo.painel]).toEqual({
      lugar: { [nucleo.id]: 'complementares' },
      desabilitar: [],
    })
    expect(habilitadaEfetiva(nucleo.painel, nucleo.id, m)).toBe(true)
    expect(marcacaoExibicaoSchema.safeParse(m).success).toBe(true)
  })
  it('id desconhecido, da percepcao, repetido ou não texto descarta só a entrada', () => {
    const m = lerMarcacaoExibicao(
      desab(nucleo.painel, [nucleo.id, 'id-do-futuro', perc.id, nucleo.id, 7, null]),
    )
    expect(m.paineis[nucleo.painel]?.desabilitar).toEqual([nucleo.id])
    expect(marcacaoExibicaoSchema.safeParse(m).success).toBe(true)
  })
  it('desabilitar que não é lista é ignorado; painel só com entradas inválidas some', () => {
    expect(lerMarcacaoExibicao(desab(nucleo.painel, 'x')).paineis).toEqual({})
    expect(lerMarcacaoExibicao(desab(nucleo.painel, ['id-do-futuro'])).paineis).toEqual({})
  })
  it.each([
    ['número', 7],
    ['objeto', {}],
    ['verdadeiro', true],
    ['nulo', null],
  ])('desabilitar igual a %s é ignorado sem exceção', (_nome, valor) => {
    let m: ReturnType<typeof lerMarcacaoExibicao> | undefined
    expect(() => {
      m = lerMarcacaoExibicao(desab(nucleo.painel, valor))
    }).not.toThrow()
    expect(m?.paineis).toEqual({})
  })
  it('só desabilitar, sem bloco de lugar, é lido', () => {
    const m = lerMarcacaoExibicao({
      versao: 2,
      revisao: 1,
      atualizadoEm: null,
      paineis: { [nucleo.painel]: { desabilitar: [nucleo.id] } },
    })
    expect(m.paineis[nucleo.painel]).toEqual({ lugar: {}, desabilitar: [nucleo.id] })
  })
  it('cartão retirado em desabilitar é mapeado e, se sem destino, descartado', () => {
    const mutavel = CARTOES_RETIRADOS as Record<string, string | null>
    mutavel['antigo-x'] = nucleo.id
    mutavel['antigo-y'] = null
    try {
      const m = lerMarcacaoExibicao(desab(nucleo.painel, ['antigo-x', 'antigo-y']))
      expect(m.paineis[nucleo.painel]?.desabilitar).toEqual([nucleo.id])
    } finally {
      delete mutavel['antigo-x']
      delete mutavel['antigo-y']
    }
  })
  it('ler uma marcação com desabilitar não altera MARCACAO_PADRAO', () => {
    lerMarcacaoExibicao(desab(nucleo.painel, [nucleo.id]))
    expect(MARCACAO_PADRAO.paineis).toEqual({})
  })
})
