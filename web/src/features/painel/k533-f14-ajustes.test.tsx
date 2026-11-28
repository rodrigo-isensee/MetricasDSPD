import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CLASSE_ABA, CLASSE_ABA_ATIVA, CLASSE_ABA_INATIVA } from '@/components/ui'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

// K-533 F14 (P10, P12): esqueleto com texto, "Mais métricas" sem borda de acento e abas de /dados no padrão do SeletorLocal.
describe('Ajustes baixos do K-074 (K-533 F14)', () => {
  it('P10: enquanto a coleta não chega, o painel diz "Verificando a última coleta…" em vez de ficar em branco', async () => {
    renderizarApp('/tatico')
    const bloco = await screen.findByTestId('aguardando-coleta')
    expect(bloco).toHaveTextContent('Verificando a última coleta…')
    expect(bloco).not.toHaveAttribute('aria-hidden')
    expect(within(bloco).getByRole('status')).toHaveTextContent('Verificando a última coleta…')
  })

  it('P12: "Mais métricas" não usa a borda de acento (parece item selecionado)', async () => {
    renderizarApp('/tatico')
    const d = await screen.findByTestId('mais-metricas', undefined, { timeout: limiteEspera(8000) })
    expect(d.className).not.toContain('border-acento')
    expect(d.className).toContain('border-borda')
  })

  it('P12: as abas de /dados usam as classes do SeletorLocal: fundo de acento só na ativa, sublinhado nas duas', async () => {
    renderizarApp('/dados')
    const lista = await screen.findByRole('tablist', { name: 'Fonte de dados' })
    const tem = (el: HTMLElement, classes: string) =>
      classes.split(' ').every((c) => el.classList.contains(c))
    // A busca pode pegar a lista antes de a página assentar com o cache frio: confere com repetição.
    await waitFor(() => expect(lista.className).toContain('border-b'), {
      timeout: limiteEspera(8000),
    })
    const abas = screen.getAllByRole('tab')
    expect(abas).toHaveLength(3)
    const ativas = abas.filter((a) => a.getAttribute('aria-selected') === 'true')
    expect(ativas).toHaveLength(1)
    for (const a of abas) {
      expect(tem(a, CLASSE_ABA)).toBe(true)
      const ativa = ativas.includes(a)
      expect(tem(a, CLASSE_ABA_ATIVA)).toBe(ativa)
      expect(tem(a, CLASSE_ABA_INATIVA)).toBe(!ativa)
      expect(a.classList.contains('bg-acento-fundo')).toBe(ativa)
    }
  })
})
