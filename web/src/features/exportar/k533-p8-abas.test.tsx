import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { DialogoExportar, type BaseExportacao } from './DialogoExportar'
import { LIMITE_METRICAS } from './modelo'
import { itensDoNivel, type ItemExportavel } from './selecao'

// K-533 F14 P8 (docs/ux/121-k533-fatias-restantes.md): um botão "Exportar"; as abas "Este painel" e "Vários painéis" ficam dentro.
const AGORA = () => new Date('2026-10-10T15:30:00Z')

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:p8')
  URL.revokeObjectURL = vi.fn()
})

const arquivo = () => ({
  nome: 'metricas-dspd_p8_2026-10-10.pdf',
  blob: new Blob(['%PDF'], { type: 'application/pdf' }),
})

const TODOS = [
  ...itensDoNivel('operacional', []),
  ...itensDoNivel('sustentacao', []),
  ...itensDoNivel('tatico', []),
  ...itensDoNivel('estrategico', []),
]

function montar(
  base: BaseExportacao,
  itens: readonly ItemExportavel[],
  extra: Partial<Parameters<typeof DialogoExportar>[0]> = {},
) {
  const gerar = vi.fn((_s: readonly ItemExportavel[], _b: BaseExportacao) =>
    Promise.resolve(arquivo()),
  )
  render(
    <MemoryRouter>
      <DialogoExportar
        base={base}
        itens={itens}
        itensTodos={TODOS}
        mock={false}
        gerar={gerar}
        agora={() => AGORA()}
        {...extra}
      />
    </MemoryRouter>,
  )
  return { gerar, user: userEvent.setup() }
}

const abrir = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Exportar' }))
  return screen.getByRole('dialog')
}
const marcadas = (dlg: HTMLElement) =>
  within(dlg)
    .queryAllByRole('checkbox')
    .filter((c) => (c as HTMLInputElement).checked)

describe('K-533 F14 P8: um botão Exportar com as abas dentro', () => {
  it('P8-CA-1: o painel tem um único botão "Exportar" e nenhum "Exportação personalizada"', async () => {
    renderizarApp('/tatico')
    await screen.findByTestId('botao-exportar', undefined, { timeout: limiteEspera(8000) })
    expect(screen.getAllByRole('button', { name: 'Exportar' })).toHaveLength(1)
    expect(screen.queryByRole('button', { name: /Exportação personalizada/ })).toBeNull()
    expect(screen.queryByTestId('botao-exportar-personalizada')).toBeNull()
  })

  it('P8-CA-1: a Visão geral também tem um único botão "Exportar" e nenhuma "Exportação personalizada"', async () => {
    renderizarApp('/')
    await screen.findByTestId('botao-exportar', undefined, { timeout: limiteEspera(8000) })
    expect(screen.getAllByRole('button', { name: 'Exportar' })).toHaveLength(1)
    expect(screen.queryByRole('button', { name: /Exportação personalizada/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Exportar vários/ })).toBeNull()
    expect(screen.queryByTestId('botao-exportar-personalizada')).toBeNull()
  })

  it('o Resumo (base personalizada) diz no gatilho "Exportar vários painéis" e abre sem abas', async () => {
    const { user } = montar('personalizada', TODOS)
    expect(screen.queryByRole('button', { name: 'Exportar' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Exportar vários painéis' }))
    const dlg = screen.getByRole('dialog', { name: 'Exportar vários painéis' })
    expect(within(dlg).queryByRole('tab')).toBeNull()
    expect(within(dlg).queryByRole('tablist')).toBeNull()
  })

  it('P8-CA-2: abre com "Este painel" ativa, o nível marcado e o foco na aba ativa', async () => {
    const itens = itensDoNivel('tatico', [])
    const { user } = montar('tatico', itens)
    const dlg = await abrir(user)
    const aba = within(dlg).getByRole('tab', { name: 'Este painel' })
    expect(aba).toHaveAttribute('aria-selected', 'true')
    expect(within(dlg).getByRole('tab', { name: 'Vários painéis' })).toHaveAttribute(
      'aria-selected',
      'false',
    )
    expect(marcadas(dlg)).toHaveLength(itens.length)
    await waitFor(() => expect(aba).toHaveFocus())
  })

  it('P8-CA-3: "Vários painéis" lista os níveis em fieldset, sem nada marcado, e respeita o limite de 12', async () => {
    const { user } = montar('tatico', itensDoNivel('tatico', []))
    const dlg = await abrir(user)
    await user.click(within(dlg).getByRole('tab', { name: 'Vários painéis' }))
    for (const nivel of ['Operacional', 'Operacional · Sustentação', 'Tático', 'Estratégico'])
      expect(within(dlg).getByRole('group', { name: nivel })).toBeInTheDocument()
    expect(marcadas(dlg)).toHaveLength(0)
    expect(
      within(dlg).getByRole('heading', { name: 'Exportar vários painéis' }),
    ).toBeInTheDocument()
    const caixas = within(dlg).getAllByRole('checkbox')
    for (const c of caixas.slice(0, LIMITE_METRICAS)) await user.click(c)
    expect(caixas[LIMITE_METRICAS]).toBeDisabled()
    expect(within(dlg).getByText(/Limite de 12 métricas por arquivo/)).toBeInTheDocument()
  })

  it('P8-CA-4: trocar de aba guarda a seleção de cada uma e limpa a prévia e o estado de pronto', async () => {
    const itens = itensDoNivel('tatico', [])
    const { user } = montar('tatico', itens)
    const dlg = await abrir(user)
    await user.click(
      within(dlg).getByRole('checkbox', { name: new RegExp(itens[0]!.codigo + ' ') }),
    )
    await user.click(within(dlg).getByRole('button', { name: 'Gerar arquivo' }))
    await within(dlg).findByRole('link', { name: 'Baixar' })
    await user.click(within(dlg).getByRole('tab', { name: 'Vários painéis' }))
    expect(within(dlg).queryByRole('link', { name: 'Baixar' })).toBeNull()
    expect(within(dlg).getByTestId('exportar-status')).toBeEmptyDOMElement()
    expect(within(dlg).getByTestId('exportar-previa')).toHaveTextContent(
      'Marque ao menos uma métrica',
    )
    await user.click(within(dlg).getByRole('checkbox', { name: /O3 / }))
    await user.click(within(dlg).getByRole('tab', { name: 'Este painel' }))
    expect(marcadas(dlg)).toHaveLength(itens.length - 1)
    await user.click(within(dlg).getByRole('tab', { name: 'Vários painéis' }))
    expect(marcadas(dlg)).toHaveLength(1)
  })

  it('P8-CA-4: trocar de aba durante a geração descarta o arquivo em curso, sem Baixar na outra aba', async () => {
    let concluir: (a: ReturnType<typeof arquivo>) => void = () => {}
    const gerar = vi.fn(
      () =>
        new Promise<ReturnType<typeof arquivo>>((r) => {
          concluir = r
        }),
    )
    const { user } = montar('tatico', itensDoNivel('tatico', []), { gerar })
    const dlg = await abrir(user)
    await user.click(within(dlg).getByRole('button', { name: 'Gerar arquivo' }))
    expect(within(dlg).getByTestId('exportar-status')).toHaveTextContent('Gerando...')
    await user.click(within(dlg).getByRole('tab', { name: 'Vários painéis' }))
    expect(within(dlg).getByTestId('exportar-status')).toBeEmptyDOMElement()
    concluir(arquivo())
    await new Promise((r) => setTimeout(r, 20))
    expect(within(dlg).queryByRole('link', { name: 'Baixar' })).toBeNull()
    expect(within(dlg).getByTestId('exportar-status')).toBeEmptyDOMElement()
    expect(URL.createObjectURL).not.toHaveBeenCalled()
    await user.click(within(dlg).getByRole('tab', { name: 'Este painel' }))
    expect(within(dlg).queryByRole('link', { name: 'Baixar' })).toBeNull()
  })

  it.each([
    [
      'marcar ou desmarcar uma caixa',
      (d: HTMLElement) => within(d).getByRole('checkbox', { name: /T4 / }),
    ],
    [
      'Limpar seleção',
      (d: HTMLElement) => within(d).getByRole('button', { name: 'Limpar seleção' }),
    ],
  ])('K-849: %s durante a geração invalida o arquivo em curso, sem Baixar', async (_nome, alvo) => {
    let concluir: (a: ReturnType<typeof arquivo>) => void = () => {}
    const gerar = vi.fn(
      () =>
        new Promise<ReturnType<typeof arquivo>>((r) => {
          concluir = r
        }),
    )
    const { user } = montar('tatico', itensDoNivel('tatico', []), { gerar })
    const dlg = await abrir(user)
    await user.click(within(dlg).getByRole('button', { name: 'Gerar arquivo' }))
    expect(within(dlg).getByTestId('exportar-status')).toHaveTextContent('Gerando...')
    await user.click(alvo(dlg))
    concluir(arquivo())
    await new Promise((r) => setTimeout(r, 20))
    expect(within(dlg).queryByRole('link', { name: 'Baixar' })).toBeNull()
    expect(within(dlg).getByTestId('exportar-status')).toBeEmptyDOMElement()
    expect(URL.createObjectURL).not.toHaveBeenCalled()
  })

  it('K-849: Marcar todas durante a geração invalida o arquivo em curso, sem Baixar', async () => {
    let concluir: (a: ReturnType<typeof arquivo>) => void = () => {}
    const gerar = vi.fn(
      () =>
        new Promise<ReturnType<typeof arquivo>>((r) => {
          concluir = r
        }),
    )
    const { user } = montar('tatico', itensDoNivel('tatico', []), { gerar })
    const dlg = await abrir(user)
    await user.click(within(dlg).getByRole('checkbox', { name: /T4 / }))
    await user.click(within(dlg).getByRole('button', { name: 'Gerar arquivo' }))
    expect(within(dlg).getByTestId('exportar-status')).toHaveTextContent('Gerando...')
    await user.click(within(dlg).getByRole('button', { name: /^Marcar todas/ }))
    concluir(arquivo())
    await new Promise((r) => setTimeout(r, 20))
    expect(within(dlg).queryByRole('link', { name: 'Baixar' })).toBeNull()
    expect(URL.createObjectURL).not.toHaveBeenCalled()
  })

  it('P8-CA-5: fechar devolve o foco ao botão e reabrir restaura "Este painel" e a marcação inicial', async () => {
    const itens = itensDoNivel('tatico', [])
    const { user } = montar('tatico', itens)
    let dlg = await abrir(user)
    await user.click(within(dlg).getByRole('tab', { name: 'Vários painéis' }))
    await user.click(within(dlg).getByRole('checkbox', { name: /O3 / }))
    await user.click(within(dlg).getByRole('button', { name: 'Cancelar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.getByRole('button', { name: 'Exportar' })).toHaveFocus()
    dlg = await abrir(user)
    expect(within(dlg).getByRole('tab', { name: 'Este painel' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(marcadas(dlg)).toHaveLength(itens.length)
  })

  it('P8-CA-6: setas e Home/End movem entre as abas', async () => {
    const { user } = montar('tatico', itensDoNivel('tatico', []))
    const dlg = await abrir(user)
    const este = within(dlg).getByRole('tab', { name: 'Este painel' })
    await waitFor(() => expect(este).toHaveFocus())
    await user.keyboard('{ArrowRight}')
    expect(within(dlg).getByRole('tab', { name: 'Vários painéis' })).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(este).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    await user.keyboard('{Home}')
    expect(este).toHaveFocus()
    await user.keyboard('{End}')
    expect(within(dlg).getByRole('tab', { name: 'Vários painéis' })).toHaveFocus()
    expect(
      within(dlg)
        .getAllByRole('tab')
        .every((t) => t.className.includes('alvo')),
    ).toBe(true)
  })

  it('P8-CA-7: a Visão geral abre sem abas e com o botão de gerar habilitado', async () => {
    const { user } = montar('visao-geral', [], { itensTodos: [] })
    const dlg = await abrir(user)
    expect(within(dlg).getByRole('heading', { name: 'Exportar a Visão geral' })).toBeInTheDocument()
    expect(within(dlg).queryByRole('tab')).toBeNull()
    expect(within(dlg).getByRole('button', { name: 'Gerar arquivo' })).toBeEnabled()
  })

  it('P8-CA-8: sem métrica visível no nível: orientação, gerar desabilitado e a aba "Vários painéis" disponível', async () => {
    const todas = itensDoNivel('tatico', []).map((i) => i.chave.split(':')[1]!)
    const { user } = montar('tatico', itensDoNivel('tatico', todas))
    const dlg = await abrir(user)
    expect(within(dlg).getByTestId('exportar-vazio')).toHaveTextContent(
      'Nenhuma métrica visível para exportar. Marque ao menos uma.',
    )
    expect(within(dlg).getByRole('link', { name: 'Preferências' })).toHaveAttribute(
      'href',
      '/preferencias',
    )
    expect(within(dlg).getByRole('button', { name: 'Gerar arquivo' })).toBeDisabled()
    const outra = within(dlg).getByRole('tab', { name: 'Vários painéis' })
    expect(outra).toBeEnabled()
    await user.click(outra)
    expect(within(dlg).queryByTestId('exportar-vazio')).toBeNull()
    expect(within(dlg).getAllByRole('checkbox').length).toBeGreaterThan(0)
  })

  it('P8-CA-9: se a geração falha, mantém a seleção, mostra o erro sem detalhe e deixa tentar de novo', async () => {
    const itens = itensDoNivel('tatico', [])
    const gerar = vi
      .fn()
      .mockRejectedValueOnce(new Error('falha interna 500'))
      .mockResolvedValueOnce(arquivo())
    const { user } = montar('tatico', itens, { gerar })
    const dlg = await abrir(user)
    await user.click(within(dlg).getByRole('button', { name: 'Gerar arquivo' }))
    expect(await within(dlg).findByRole('alert')).toHaveTextContent(
      'Não foi possível gerar o arquivo. Tente de novo.',
    )
    expect(dlg).not.toHaveTextContent('falha interna')
    expect(within(dlg).queryByRole('link', { name: 'Baixar' })).toBeNull()
    expect(marcadas(dlg)).toHaveLength(itens.length)
    await user.click(within(dlg).getByRole('button', { name: 'Gerar arquivo' }))
    expect(await within(dlg).findByRole('link', { name: 'Baixar' })).toBeInTheDocument()
  })

  it('P8-CA-10: o arquivo de "Vários painéis" sai como personalizada e a prévia separa BusinessMap de Acelerato', async () => {
    const { gerar, user } = montar('tatico', itensDoNivel('tatico', []))
    const dlg = await abrir(user)
    await user.click(within(dlg).getByRole('tab', { name: 'Vários painéis' }))
    await user.click(within(dlg).getByRole('checkbox', { name: /S1 .*\(Acelerato\)/ }))
    await user.click(within(dlg).getByRole('checkbox', { name: /O3 .*\(BusinessMap\)/ }))
    const itens = within(within(dlg).getByTestId('exportar-previa'))
      .getAllByRole('listitem')
      .map((l) => l.textContent)
    expect(itens).toEqual(['BusinessMap (1): O3', 'Acelerato (1): S1'])
    await user.click(within(dlg).getByRole('button', { name: 'Gerar arquivo' }))
    expect(gerar.mock.calls[0]?.[1]).toBe('personalizada')
  })

  it('"Este painel" gera com o nível como base', async () => {
    const itens = itensDoNivel('tatico', [])
    const { gerar, user } = montar('tatico', itens)
    const dlg = await abrir(user)
    await user.click(within(dlg).getByRole('button', { name: 'Gerar arquivo' }))
    expect(gerar).toHaveBeenCalledWith(itens, 'tatico')
  })
})
