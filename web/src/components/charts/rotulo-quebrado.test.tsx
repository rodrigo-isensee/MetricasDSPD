import { describe, expect, it } from 'vitest'
import { quebrarRotulo } from './Barras'

describe('K-688: rótulo do eixo quebra em vez de cortar', () => {
  it('rótulo que cabe fica numa linha, sem reticências', () => {
    expect(quebrarRotulo('Em andamento', 29)).toEqual(['Em andamento'])
  })

  it('rótulo comprido quebra depois do ponto médio (·) e fica inteiro em duas linhas', () => {
    const t = 'Fila · Pronto (limite não definido)'
    const linhas = quebrarRotulo(t, 29)
    expect(linhas).toEqual(['Fila ·', 'Pronto (limite não definido)'])
    expect(linhas.join(' ')).toBe(t)
  })

  it('só o que passa de duas linhas vira reticências', () => {
    const linhas = quebrarRotulo(
      'Parada por repriorização de atividades · 12 bloqueios abertos',
      20,
    )
    expect(linhas).toHaveLength(2)
    expect(linhas[1]).toMatch(/…$/)
    expect(linhas[0]).not.toMatch(/…/)
  })

  it('palavra maior que a linha é cortada no limite', () => {
    expect(quebrarRotulo('Superdescomunalmente longo', 10)[0]).toBe('Superdesco')
  })
})
