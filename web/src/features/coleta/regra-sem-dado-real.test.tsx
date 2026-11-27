import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { FaixaAtencao, ProvedorSemDadoReal, useMarcarSemDadoReal } from '@/components/ui'
import { FonteMetricasProvider } from '@/data'
import { fonteDeTeste } from '@/test/helpers'
import { NotaSemDadoRealPainel } from './OrigemDosCartoes'

function CartaoSemDado({ codigo }: { codigo: string }) {
  useMarcarSemDadoReal(codigo, true)
  return null
}

describe('K-685: uma regra só para "tem cartão sem dado real"', () => {
  it('o cabeçalho conta os cartões do mapa e os que a tela mostra sem dado (o O12 parcial entra)', () => {
    render(
      <MemoryRouter>
        <FonteMetricasProvider fonte={fonteDeTeste}>
          <ProvedorSemDadoReal estaticos={new Set(['O22', 'O26'])}>
            <CartaoSemDado codigo="O12" />
            <CartaoSemDado codigo="O26" />
            <NotaSemDadoRealPainel painel="operacional" />
          </ProvedorSemDadoReal>
        </FonteMetricasProvider>
      </MemoryRouter>,
    )
    // O26 está no mapa e na tela: conta uma vez
    expect(screen.getByTestId('nota-sem-dado-real-operacional')).toHaveTextContent(
      '3 cartões sem dado real',
    )
  })

  it('a faixa sem alertas não diz "Nada pede atenção" quando há cartão sem dado real', () => {
    render(
      <MemoryRouter>
        <ProvedorSemDadoReal estaticos={new Set(['O26'])}>
          <FaixaAtencao momento="hoje" itens={[]} vazio="Nada pede atenção agora." />
        </ProvedorSemDadoReal>
      </MemoryRouter>,
    )
    expect(screen.queryByText(/Nada pede atenção agora/)).not.toBeInTheDocument()
    expect(screen.getByTestId('faixa-atencao-sem-dado-real-parcial')).toBeInTheDocument()
  })

  it('sem cartão sem dado real a faixa segue dizendo "Nada pede atenção"', () => {
    render(
      <MemoryRouter>
        <ProvedorSemDadoReal estaticos={new Set()}>
          <FaixaAtencao momento="hoje" itens={[]} vazio="Nada pede atenção agora." />
        </ProvedorSemDadoReal>
      </MemoryRouter>,
    )
    expect(screen.getByText(/Nada pede atenção agora/)).toBeInTheDocument()
  })
})
