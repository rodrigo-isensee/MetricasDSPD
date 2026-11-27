import { describe, expect, it } from 'vitest'
import {
  CATEGORIAS_TIPO_CARD,
  TIPOS_CARD,
  TIPOS_FILTRO,
  TIPO_DA_CATEGORIA,
  rotuloDoTipo,
} from './comum'
import { TIPO_ID, TIPO_POR_ID, idDoTipo, tipoFiltroSchema } from './filtros'

// ADR 0024 (H-17) e pedido 113 (E13.20): tabela fechada categoria -> rótulo de `dim_card.tipo`; a categoria `produto` usa o nome real do tipo.
describe('tipo do card (ADR 0024 e pedido 113)', () => {
  it('Habilitador é o último tipo fixo (Trabalho de produto deixou de existir), com o id habilitador', () => {
    expect(TIPOS_CARD.at(-1)).toBe('Habilitador')
    expect(TIPOS_FILTRO.at(-1)).toBe('Habilitador')
    expect(TIPO_ID.Habilitador).toBe('habilitador')
  })

  it('E13.20: nenhum rótulo, id ou filtro fixo se chama Trabalho de produto', () => {
    expect([...TIPOS_CARD, ...TIPOS_FILTRO] as string[]).not.toContain('Trabalho de produto')
    expect(Object.keys(TIPO_ID)).not.toContain('Trabalho de produto')
    expect(TIPO_POR_ID.has('trabalho-produto')).toBe(false)
    expect(Object.values(TIPO_DA_CATEGORIA)).not.toContain('Trabalho de produto')
  })

  it('os sete códigos têm rótulo: seis fixos e `produto` pelo nome real do tipo', () => {
    expect([...CATEGORIAS_TIPO_CARD]).toEqual([
      'bug_interno',
      'defeito_producao',
      'requisicao',
      'divida_tecnica',
      'melhoria',
      'habilitador',
      'produto',
    ])
    expect(Object.keys(TIPO_DA_CATEGORIA)).toEqual(
      CATEGORIAS_TIPO_CARD.filter((c) => c !== 'produto'),
    )
    expect(TIPO_DA_CATEGORIA).toEqual({
      bug_interno: 'Bug interno',
      defeito_producao: 'Defeito em produção',
      requisicao: 'Requisição',
      divida_tecnica: 'Dívida técnica',
      melhoria: 'Melhoria',
      habilitador: 'Habilitador',
    })
    for (const rotulo of Object.values(TIPO_DA_CATEGORIA)) expect(TIPOS_CARD).toContain(rotulo)
  })

  it('rotuloDoTipo: a categoria especial junta (Kaizen vira Melhoria); produto mantém o nome real', () => {
    expect(rotuloDoTipo('melhoria', 'Kaizen')).toBe('Melhoria')
    expect(rotuloDoTipo('bug_interno', 'Bug de Equipe')).toBe('Bug interno')
    expect(rotuloDoTipo('produto', 'Item de trabalho')).toBe('Item de trabalho')
    expect(rotuloDoTipo('produto', 'Acompanhamento Atividades')).toBe('Acompanhamento Atividades')
  })

  it('o filtro aceita o nome real (ou o id dele), nunca vazio', () => {
    expect(tipoFiltroSchema.safeParse('História').success).toBe(true)
    expect(tipoFiltroSchema.safeParse('item-de-trabalho').success).toBe(true)
    expect(tipoFiltroSchema.safeParse('').success).toBe(false)
  })
})

describe('idDoTipo (pedido 113, decisão 31a)', () => {
  it('tipo fixo vira o id de TIPO_ID; tipo com nome real cai no próprio rótulo', () => {
    expect(idDoTipo('Habilitador')).toBe('habilitador')
    expect(idDoTipo('Item de trabalho')).toBe('Item de trabalho')
  })
})
