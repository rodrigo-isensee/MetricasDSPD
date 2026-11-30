import { describe, expect, it } from 'vitest'
import { ESTADOS_CRUZAMENTO, IDS_CRUZAMENTO } from '@metricas-dspd/contratos'
import {
  calcularCruzamentos,
  IDS_CRUZAMENTOS,
  type EntradaCruzamentos,
  type IdCruzamento,
} from './cruzamentos'

const inc = (atual: number, base: number, n?: number) => ({
  id: 'incidentes-mes',
  atual,
  base,
  ...(n === undefined ? {} : { n }),
})

const entrada = (p: Partial<EntradaCruzamentos> = {}): EntradaCruzamentos => ({
  horas: {},
  indicadores: {},
  ...p,
})

const estado = (r: ReturnType<typeof calcularCruzamentos>, id: IdCruzamento) =>
  r.find((x) => x.id === id)!.estado

describe('calcularCruzamentos (L5c e BK3)', () => {
  it('devolve os sete ids do contrato, cada um uma vez, na ordem fixa', () => {
    const r = calcularCruzamentos(entrada())
    expect(r.map((x) => x.id)).toEqual([...IDS_CRUZAMENTO])
    expect([...IDS_CRUZAMENTOS]).toEqual([...IDS_CRUZAMENTO])
    expect(r.every((x) => (ESTADOS_CRUZAMENTO as readonly string[]).includes(x.estado))).toBe(true)
  })

  it('C3: Saúde tecnológica a +0,5 p.p. e incidentes a -5% dão presente, citando o Acelerato', () => {
    const r = calcularCruzamentos(
      entrada({
        horas: { 'saude-tecnologica': 0.5 },
        indicadores: { 'saude-incidentes-queda': inc(95, 100) },
      }),
    )
    const c3 = r.find((x) => x.id === 'saude-incidentes-queda')!
    expect(c3.estado).toBe('presente')
    expect(c3.categoria).toBe('saude-tecnologica')
    expect(c3.indicador).toEqual({ bloco: 'acelerato', id: 'incidentes-mes' })
  })

  it('C3: abaixo dos limiares é não observado (0,4 p.p. nas horas; -4% no indicador)', () => {
    const horas = (v: number) => ({ 'saude-tecnologica': v })
    expect(
      estado(
        calcularCruzamentos(
          entrada({ horas: horas(0.4), indicadores: { 'saude-incidentes-queda': inc(90, 100) } }),
        ),
        'saude-incidentes-queda',
      ),
    ).toBe('nao-observado')
    expect(
      estado(
        calcularCruzamentos(
          entrada({ horas: horas(1), indicadores: { 'saude-incidentes-queda': inc(96, 100) } }),
        ),
        'saude-incidentes-queda',
      ),
    ).toBe('nao-observado')
  })

  it('C3 com amostra pequena do indicador dá amostra-pequena, nunca presente (G7)', () => {
    const r = calcularCruzamentos(
      entrada({
        horas: { 'saude-tecnologica': 2 },
        indicadores: { 'saude-incidentes-queda': inc(50, 100, 12) },
      }),
    )
    expect(estado(r, 'saude-incidentes-queda')).toBe('amostra-pequena')
    // com 20 itens a amostra é publicável
    const ok = calcularCruzamentos(
      entrada({
        horas: { 'saude-tecnologica': 2 },
        indicadores: { 'saude-incidentes-queda': inc(50, 100, 20) },
      }),
    )
    expect(estado(ok, 'saude-incidentes-queda')).toBe('presente')
  })

  it('sem base nas horas, ou sem base no indicador, dá sem-base', () => {
    expect(
      estado(
        calcularCruzamentos(
          entrada({
            horas: { 'saude-tecnologica': null },
            indicadores: { 'saude-incidentes-queda': inc(50, 100) },
          }),
        ),
        'saude-incidentes-queda',
      ),
    ).toBe('sem-base')
    expect(
      estado(
        calcularCruzamentos(
          entrada({
            horas: { 'saude-tecnologica': 2 },
            indicadores: {
              'saude-incidentes-queda': { id: 'incidentes-mes', atual: 50, base: null },
            },
          }),
        ),
        'saude-incidentes-queda',
      ),
    ).toBe('sem-base')
    expect(
      estado(calcularCruzamentos(entrada({ horas: { consultoria: null } })), 'consultoria-alta'),
    ).toBe('sem-base')
  })

  it('C1 e C2: com sustentacao entre as linhas sem horas dão sem-dado e continuam citando o indicador', () => {
    const r = calcularCruzamentos(
      entrada({
        horas: { sustentacao: 3 },
        indicadores: {
          'sustentacao-incidentes-alta': { id: 'incidentes-contexto', atual: 120, base: 100 },
          'sustentacao-incidentes-estaveis': { id: 'incidentes-contexto', atual: 100, base: 100 },
        },
        linhasSemHoras: ['sustentacao'],
      }),
    )
    for (const id of ['sustentacao-incidentes-alta', 'sustentacao-incidentes-estaveis'] as const) {
      const c = r.find((x) => x.id === id)!
      expect(c.estado).toBe('sem-dado')
      expect(c.indicador).toEqual({ bloco: 'acelerato', id: 'incidentes-contexto' })
    }
  })

  it('C1 e C2 com horas de fonte seguem o teste do HTML (alta e +5% / estável)', () => {
    const horas = { sustentacao: 1 }
    const alta = calcularCruzamentos(
      entrada({ horas, indicadores: { 'sustentacao-incidentes-alta': inc(105, 100) } }),
    )
    expect(estado(alta, 'sustentacao-incidentes-alta')).toBe('presente')
    const estavel = calcularCruzamentos(
      entrada({ horas, indicadores: { 'sustentacao-incidentes-estaveis': inc(103, 100) } }),
    )
    expect(estado(estavel, 'sustentacao-incidentes-estaveis')).toBe('presente')
    const naoEstavel = calcularCruzamentos(
      entrada({ horas, indicadores: { 'sustentacao-incidentes-estaveis': inc(105, 100) } }),
    )
    expect(estado(naoEstavel, 'sustentacao-incidentes-estaveis')).toBe('nao-observado')
  })

  it('C4: indicador sem dado dá sem-dado; sem entrada também; nunca presente', () => {
    const horas = { capacitacao: 2 }
    const semFonte = calcularCruzamentos(
      entrada({
        horas,
        indicadores: {
          'capacitacao-sem-evolucao': {
            id: 'avaliacoes-com-evolucao',
            semDado: true,
            atual: null,
            base: null,
          },
        },
      }),
    )
    expect(estado(semFonte, 'capacitacao-sem-evolucao')).toBe('sem-dado')
    expect(estado(calcularCruzamentos(entrada({ horas })), 'capacitacao-sem-evolucao')).toBe(
      'sem-dado',
    )
  })

  it('C4 e C5: horas altas e indicador que não melhorou dão presente; melhorou dá não observado', () => {
    const horas = { capacitacao: 1, administrativo: 1 }
    const r = calcularCruzamentos(
      entrada({
        horas,
        indicadores: {
          'capacitacao-sem-evolucao': { id: 'avaliacoes-com-evolucao', atual: 40, base: 40 },
          'administrativo-sem-melhora': { id: 'prazos-cumpridos', atual: 90, base: 80 },
        },
      }),
    )
    expect(estado(r, 'capacitacao-sem-evolucao')).toBe('presente')
    expect(estado(r, 'administrativo-sem-melhora')).toBe('nao-observado')
    expect(r.find((x) => x.id === 'capacitacao-sem-evolucao')!.indicador).toEqual({
      bloco: 'businessmap',
      id: 'avaliacoes-com-evolucao',
    })
  })

  it('C5 com indicador de menor-melhor (custo): subir é não melhorar', () => {
    const r = calcularCruzamentos(
      entrada({
        horas: { administrativo: 1 },
        indicadores: {
          'administrativo-sem-melhora': {
            id: 'custo-administrativo',
            atual: 110,
            base: 100,
            direcao: 'menor-melhor',
          },
        },
      }),
    )
    expect(estado(r, 'administrativo-sem-melhora')).toBe('presente')
  })

  it('C4 e C5 com amostra pequena dão amostra-pequena (G7)', () => {
    const r = calcularCruzamentos(
      entrada({
        horas: { capacitacao: 3 },
        indicadores: {
          'capacitacao-sem-evolucao': { id: 'avaliacoes-com-evolucao', atual: 30, base: 40, n: 5 },
        },
      }),
    )
    expect(estado(r, 'capacitacao-sem-evolucao')).toBe('amostra-pequena')
  })

  it('C6 e C7 testam só as horas, sem indicador, mesmo que alguém passe um', () => {
    const r = calcularCruzamentos(
      entrada({
        horas: { consultoria: 0.5, discovery: 0.4 },
        indicadores: {
          'consultoria-alta': { id: 'x', semDado: true, atual: null, base: null, n: 3 },
        },
      }),
    )
    expect(estado(r, 'consultoria-alta')).toBe('presente')
    expect(estado(r, 'discovery-alta')).toBe('nao-observado')
    expect(r.find((x) => x.id === 'consultoria-alta')!.indicador).toBeNull()
    expect(r.find((x) => x.id === 'discovery-alta')!.indicador).toBeNull()
  })

  it('sem base alguma, os cruzamentos de indicador sem entrada são sem-dado e os de horas são sem-base', () => {
    const r = calcularCruzamentos(entrada())
    expect(r.map((x) => x.estado)).toEqual([
      'sem-dado',
      'sem-dado',
      'sem-dado',
      'sem-dado',
      'sem-dado',
      'sem-base',
      'sem-base',
    ])
  })

  it('os limiares vêm da versão: parâmetros próprios mudam o resultado sem mudar o código', () => {
    const r = calcularCruzamentos(
      entrada({
        horas: { consultoria: 0.8 },
        parametros: {
          mesesBaseMax: 3,
          limiarPontosPercentuais: 1,
          limiarRelativo: 0.05,
          limiarMinimoAbsoluto: 0.5,
          limiarEsforcoPontosPercentuais: 1,
          frases: {} as never,
        },
      }),
    )
    expect(estado(r, 'consultoria-alta')).toBe('nao-observado')
  })

  describe('bordas das guardas do indicador (E1.250)', () => {
    const ind = (atual: number | null, base: number | null) => ({
      id: 'incidentes-mes',
      atual,
      base,
    })

    it('base 0 não dá sem-base: a regra do Placar usa o mínimo de 0,5 (CRZ-1)', () => {
      const alta = (id: IdCruzamento, categoria: string, i: ReturnType<typeof ind>) =>
        estado(
          calcularCruzamentos(entrada({ horas: { [categoria]: 2 }, indicadores: { [id]: i } })),
          id,
        )
      expect(alta('sustentacao-incidentes-alta', 'sustentacao', ind(10, 0))).toBe('presente')
      expect(alta('sustentacao-incidentes-alta', 'sustentacao', ind(0.4, 0))).toBe('nao-observado')
      expect(alta('sustentacao-incidentes-estaveis', 'sustentacao', ind(0.4, 0))).toBe('presente')
      expect(alta('sustentacao-incidentes-estaveis', 'sustentacao', ind(0, 0))).toBe('presente')
      expect(alta('saude-incidentes-queda', 'saude-tecnologica', ind(0, 0))).toBe('nao-observado')
    })

    it('CRZ-1: 10,4 contra 10 em número é estável (0,4 < 0,5) e não sobe; 4% não passa de 5%', () => {
      const r = (atual: number, id: IdCruzamento) =>
        estado(
          calcularCruzamentos(
            entrada({ horas: { sustentacao: 2 }, indicadores: { [id]: ind(atual, 10) } }),
          ),
          id,
        )
      expect(r(10.4, 'sustentacao-incidentes-alta')).toBe('nao-observado')
      expect(r(10.4, 'sustentacao-incidentes-estaveis')).toBe('presente')
      expect(r(10.5, 'sustentacao-incidentes-alta')).toBe('presente')
    })

    it('CRZ-1: C4 em pct com +0,5 p.p. é estável e conta como sem melhora; +1,5 p.p. melhora', () => {
      const c4 = (atual: number) =>
        estado(
          calcularCruzamentos(
            entrada({
              horas: { capacitacao: 5 },
              indicadores: {
                'capacitacao-sem-evolucao': { id: 'x', atual, base: 50, unidade: 'pct' },
              },
            }),
          ),
          'capacitacao-sem-evolucao',
        )
      expect(c4(50.5)).toBe('presente')
      expect(c4(51.5)).toBe('nao-observado')
      expect(c4(40)).toBe('presente')
    })

    it('CRZ-1: amostra pequena segue amostra-pequena (G7)', () => {
      const r = calcularCruzamentos(
        entrada({
          horas: { sustentacao: 2 },
          indicadores: { 'sustentacao-incidentes-alta': { ...ind(0.4, 0), n: 5 } },
        }),
      )
      expect(estado(r, 'sustentacao-incidentes-alta')).toBe('amostra-pequena')
    })

    it('base 0 não vale como sem-base nos testes de alta sem melhora (C4, C5): comparam valores, não variação', () => {
      const r = calcularCruzamentos(
        entrada({
          horas: { capacitacao: 2, administrativo: 2 },
          indicadores: {
            'capacitacao-sem-evolucao': ind(0, 0),
            'administrativo-sem-melhora': ind(0, 0),
          },
        }),
      )
      expect(estado(r, 'capacitacao-sem-evolucao')).toBe('presente')
      expect(estado(r, 'administrativo-sem-melhora')).toBe('presente')
    })

    it('atual nulo, isolado (base presente), dá sem-base em todos os testes de indicador', () => {
      const casos = [
        ['sustentacao-incidentes-alta', 'sustentacao'],
        ['sustentacao-incidentes-estaveis', 'sustentacao'],
        ['saude-incidentes-queda', 'saude-tecnologica'],
        ['capacitacao-sem-evolucao', 'capacitacao'],
        ['administrativo-sem-melhora', 'administrativo'],
      ] as const
      for (const [id, categoria] of casos) {
        const r = calcularCruzamentos(
          entrada({ horas: { [categoria]: 2 }, indicadores: { [id]: ind(null, 100) } }),
        )
        expect(estado(r, id)).toBe('sem-base')
      }
    })

    it('base nula, isolada (atual presente), dá sem-base também em C4 e C5', () => {
      const r = calcularCruzamentos(
        entrada({
          horas: { capacitacao: 2, administrativo: 2 },
          indicadores: {
            'capacitacao-sem-evolucao': ind(5, null),
            'administrativo-sem-melhora': ind(5, null),
          },
        }),
      )
      expect(estado(r, 'capacitacao-sem-evolucao')).toBe('sem-base')
      expect(estado(r, 'administrativo-sem-melhora')).toBe('sem-base')
    })

    it('atual ou base não finitos (NaN, Infinity) dão sem-base', () => {
      for (const [atual, base] of [
        [Number.NaN, 100],
        [100, Number.NaN],
        [Number.POSITIVE_INFINITY, 100],
        [100, Number.POSITIVE_INFINITY],
      ] as const) {
        const r = calcularCruzamentos(
          entrada({
            horas: { sustentacao: 2, capacitacao: 2 },
            indicadores: {
              'sustentacao-incidentes-alta': ind(atual, base),
              'capacitacao-sem-evolucao': ind(atual, base),
            },
          }),
        )
        expect(estado(r, 'sustentacao-incidentes-alta')).toBe('sem-base')
        expect(estado(r, 'capacitacao-sem-evolucao')).toBe('sem-base')
      }
    })
  })
})
