import { vi } from 'vitest'

/**
 * Marco zero da T2.6 (P-110-29 = A): os testes de cálculo existentes usam datas de critério de outubro e novembro
 * para provar a regra de marcação (cruzar a data, métrica afetada, fronteira do dia). Para eles o marco fica no
 * começo dos tempos, e a regra do marco em si é provada em core/criterios.marco-zero.test.ts com o módulo real
 * (vi.importActual).
 */
const SEM_MARCO = '0000-01-01'

vi.mock('./core/criterios', async (importOriginal) => {
  const real = await importOriginal<typeof import('./core/criterios')>()
  return {
    ...real,
    marcacoesNoPeriodo: (...a: Parameters<typeof real.marcacoesNoPeriodo>) =>
      real.marcacoesNoPeriodo(a[0], a[1], a[2], a[3] ?? SEM_MARCO),
    criteriosDe: (...a: Parameters<typeof real.criteriosDe>) =>
      real.criteriosDe(a[0], a[1], a[2], a[3], a[4] ?? SEM_MARCO),
  }
})
