import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  MAX_CONSULTAS_SEM_AVANCO,
  buscaVigente,
  informarRenderizada,
  invalidosPendentes,
  limparBuscaPendente,
  registrarBusca,
} from './buscaPendente'

afterEach(() => {
  vi.useRealTimers()
  limparBuscaPendente()
})

describe('buscaPendente', () => {
  it('sem navegação pendente, vale a busca renderizada', () => {
    expect(buscaVigente('/operacional', '?a=1')).toBe('?a=1')
  })

  it('com navegação pendente na mesma rota, vale a pendente até a URL renderizada alcançá-la', () => {
    expect(buscaVigente('/operacional', '')).toBe('')
    registrarBusca('/operacional', '?equipe=fluig')
    registrarBusca('/operacional', '?equipe=fluig&tipo=incidente')
    // URL intermediária chegando atrasada: a pendente continua valendo
    expect(buscaVigente('/operacional', '?equipe=fluig')).toBe('?equipe=fluig&tipo=incidente')
    expect(buscaVigente('/operacional', '?equipe=fluig&tipo=incidente')).toBe(
      '?equipe=fluig&tipo=incidente',
    )
    // alcançada: some, e a próxima leitura devolve a renderizada
    expect(buscaVigente('/operacional', '?outra=1')).toBe('?outra=1')
  })

  it('troca de rota descarta a pendente', () => {
    expect(buscaVigente('/operacional', '')).toBe('')
    registrarBusca('/operacional', '?equipe=fluig')
    expect(buscaVigente('/tatico', '')).toBe('')
    expect(buscaVigente('/operacional', '')).toBe('')
  })

  it('K-565: a pendente não expira por relógio (segunda ação mais de 3 s depois, sem render da URL nova)', () => {
    vi.useFakeTimers()
    expect(buscaVigente('/operacional', '')).toBe('')
    registrarBusca('/operacional', '?equipe=fluig')
    vi.advanceTimersByTime(60_000)
    // o render da URL nova ainda não aconteceu: a segunda ação parte da pendente
    expect(buscaVigente('/operacional', '')).toBe('?equipe=fluig')
    // o render chega muito depois e alcança a pendente: some
    expect(buscaVigente('/operacional', '?equipe=fluig')).toBe('?equipe=fluig')
    expect(buscaVigente('/operacional', '?outra=1')).toBe('?outra=1')
  })

  it('K-565: Voltar depois de a pendente renderizar não a ressuscita (a próxima ação parte da URL do Voltar)', () => {
    expect(buscaVigente('/operacional', '')).toBe('')
    registrarBusca('/operacional', '?equipe=fluig')
    // B renderiza (efeito do useFiltros informa) sem nenhuma leitura; depois Voltar a A
    informarRenderizada('/operacional', '?equipe=fluig')
    informarRenderizada('/operacional', '')
    expect(buscaVigente('/operacional', '')).toBe('')
  })

  it('K-565: a contagem de leituras recomeça quando a renderizada avança para uma intermediária', () => {
    expect(buscaVigente('/operacional', '')).toBe('')
    registrarBusca('/operacional', '?a=1')
    registrarBusca('/operacional', '?a=1&b=2')
    for (let i = 0; i < MAX_CONSULTAS_SEM_AVANCO; i++)
      expect(buscaVigente('/operacional', '')).toBe('?a=1&b=2')
    informarRenderizada('/operacional', '?a=1')
    for (let i = 0; i < MAX_CONSULTAS_SEM_AVANCO; i++)
      expect(buscaVigente('/operacional', '?a=1')).toBe('?a=1&b=2')
    expect(buscaVigente('/operacional', '?a=1')).toBe('?a=1')
  })

  it('URL renderizada que o app nunca registrou (navegação normalizada) descarta a pendente', () => {
    expect(buscaVigente('/operacional', '?a=1')).toBe('?a=1')
    registrarBusca('/operacional', '?equipe=fluig')
    expect(buscaVigente('/operacional', '?equipe=outra')).toBe('?equipe=outra')
    expect(buscaVigente('/operacional', '?a=1')).toBe('?a=1')
  })

  it('segunda ação encadeada mantém as intermediárias como "ainda não terminou"', () => {
    expect(buscaVigente('/operacional', '')).toBe('')
    registrarBusca('/operacional', '?equipe=fluig')
    expect(buscaVigente('/operacional', '')).toBe('?equipe=fluig')
    registrarBusca('/operacional', '?equipe=fluig&cadencia=semanal')
    expect(buscaVigente('/operacional', '?equipe=fluig')).toBe('?equipe=fluig&cadencia=semanal')
  })

  it('rede de segurança: navegação interrompida (renderizada nunca avança) expira por contagem de leituras', () => {
    expect(buscaVigente('/operacional', '')).toBe('')
    registrarBusca('/operacional', '?equipe=fluig')
    for (let i = 0; i < MAX_CONSULTAS_SEM_AVANCO; i++)
      expect(buscaVigente('/operacional', '')).toBe('?equipe=fluig')
    expect(buscaVigente('/operacional', '')).toBe('')
  })

  it('K-565: Voltar (POP) antes de a pendente renderizar a descarta; a próxima leitura parte da URL do Voltar', () => {
    expect(buscaVigente('/operacional', '')).toBe('')
    registrarBusca('/operacional', '?equipe=fluig')
    // a renderizada (a de partida, que está em `anteriores`) chega por POP: sem POP a pendente seguiria viva
    informarRenderizada('/operacional', '', true)
    expect(buscaVigente('/operacional', '')).toBe('')
  })

  it('o limite de leituras sem avanço é fixo e pequeno (A4 do QA)', () => {
    expect(MAX_CONSULTAS_SEM_AVANCO).toBe(20)
  })

  it('os avisos da navegação pendente valem só na mesma rota e até a URL renderizada alcançá-la', () => {
    expect(invalidosPendentes('/operacional')).toEqual([])
    registrarBusca('/operacional', '?equipe=x', ['equipe "x"'])
    expect(invalidosPendentes('/operacional')).toEqual(['equipe "x"'])
    expect(invalidosPendentes('/tatico')).toEqual([])
    registrarBusca('/operacional', '?a=1')
    expect(invalidosPendentes('/operacional')).toEqual([])
    registrarBusca('/operacional', '?equipe=x', ['equipe "x"'])
    expect(buscaVigente('/operacional', '?equipe=x')).toBe('?equipe=x')
    expect(invalidosPendentes('/operacional')).toEqual([])
  })
})
