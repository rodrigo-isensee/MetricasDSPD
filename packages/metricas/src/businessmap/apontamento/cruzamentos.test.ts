import { describe, expect, it } from 'vitest'
import { ESTADOS_CRUZAMENTO, IDS_CRUZAMENTO } from '@metricas-dspd/contratos'
import {
  calcularCruzamentos,
  IDS_CRUZAMENTOS,
  type EntradaCruzamentos,
  type IdCruzamento,
} from './cruzamentos'

const entrada = (p: Partial<EntradaCruzamentos> = {}): EntradaCruzamentos => ({
  horas: {},
  indicadores: {},
  ...p,
})

const estado = (r: ReturnType<typeof calcularCruzamentos>, id: IdCruzamento) =>
  r.find((x) => x.id === id)!.estado

describe('calcularCruzamentos (L5c)', () => {
  it('devolve os ids C4 a C7 do contrato, cada um uma vez, na ordem fixa', () => {
    const r = calcularCruzamentos(entrada())
    expect(r.map((x) => x.id)).toEqual(IDS_CRUZAMENTO.slice(3))
    expect([...IDS_CRUZAMENTOS]).toEqual(IDS_CRUZAMENTO.slice(3))
    expect(r.every((x) => (ESTADOS_CRUZAMENTO as readonly string[]).includes(x.estado))).toBe(true)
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
    expect(r.map((x) => x.estado)).toEqual(['sem-dado', 'sem-dado', 'sem-base', 'sem-base'])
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
})
