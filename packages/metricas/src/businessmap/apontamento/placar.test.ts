import { describe, expect, it } from 'vitest'
import {
  PARAMETROS_PLACAR_V1,
  PARAMETROS_PLACAR_POR_VERSAO,
  PARAMETROS_PLACAR_V2,
  type ParametrosPlacar,
} from '../../core/criterios'
import { calcularInvestimento, NAO_CLASSIFICADO, type LinhaInvestimento } from './investimento'
import {
  calcularPlacar,
  leituraDaLinha,
  situacaoDoIndicador,
  type IndicadorEntrada,
} from './placar'

const H = 3600
const mes = (m: string, neg: number): LinhaInvestimento[] => [
  { mes: m, categoria: 'negocio', segundos: neg * H, apontamentos: 30 },
  { mes: m, categoria: 'sustentacao', segundos: (100 - neg) * H, apontamentos: 30 },
]
/** Esforço de negócio com a variação em p.p. dada contra uma base de 50%. */
const invest = (neg: number, parametros?: ParametrosPlacar) =>
  calcularInvestimento({
    linhas: [...mes('2026-10', 50), ...mes('2026-11', neg)],
    categorias: ['negocio', 'sustentacao'],
    mes: '2026-11',
    ...(parametros ? { parametros } : {}),
  })
const ind = (p: Partial<IndicadorEntrada> = {}): IndicadorEntrada => ({
  id: 'entregas',
  rotulo: 'Entregas',
  direcao: 'maior-melhor',
  unidade: 'numero',
  origem: 'businessmap',
  atual: 20,
  base: 10,
  ...p,
})

describe('L5 situação do indicador (limiares da versão)', () => {
  it('em %: abaixo de 1 p.p. é estável, a partir de 1 p.p. é melhor ou pior', () => {
    const s = (atual: number) =>
      situacaoDoIndicador({ atual, base: 80, direcao: 'maior-melhor', unidade: 'pct' })
    expect(s(80.9)).toBe('estavel')
    expect(s(79.1)).toBe('estavel')
    expect(s(81)).toBe('melhor')
    expect(s(79)).toBe('pior')
  })

  it('em número: abaixo de 5% da base (piso 0,5) é estável', () => {
    const s = (atual: number, base: number) =>
      situacaoDoIndicador({ atual, base, direcao: 'menor-melhor', unidade: 'numero' })
    expect(s(104, 100)).toBe('estavel')
    expect(s(105, 100)).toBe('pior')
    expect(s(95, 100)).toBe('melhor')
    expect(s(0.4, 0)).toBe('estavel')
    expect(s(0.5, 0)).toBe('pior')
  })

  it('contexto nunca é melhor nem pior; sem base ou sem valor é sem-base', () => {
    expect(
      situacaoDoIndicador({ atual: 50, base: 10, direcao: 'contexto', unidade: 'numero' }),
    ).toBe('contexto')
    expect(
      situacaoDoIndicador({ atual: 5, base: null, direcao: 'maior-melhor', unidade: 'pct' }),
    ).toBe('sem-base')
    expect(
      situacaoDoIndicador({ atual: null, base: 5, direcao: 'maior-melhor', unidade: 'pct' }),
    ).toBe('sem-base')
  })

  it('trocar a versão muda o resultado sem mudar o código', () => {
    const rigida: ParametrosPlacar = {
      ...PARAMETROS_PLACAR_V1,
      limiarPontosPercentuais: 0.2,
      limiarRelativo: 0.5,
    }
    const pct = { atual: 80.5, base: 80, direcao: 'maior-melhor', unidade: 'pct' } as const
    expect(situacaoDoIndicador(pct)).toBe('estavel')
    expect(situacaoDoIndicador(pct, rigida)).toBe('melhor')
    const num = { atual: 140, base: 100, direcao: 'maior-melhor', unidade: 'numero' } as const
    expect(situacaoDoIndicador(num)).toBe('melhor')
    expect(situacaoDoIndicador(num, rigida)).toBe('estavel')
  })

  it('a versão do critério aponta para os parâmetros que o código lê', () => {
    expect(Object.values(PARAMETROS_PLACAR_POR_VERSAO)).toContain(PARAMETROS_PLACAR_V1)
    expect(PARAMETROS_PLACAR_V1).toMatchObject({
      mesesBaseMax: 3,
      limiarPontosPercentuais: 1,
      limiarRelativo: 0.05,
    })
  })
})

describe('L5 Placar e coluna Leitura', () => {
  const leitura = (neg: number, i: IndicadorEntrada[]) =>
    calcularPlacar({ investimento: invest(neg), indicadores: { negocio: i } }).linhas[0]!.leitura

  it('frases por movimento do esforço e resultado, da tabela da versão', () => {
    const f = PARAMETROS_PLACAR_V1.frases.porMovimento
    expect(leitura(55, [ind()])).toBe(f.alta.melhor)
    expect(leitura(55, [ind({ atual: 5 })])).toBe(f.alta.pior)
    expect(leitura(50, [ind()])).toBe(f.estavel.melhor)
    expect(leitura(50, [ind({ atual: 5 })])).toBe(f.estavel.pior)
    expect(leitura(45, [ind()])).toBe(f.queda.melhor)
    expect(leitura(45, [ind({ atual: 5 })])).toBe(f.queda.pior)
  })

  it('sinais mistos, estável e sem base', () => {
    const f = PARAMETROS_PLACAR_V1.frases
    expect(leitura(55, [ind(), ind({ id: 'b', atual: 5 })])).toBe(f.misto)
    expect(leitura(55, [ind({ atual: 10 })])).toBe(f.estavel)
    expect(leitura(55, [ind({ direcao: 'contexto' })])).toBe(f.estavel)
    const semBase = calcularPlacar({
      investimento: calcularInvestimento({
        linhas: mes('2026-11', 60),
        categorias: ['negocio'],
        mes: '2026-11',
      }),
      indicadores: { negocio: [ind()] },
    })
    expect(semBase.linhas[0]!.leitura).toBe(f.semBase)
    expect(semBase.mesesBase).toBe(0)
  })

  it('as frases vêm da versão: outra tabela troca o texto sem mudar o código', () => {
    const outra: ParametrosPlacar = {
      ...PARAMETROS_PLACAR_V1,
      frases: { ...PARAMETROS_PLACAR_V1.frases, estavel: 'Outro texto' },
    }
    const r = calcularPlacar({
      investimento: invest(55),
      indicadores: { negocio: [ind({ atual: 10 })] },
      parametros: outra,
    })
    expect(r.linhas[0]!.leitura).toBe('Outro texto')
  })

  it('o esforço da linha usa o limiar da versão', () => {
    const largo: ParametrosPlacar = { ...PARAMETROS_PLACAR_V1, limiarEsforcoPontosPercentuais: 10 }
    const r = calcularPlacar({
      investimento: invest(55, largo),
      indicadores: { negocio: [ind()] },
      parametros: largo,
    })
    expect(r.linhas[0]!.movimento).toBe('estavel')
    expect(r.linhas[0]!.leitura).toBe(largo.frases.porMovimento.estavel.melhor)
  })

  it('indicador sem fonte sai como semDado, sem valor nem situação (P10); linha só com ele não tem Leitura', () => {
    const r = calcularPlacar({
      investimento: invest(55),
      indicadores: { negocio: [ind({ semFonte: true, atual: 99, base: 1 })] },
    })
    expect(r.linhas[0]!.indicadores[0]).toMatchObject({
      semDado: true,
      atual: null,
      base: null,
      situacao: null,
    })
    expect(r.linhas[0]!.leitura).toBeNull()
  })

  it('indicador sem fonte ao lado de um com dado: a Leitura usa só o que tem dado', () => {
    const r = calcularPlacar({
      investimento: invest(55),
      indicadores: { negocio: [ind({ id: 'x', semFonte: true }), ind()] },
    })
    expect(r.linhas[0]!.leitura).toBe(PARAMETROS_PLACAR_V1.frases.porMovimento.alta.melhor)
  })

  it('amostra pequena: sai com aviso e n e não entra na frase', () => {
    const r = calcularPlacar({
      investimento: invest(55),
      indicadores: { negocio: [ind({ n: 12 })] },
    })
    expect(r.linhas[0]!.indicadores[0]).toMatchObject({
      amostraPequena: true,
      aviso: 'Amostra pequena: 12 itens (menos de 20)',
      situacao: 'melhor',
    })
    expect(r.linhas[0]!.leitura).toBe('Amostra pequena: sem leitura automática')
    const firme = calcularPlacar({
      investimento: invest(55),
      indicadores: { negocio: [ind({ n: 20 })] },
    })
    expect(firme.linhas[0]!.indicadores[0]!.amostraPequena).toBe(false)
  })

  it('amostra pequena fora da Leitura (decisão D = b): sozinha dá a frase própria; com um firme vale o firme', () => {
    const f = PARAMETROS_PLACAR_V1.frases
    const pequeno = (p: Partial<IndicadorEntrada> = {}) => ind({ id: 'p', n: 12, ...p })
    const firme = (p: Partial<IndicadorEntrada> = {}) => ind({ id: 'f', n: 25, ...p })
    expect(leitura(55, [pequeno()])).toBe(f.amostraPequena)
    expect(leitura(55, [pequeno({ atual: 10 })])).toBe(f.amostraPequena)
    expect(leitura(55, [pequeno(), ind({ id: 'x', semFonte: true })])).toBe(f.amostraPequena)
    expect(leitura(55, [pequeno({ atual: 5 }), firme({ atual: 5 })])).toBe(f.porMovimento.alta.pior)
    expect(leitura(55, [pequeno(), firme({ atual: 10 })])).toBe(f.estavel)
    expect(leitura(55, [])).toBeNull()
  })

  it('só categorias com indicador têm linha, nunca o nao-classificado, e a origem passa adiante', () => {
    const r = calcularPlacar({
      investimento: invest(55),
      indicadores: {
        sustentacao: [ind({ id: 'inc', origem: 'acelerato', direcao: 'menor-melhor' })],
        [NAO_CLASSIFICADO]: [ind()],
      },
    })
    expect(r.linhas.map((l) => l.categoria)).toEqual(['sustentacao'])
    expect(r.linhas[0]!.indicadores[0]!.origem).toBe('acelerato')
    expect(r.mes).toBe('2026-11')
    expect(r.baseIncompleta).toBe(true)
  })

  it('leituraDaLinha sem indicador algum é nula', () => {
    expect(leituraDaLinha('alta', [])).toBeNull()
  })

  it('o resultado não carrega campo de pessoa', () => {
    const r = calcularPlacar({ investimento: invest(55), indicadores: { negocio: [ind()] } })
    expect(JSON.stringify(r)).not.toMatch(/pessoa|nome|email|usuario/i)
  })
})

describe('BK2b-lib linha sem horas (Sustentação, k917 §3.1)', () => {
  const acelerato = ind({
    id: 'incidentes-mes',
    origem: 'acelerato',
    direcao: 'menor-melhor',
    n: 40,
  })
  const placar = (parametros?: ParametrosPlacar) =>
    calcularPlacar({
      investimento: invest(55),
      indicadores: { negocio: [ind()], sustentacao: [acelerato] },
      linhasSemHoras: ['sustentacao'],
      ...(parametros ? { parametros } : {}),
    })

  it('a linha sem horas sai com pct, variacaoPp nulos, sem-base e a frase semHoras, nunca 0', () => {
    const l = placar(PARAMETROS_PLACAR_V2).linhas.find((x) => x.categoria === 'sustentacao')!
    expect(l.pct).toBeNull()
    expect(l.variacaoPp).toBeNull()
    expect(l.movimento).toBe('sem-base')
    expect(l.leitura).toBe(PARAMETROS_PLACAR_V2.frases.semHoras)
    // entrada preenchida para a categoria: a linha sem horas segue vazia (os do Acelerato vão ao bloco acelerato)
    expect(l.indicadores).toEqual([])
  })

  it('com os parâmetros da v1 a linha sem horas não recebe a frase da v2 (leitura nula)', () => {
    const l = placar().linhas.find((x) => x.categoria === 'sustentacao')!
    expect(l.leitura).toBeNull()
    expect(l.movimento).toBe('sem-base')
  })

  it('sem indicadores a linha existe, vazia, e a categoria não duplica', () => {
    const r = calcularPlacar({
      investimento: invest(55),
      indicadores: { negocio: [ind()] },
      linhasSemHoras: ['sustentacao', 'sustentacao'],
      parametros: PARAMETROS_PLACAR_V2,
    })
    const l = r.linhas.filter((x) => x.categoria === 'sustentacao')
    expect(l).toHaveLength(1)
    expect(l[0]!.indicadores).toEqual([])
  })

  it('as demais linhas não mudam (regressão sobre a v1) e a v1 fica idêntica', () => {
    const sem = calcularPlacar({ investimento: invest(55), indicadores: { negocio: [ind()] } })
    const com = placar()
    expect(com.linhas.filter((x) => x.categoria !== 'sustentacao')).toEqual(sem.linhas)
    expect(sem.linhas.map((x) => x.categoria)).toEqual(['negocio'])
    expect(PARAMETROS_PLACAR_V1.frases.semHoras).toBeUndefined()
    const { frases: f2, ...r2 } = PARAMETROS_PLACAR_V2
    const { frases: f1, ...r1 } = PARAMETROS_PLACAR_V1
    expect(r2).toEqual(r1)
    const { semHoras: _s, ...resto } = f2
    expect(resto).toEqual(f1)
  })

  it('a versão v2 está registrada por id', () => {
    expect(PARAMETROS_PLACAR_POR_VERSAO['criterio-2026-11-29-placar-limiares-v2']).toBe(
      PARAMETROS_PLACAR_V2,
    )
  })
})
