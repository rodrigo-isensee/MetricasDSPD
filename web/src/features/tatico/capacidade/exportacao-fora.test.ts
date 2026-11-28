import { CATALOGO_CARTOES, METRICA_IDS } from '@metricas-dspd/contratos'
import { describe, expect, it } from 'vitest'
import { CATALOGO } from '@/content/catalogo-metricas'
import { itensDoNivel, NIVEIS } from '@/features/exportar/selecao'
import { TABELA_HASH } from '@/features/navegacao/visao'

/**
 * 119 F1: a aba Capacidade fica fora da exportação do painel e do hash. Hoje a exclusão é ausência; aqui vira
 * teste: quem a registrar no catálogo, nos níveis de exportação ou importá-la na exportação ou no painel quebra a suíte.
 */
const exportar = import.meta.glob<string>('../../exportar/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const painel = import.meta.glob<string>('../../painel/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const IMPORTA_A_ABA = /(?:from|import\s*\()\s*['"][^'"]*tatico\/capacidade[^'"]*['"]/

const importadores = (arquivos: Record<string, string>) =>
  Object.entries(arquivos)
    .filter(([caminho, texto]) => !caminho.includes('.test.') && IMPORTA_A_ABA.test(texto))
    .map(([caminho]) => caminho)

describe('a aba Capacidade fica fora da exportação do painel e do hash (119 F1)', () => {
  it('a varredura enxerga os arquivos da exportação e do painel', () => {
    expect(Object.keys(exportar).length).toBeGreaterThan(5)
    expect(Object.keys(painel).length).toBeGreaterThan(1)
  })

  it('o detector reconhece as formas de importar a aba', () => {
    for (const linha of [
      "import { x } from '@/features/tatico/capacidade/CapacidadePage'",
      "const p = await import('@/features/tatico/capacidade/textos')",
      "export { x } from '../tatico/capacidade/textos'",
    ])
      expect(IMPORTA_A_ABA.test(linha), linha).toBe(true)
    expect(IMPORTA_A_ABA.test("import { x } from '@/features/tatico/TaticoPage'")).toBe(false)
  })

  it('features/exportar e features/painel nunca importam a aba', () => {
    expect(importadores(exportar)).toEqual([])
    expect(importadores(painel)).toEqual([])
  })

  it('a lista da exportação do Tático e os níveis não trazem a Capacidade', () => {
    const itens = itensDoNivel('tatico', [])
    expect(itens.length).toBeGreaterThan(0)
    expect(itens.filter((i) => /^cap/i.test(i.codigo) || /capacidade/i.test(i.chave))).toEqual([])
    expect(NIVEIS.filter((n) => /capacidade/i.test(`${n.id} ${n.rotulo} ${n.rota}`))).toEqual([])
  })

  it('nenhum código CAP entra no catálogo de cartões, no de métricas nem na tabela do hash', () => {
    const codigos = [
      ...CATALOGO_CARTOES.flatMap((c) => [c.id, c.codigo]),
      ...METRICA_IDS,
      ...CATALOGO.flatMap((e) => [e.id, e.codigo]),
      ...TABELA_HASH.keys(),
    ]
    expect(codigos.filter((c) => /^cap(acidade)?($|-)/i.test(c))).toEqual([])
  })
})
