import { describe, expect, it } from 'vitest'
import { calcularRetrabalho, type LinhaRetrabalho } from './retrabalho'

const H = 3600
const linha = (
  categoria: string,
  horas: number,
  data = '2026-11-03',
  equipe = 'time-a',
): LinhaRetrabalho => ({
  categoria,
  segundos: horas * H,
  data,
  equipe: { id: equipe, rotulo: equipe },
})
const periodo = { de: '2026-10-01', ate: '2026-11-30' }

describe('calcularRetrabalho (L3, K-897)', () => {
  it('2 h em bug_interno e 8 h no total dão 25%', () => {
    const r = calcularRetrabalho({
      linhas: [linha('bug_interno', 2), linha('melhoria', 6)],
      periodo,
    })
    expect(r.total.pct.pct).toBe(25)
    expect(r.porEquipe[0]?.pct.pct).toBe(25)
  })

  it('conta defeito_producao e não conta requisicao', () => {
    const r = calcularRetrabalho({
      linhas: [linha('defeito_producao', 1), linha('requisicao', 3)],
      periodo,
    })
    expect(r.total.segundosCorrecao).toBe(H)
    expect(r.total.pct.pct).toBe(25)
  })

  it('sem horas o valor é ausente e nunca 0%', () => {
    const r = calcularRetrabalho({ linhas: [], periodo })
    expect(r.total.pct).toEqual({ status: 'insuficiente', n: 0, minimo: 20 })
    const fora = calcularRetrabalho({ linhas: [linha('bug_interno', 2, '2026-01-05')], periodo })
    expect(fora.total.pct).toEqual({ status: 'insuficiente', n: 0, minimo: 20 })
    expect(fora.porEquipe).toEqual([])
  })

  it('horas só em não correção dão 0% (há horas), diferente de ausente', () => {
    const r = calcularRetrabalho({ linhas: [linha('melhoria', 4)], periodo })
    expect(r.total.pct.pct).toBe(0)
  })

  it('série mensal por equipe, em ordem de mês', () => {
    const r = calcularRetrabalho({
      linhas: [
        linha('bug_interno', 1, '2026-11-03'),
        linha('melhoria', 3, '2026-11-04'),
        linha('bug_interno', 2, '2026-10-05'),
        linha('melhoria', 2, '2026-10-06', 'time-b'),
      ],
      periodo,
    })
    expect(r.mensal.map((m) => m.mes)).toEqual(['2026-10', '2026-11'])
    expect(r.porEquipe.map((e) => e.equipe)).toEqual([
      { id: 'time-a', rotulo: 'time-a' },
      { id: 'time-b', rotulo: 'time-b' },
    ])
    expect(r.porEquipe[0]?.mensal.map((m) => m.pct.pct)).toEqual([100, 25])
    expect(r.porEquipe[1]?.pct.pct).toBe(0)
  })

  it('as duas categorias de correção somam: 1 h bug_interno + 3 h defeito_producao em 8 h dão 50%', () => {
    const r = calcularRetrabalho({
      linhas: [linha('bug_interno', 1), linha('defeito_producao', 3), linha('melhoria', 4)],
      periodo,
    })
    expect(r.total.segundosCorrecao).toBe(4 * H)
    expect(r.total.pct.pct).toBe(50)
  })

  it('mês só com horas zeradas sai insuficiente (1 apontamento) e mês sem linhas não existe; equipe sem correção fica em 0%', () => {
    const r = calcularRetrabalho({
      linhas: [
        linha('bug_interno', 0, '2026-10-05'),
        linha('melhoria', 4, '2026-11-04'),
        linha('melhoria', 2, '2026-11-05', 'time-b'),
      ],
      periodo: { de: '2026-09-01', ate: '2026-11-30' },
    })
    expect(r.mensal.map((m) => [m.mes, m.pct.pct])).toEqual([
      ['2026-10', undefined],
      ['2026-11', 0],
    ])
    expect(r.mensal.some((m) => m.mes === '2026-09')).toBe(false)
    expect(r.porEquipe.find((e) => e.equipe.id === 'time-b')?.pct.pct).toBe(0)
    expect(r.porEquipe.find((e) => e.equipe.id === 'time-a')?.mensal[0]?.pct).toEqual({
      status: 'insuficiente',
      n: 0,
      minimo: 20,
    })
  })

  it.each([1, 20])(
    '%i apontamentos de 0 h dão insuficiente, n=0 e sem pct (total, equipe e mês)',
    (qtd) => {
      const linhas = Array.from({ length: qtd }, () => linha('bug_interno', 0))
      const r = calcularRetrabalho({ linhas, periodo })
      const esperado = { status: 'insuficiente', n: 0, minimo: 20 }
      expect(r.total.pct).toEqual(esperado)
      expect(r.porEquipe[0]?.pct).toEqual(esperado)
      expect(r.mensal[0]?.pct).toEqual(esperado)
      expect(r.porEquipe[0]?.mensal[0]?.pct).toEqual(esperado)
    },
  )

  it('o período é inclusivo nos dois extremos e exclui o dia vizinho', () => {
    const r = calcularRetrabalho({
      linhas: [
        linha('bug_interno', 1, '2026-10-01'),
        linha('melhoria', 1, '2026-11-30'),
        linha('bug_interno', 5, '2026-09-30'),
        linha('melhoria', 5, '2026-12-01'),
      ],
      periodo,
    })
    expect(r.total.segundosTotal).toBe(2 * H)
    expect(r.total.pct.pct).toBe(50)
  })

  it('a saída não tem campo de pessoa', () => {
    const r = calcularRetrabalho({ linhas: [linha('bug_interno', 2)], periodo })
    expect(JSON.stringify(r)).not.toMatch(/pessoa|userId|user_id|nome/i)
  })

  it('piso de 20 apontamentos por equipe e por mês: 19 insuficiente com pct, 20 ok', () => {
    const muitas = (n: number, equipe: string) =>
      Array.from({ length: n }, (_, i) =>
        linha(i % 4 === 0 ? 'bug_interno' : 'melhoria', 1, '2026-11-03', equipe),
      )
    const r = calcularRetrabalho({
      linhas: [...muitas(19, 'time-a'), ...muitas(20, 'time-b')],
      periodo,
    })
    const a = r.porEquipe.find((e) => e.equipe.id === 'time-a')
    const b = r.porEquipe.find((e) => e.equipe.id === 'time-b')
    expect(a?.pct.status).toBe('insuficiente')
    expect(a?.pct.n).toBe(19)
    expect(a?.pct.pct).toBeCloseTo((5 / 19) * 100)
    expect(a?.mensal[0]?.pct.status).toBe('insuficiente')
    expect(b?.pct).toEqual({ status: 'ok', n: 20, pct: 25 })
    expect(b?.mensal[0]?.pct).toEqual({ status: 'ok', n: 20, pct: 25 })
    expect(r.total.pct.status).toBe('ok')
    expect(r.total.pct.n).toBe(39)
  })
})
