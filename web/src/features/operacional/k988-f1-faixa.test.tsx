import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'

// K-988 F1: faixa índigo com borda amarela, título de seção e abas internas na aba Operacional.
const css = (arquivo: string) => readFileSync(resolve(process.cwd(), 'src', arquivo), 'utf8')
const tokens = css('styles/tokens.css')
const faixaCss = css('components/ui/faixa-marca.css')

describe('K-988 F1: tokens de significado iguais', () => {
  it.each([
    ['--alerta', '#b42318'],
    ['--acento', '#1f5fbf'],
    ['--fundo', '#f6f7f9'],
    ['--borda', '#d5dae3'],
    ['--borda-controle', '#6b7488'],
  ])('%s segue %s', (nome, valor) => {
    expect(tokens).toContain(`${nome}: ${valor};`)
  })

  it('a faixa só usa tokens de marca, sem token de significado nem cor de semáforo', () => {
    const usados = [...faixaCss.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]!)
    expect(usados.length).toBeGreaterThan(0)
    for (const nome of usados) expect(nome).toMatch(/^--(marca|destaque|raio-cartao)/)
    expect(faixaCss).not.toMatch(/--(alerta|atencao|ok|regua|serie|rampa|tamanho)/)
  })
})

describe('K-988 F1: faixa na aba Operacional', () => {
  it('a visão semanal abre com a faixa: rótulo da fonte, título (h1) e pergunta dentro dela', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-marca')
    expect(within(faixa).getByTestId('rotulo-faixa-marca')).toHaveTextContent('BusinessMap')
    expect(within(faixa).getByRole('heading', { level: 1, name: 'Operacional' })).toBeVisible()
    expect(within(faixa).getByText(/O trabalho está fluindo\?/)).toBeInTheDocument()
    // O frescor da coleta fica fora da faixa (cor de texto do sistema).
    expect(within(faixa).queryByTestId('frescor-businessmap')).toBeNull()
  })

  it('a visão Resumo também tem a faixa, sem nomear uma fonte só', async () => {
    renderizarApp('/operacional')
    const faixa = await screen.findByTestId('faixa-marca')
    const rotulo = within(faixa).getByTestId('rotulo-faixa-marca')
    expect(rotulo).not.toHaveTextContent(/BusinessMap/)
    expect(rotulo).not.toHaveTextContent(/Acelerato/)
    expect(within(faixa).getByRole('heading', { level: 1, name: 'Operacional' })).toBeVisible()
  })

  it('a visão Sustentação tem a faixa com o rótulo Acelerato, sem BusinessMap (fontes nunca se misturam)', async () => {
    renderizarApp('/operacional?cadencia=sustentacao')
    const faixa = await screen.findByTestId('faixa-marca')
    const rotulo = within(faixa).getByTestId('rotulo-faixa-marca')
    expect(rotulo).toHaveTextContent('Acelerato')
    expect(rotulo).not.toHaveTextContent(/BusinessMap/)
  })

  it('o seletor de visão continua um grupo de rádio com a visão marcada (a seleção não depende do amarelo)', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    const grupo = await screen.findByRole('radiogroup', { name: 'Visão' })
    expect(within(grupo).getByRole('radio', { name: 'Semanal' })).toBeChecked()
    expect(grupo.closest('.marca-tema')).not.toBeNull()
    // A classe que o CSS das abas usa existe no DOM e envolve o grupo.
    expect(grupo.closest('.seletor-cadencia')).not.toBeNull()
    expect(
      within(grupo)
        .getAllByRole('radio')
        .filter((r) => (r as HTMLInputElement).checked),
    ).toHaveLength(1)
  })

  it('o título de seção em índigo vale só dentro da página com a faixa', () => {
    expect(faixaCss).toMatch(/\.marca-tema h2\[data-cartao-titulo\][^}]*color: var\(--marca\)/s)
    expect(faixaCss).toMatch(/\.marca-tema \.seletor-cadencia/)
  })
})

describe('K-988 F1: abas internas e rótulo no celular (CSS)', () => {
  const tela = faixaCss.slice(0, faixaCss.indexOf('@media print'))

  it('a aba escolhida tem peso, cor, fundo e sublinhado de marca no rádio marcado', () => {
    const marcada = /label:has\(input:checked\) \{([^}]*)\}/s.exec(tela)
    expect(marcada).not.toBeNull()
    expect(marcada![1]).toMatch(/font-weight: 800/)
    expect(marcada![1]).toMatch(/color: var\(--marca\)/)
    expect(marcada![1]).toMatch(/background: var\(--marca-painel\)/)
    expect(marcada![1]).toMatch(/border-bottom-color: var\(--destaque\)/)
  })

  it('a aba inativa tem hover leve que vence o fundo transparente', () => {
    const hover = /label:not\(:has\(input:checked\)\):hover \{([^}]*)\}/s.exec(tela)
    expect(hover).not.toBeNull()
    expect(hover![1]).toMatch(/background: var\(--marca-painel\)/)
    expect(tela.indexOf(':hover')).toBeGreaterThan(tela.indexOf('background: transparent'))
  })

  it('o overflow horizontal da faixa de 100vw é cortado só na página que a usa', () => {
    expect(tela).toMatch(/body:has\(\.faixa-marca\) \{[^}]*overflow-x: clip/s)
    expect(tela).not.toMatch(/(^|\n)body \{/)
  })

  it('em celular (até 480 px) o rótulo da fonte encolhe para não inflar a faixa', () => {
    const celular = /@media \(max-width: 480px\) \{\s*\.faixa-marca-rotulo \{([^}]*)\}/s.exec(tela)
    expect(celular).not.toBeNull()
    expect(celular![1]).toMatch(/font-size: 10px/)
    expect(celular![1]).toMatch(/letter-spacing: 0\.5px/)
  })
})

describe('K-988 F1: fundo acinzentado e cartões de 14 px (P4)', () => {
  const tela = faixaCss.slice(0, faixaCss.indexOf('@media print'))

  it('os tokens de marca definem o fundo acinzentado e o canto de 14 px', () => {
    expect(tokens).toContain('--marca-fundo: #f6f6fb;')
    expect(tokens).toContain('--raio-cartao: 14px;')
  })

  it('a página com a faixa ganha o fundo de marca e o cartão o canto, o painel e a linha de marca', () => {
    expect(tela).toMatch(/body:has\(\.marca-tema\) \{[^}]*background: var\(--marca-fundo\)/s)
    const cartao = /\.marca-tema \[role='group'\]\[data-testid\^='metrica-'\] \{([^}]*)\}/s.exec(
      tela,
    )
    expect(cartao).not.toBeNull()
    expect(cartao![1]).toMatch(/border-radius: var\(--raio-cartao\)/)
    expect(cartao![1]).toMatch(/background: var\(--marca-painel\)/)
    expect(cartao![1]).toMatch(/border-color: var\(--marca-linha\)/)
  })

  it('o tema escuro herda os tokens do sistema, sem cor fixa', () => {
    const escuro = tokens.slice(tokens.indexOf("[data-theme='dark']"))
    expect(escuro).toContain('--marca-fundo: var(--fundo);')
    expect(escuro).toContain('--marca-painel: var(--superficie);')
  })

  it('o cartão da aba Operacional está dentro da página com marca-tema e casa com o seletor', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('faixa-marca')
    const cartao = await screen.findByTestId('metrica-O12')
    expect(cartao).toHaveAttribute('role', 'group')
    expect(cartao.closest('.marca-tema')).not.toBeNull()
  })

  it('na folha o fundo e o cartão saem brancos', () => {
    const folha = faixaCss.slice(faixaCss.indexOf('@media print'))
    expect(folha).toMatch(/body:has\(\.marca-tema\) \{[^}]*background: #ffffff !important/s)
    expect(folha).toMatch(/metrica-'\] \{[^}]*background: #ffffff !important/s)
  })
})

describe('K-988 F1: impressão', () => {
  const impressao = faixaCss.slice(faixaCss.indexOf('@media print'))

  it('a faixa sai com fundo branco e texto escuro, sem fundo índigo nem amarelo', () => {
    expect(impressao).toMatch(/\.faixa-marca \{[^}]*background: #ffffff !important/s)
    expect(impressao).toMatch(/\.faixa-marca-titulo[^}]*color: #1a1f2b !important/s)
    expect(impressao).not.toMatch(/#212492|#f5ec5a|var\(--destaque\)|var\(--marca-faixa\)/)
  })
})
