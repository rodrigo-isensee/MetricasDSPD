import { waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SemDadoRealErro } from '@/data'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

/**
 * K-685 (QA, N7): nos quatro painéis, o cabeçalho "N cartões sem dado real" e a faixa "Pede atenção" leem a mesma regra.
 * Fonte `mock` (o mapa do contrato fica vazio): só o que os cartões montados mostram conta. Duas métricas respondem sem dado real;
 * o cabeçalho tem de contar exatamente os cartões da tela nesse estado e a faixa nunca pode dizer "Nada pede atenção".
 */
const SEM_DADO = /^(o12|o22|o26|t1|t2|t3|e1|e2|e3|s1|s2)\b/i
const fonteParcial = Object.create(fonteDeTeste, {
  obter: {
    value: (id: string, ...r: unknown[]) =>
      SEM_DADO.test(id)
        ? Promise.reject(new SemDadoRealErro(id, 'motivo'))
        : (fonteDeTeste.obter as (...a: unknown[]) => Promise<unknown>).call(
            fonteDeTeste,
            id,
            ...r,
          ),
  },
}) as typeof fonteDeTeste

const ROTAS = [
  ['operacional', '/operacional?cadencia=semanal'],
  ['sustentacao', '/operacional?cadencia=sustentacao'],
  ['tatico', '/tatico'],
  ['estrategico', '/estrategico'],
] as const

describe('K-685: cabeçalho e faixa Pede atenção com a mesma regra, nos quatro painéis', () => {
  for (const [painel, rota] of ROTAS) {
    it(`${painel}: o cabeçalho conta os cartões sem dado real da tela e a faixa não diz "Nada pede atenção"`, async () => {
      const { unmount } = renderizarApp(rota, fonteParcial)
      try {
        await waitFor(
          () => {
            const cs = [...document.querySelectorAll<HTMLElement>('[data-testid^="metrica-"]')]
            expect(cs.length).toBeGreaterThan(0)
            expect(cs.filter((c) => /carregando|atualizando/.test(c.dataset.estado ?? ''))).toEqual(
              [],
            )
          },
          { timeout: limiteEspera(10_000) },
        )
        const semDado = document.querySelectorAll(
          '[data-testid^="metrica-"][data-estado="sem-dado-real"]',
        )
        const nota = document.querySelector(`[data-testid^="nota-sem-dado-real-"]`)
        if (semDado.length === 0) {
          // a fonte não derrubou nenhum cartão deste painel: o teste não prova nada aqui
          throw new Error(`${painel}: nenhum cartão ficou sem dado real; ajuste o filtro SEM_DADO`)
        }
        expect(nota?.textContent).toMatch(new RegExp(`^${semDado.length} cart`))
        // A faixa nunca fica no estado "vazio" (o texto da tela, sem testid próprio): ou lista alertas ou avisa que falta
        // dado (parcial, sem dado real, carregando ou erro). Sem faixa na tela, o teste falha em vez de passar vazio.
        const faixas = [...document.querySelectorAll<HTMLElement>('[data-testid="faixa-atencao"]')]
        expect(faixas.length).toBeGreaterThan(0)
        for (const f of faixas) {
          const comEstado =
            f.querySelector('ul') !== null ||
            f.querySelector(
              '[data-testid="faixa-atencao-sem-dado-real-parcial"], [data-testid="faixa-atencao-sem-dado-real"], [data-testid="faixa-atencao-carregando"], [data-testid="faixa-atencao-erro"]',
            ) !== null
          expect(comEstado).toBe(true)
        }
      } finally {
        unmount()
      }
    }, 30_000)
  }
})
