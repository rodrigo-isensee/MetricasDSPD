import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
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

  it('P12: as abas de /dados seguem o desenho do SeletorLocal (sublinhado, sem botão preenchido)', async () => {
    renderizarApp('/dados')
    const lista = await screen.findByRole('tablist', { name: 'Fonte de dados' })
    expect(lista.className).toContain('border-b')
    const abas = screen.getAllByRole('tab')
    expect(abas).toHaveLength(3)
    for (const a of abas) {
      expect(a.className).toContain('border-b-2')
      expect(a.className).not.toMatch(/data-\[state=active\]:bg-acento(\s|$)/)
    }
  })
})
