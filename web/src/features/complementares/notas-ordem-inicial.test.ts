import { describe, expect, it } from 'vitest'
import { NOTAS_COMPLEMENTARES } from './notas'

// E6.634: as notas dizem a mesma ordem das legendas (Ordem inicial), sem "ordem de volume".
describe('notas Como se calcula: ordem inicial', () => {
  const casos = [
    ['T12', 'Ordem inicial: da área com mais demandas para a com menos'],
    ['T14', 'Ordem inicial: do projeto com mais demandas para o com menos'],
    ['E7', 'Ordem inicial: do sistema com mais entregas para o com menos'],
  ] as const
  it.each(casos)('%s usa o texto da legenda e não diz ordem de volume', (id, frase) => {
    const nota = NOTAS_COMPLEMENTARES[id]
    const texto = nota.comoSeCalcula + ' ' + nota.comoLer
    expect(texto).toContain(frase)
    expect(texto).not.toMatch(/ordem de volume|ordem de total/i)
  })
})
