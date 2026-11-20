import { describe, expect, it } from 'vitest'
import {
  aplicarBloco,
  extrairBloco,
  MARCA_FIM,
  MARCA_INICIO,
  paginaNova,
  temConflito,
  type Modelo,
} from './blocos.ts'

const modelo: Modelo = { titulo: 'Página', proposito: 'explicar.', publico: 'time.' }

describe('blocos gerados', () => {
  it('cria a página com cabeçalho padrão e o bloco entre marcas', () => {
    const p = paginaNova(modelo, 'conteúdo', '2026-10-11')
    expect(p).toContain('# Página')
    expect(p).toContain('Propósito: explicar. Público: time. Revisão: 2026-10-11.')
    expect(extrairBloco(p)).toBe('conteúdo')
  })

  it('extrairBloco devolve undefined sem as duas marcas ou fora de ordem', () => {
    expect(extrairBloco('nada')).toBeUndefined()
    expect(extrairBloco(`${MARCA_INICIO}\nx`)).toBeUndefined()
    expect(extrairBloco(`${MARCA_FIM}\n${MARCA_INICIO}`)).toBeUndefined()
  })

  it('aplicarBloco cria, mantém quando igual, e troca só o bloco (preserva o texto à mão e atualiza a revisão)', () => {
    expect(aplicarBloco(undefined, modelo, 'a', '2026-10-11')).toBe(
      paginaNova(modelo, 'a', '2026-10-11'),
    )
    const base = `${paginaNova(modelo, 'a', '2026-10-11')}\nTexto à mão depois.\n`
    expect(aplicarBloco(base, modelo, 'a', '2026-12-01')).toBe(base)
    const novo = aplicarBloco(base, modelo, 'b', '2026-12-01')
    expect(extrairBloco(novo)).toBe('b')
    expect(novo).toContain('Revisão: 2026-12-01.')
    expect(novo).toContain('Texto à mão depois.')
  })

  it('recusa sobrescrever página sem marcas', () => {
    expect(() => aplicarBloco('# escrito à mão', modelo, 'a', '2026-10-11')).toThrow(
      'sem as marcas',
    )
  })

  it('página com marcador de conflito fora do bloco (só na Revisão) é reescrita limpa, mesmo com bloco igual', () => {
    const limpa = paginaNova(modelo, 'a', '2026-10-11')
    const conflito = limpa.replace(
      'Propósito: explicar. Público: time. Revisão: 2026-10-11.',
      '<<<<<<< HEAD\nPropósito: explicar. Público: time. Revisão: 2026-10-11.\n=======\nPropósito: explicar. Público: time. Revisão: 2026-10-20.\n>>>>>>> develop',
    )
    expect(temConflito(conflito)).toBe(true)
    const r = aplicarBloco(conflito, modelo, 'a', '2026-12-01')
    expect(temConflito(r)).toBe(false)
    expect(r).toBe(paginaNova(modelo, 'a', '2026-12-01'))
  })

  const CAB = 'Propósito: explicar. Público: time. Revisão: 2026-10-11.'
  const comConflito = (miolo: string, base = paginaNova(modelo, 'a', '2026-10-11')): string =>
    base.replace(CAB, miolo)

  it('conflito em texto escrito à mão falha com caminho e linha, sem devolver página', () => {
    const t = comConflito(
      '<<<<<<< HEAD\nprazo de 5 dias\n=======\nprazo de 10 dias\n>>>>>>> develop',
    )
    expect(() => aplicarBloco(t, modelo, 'a', '2026-12-01', 'docs/x.md')).toThrow(/docs\/x\.md:3:/)
  })

  it('conflito no estilo diff3 (seção base) falha com caminho e linha', () => {
    const t = comConflito(
      `<<<<<<< HEAD\n${CAB}\n||||||| base\nRevisão: 2026-09-01.\n=======\nPropósito: explicar. Público: time. Revisão: 2026-10-20.\n>>>>>>> develop`,
    )
    expect(() => aplicarBloco(t, modelo, 'a', '2026-12-01', 'docs/y.md')).toThrow(
      /docs\/y\.md:5: .*diff3/,
    )
  })

  it('conflito aninhado falha apontando a linha onde o anterior foi aberto', () => {
    const t = comConflito('<<<<<<< HEAD\nalgo\n<<<<<<< outro\n=======\nx\n>>>>>>> y')
    expect(() => aplicarBloco(t, modelo, 'a', '2026-12-01', 'docs/n.md')).toThrow(
      /docs\/n\.md:5: .*aninhado.*linha 3\)/,
    )
  })

  it('conflito sem fechamento falha', () => {
    const t = comConflito('<<<<<<< HEAD\nalgo\n=======\noutro')
    expect(() => aplicarBloco(t, modelo, 'a', '2026-12-01', 'docs/z.md')).toThrow(/docs\/z\.md:3:/)
  })

  it('conflito inteiro dentro do bloco gerado resolve, e o bloco novo é gravado', () => {
    const base = paginaNova(modelo, 'a', '2026-10-11').replace(
      `${MARCA_INICIO}\na\n`,
      `${MARCA_INICIO}\n<<<<<<< HEAD\nvelho 1\n=======\nvelho 2\n>>>>>>> develop\n`,
    )
    const r = aplicarBloco(base, modelo, 'b', '2026-12-01')
    expect(temConflito(r)).toBe(false)
    expect(extrairBloco(r)).toBe('b')
    expect(r).toContain('Revisão: 2026-12-01.')
  })

  it('conflito que mexe no bloco e em texto à mão ao mesmo tempo falha', () => {
    const base = `${paginaNova(modelo, 'a', '2026-10-11')}Depois.\n`
    const t = base.replace(
      `${MARCA_FIM}\n`,
      `${MARCA_FIM}\n<<<<<<< HEAD\nDepois A.\n=======\nDepois B.\n>>>>>>> develop\n`,
    )
    expect(() => aplicarBloco(t, modelo, 'b', '2026-12-01', 'docs/w.md')).toThrow(/docs\/w\.md:/)
  })

  it('título Markdown sublinhado com ======= não é conflito', () => {
    const t = comConflito('Título\n=======\nTexto.')
    expect(temConflito(t)).toBe(false)
    const r = aplicarBloco(t, modelo, 'b', '2026-12-01')
    expect(r).toContain('Título\n=======\nTexto.')
    expect(extrairBloco(r)).toBe('b')
  })
})
