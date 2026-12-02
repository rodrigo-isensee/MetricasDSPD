import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { MetricaId } from '@metricas-dspd/contratos'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoS9, CartaoS11, CartaoS12 } from '@/features/complementares/sustentacao'
import { ComposicaoSust } from '@/features/espera-invisivel/components/CartaoEI'
import { CartaoS5 } from './components/CartaoS5'

vi.setConfig({ testTimeout: 45000 })

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

async function abrir(codigo: MetricaId, ui: React.ReactElement, ajuste: (r: Qualquer) => void) {
  renderizarCartao(ui, { fonte: new FonteAjustada({ [codigo]: ajuste }) })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

const buscar = async (el: HTMLElement, texto: string) =>
  userEvent.type(within(el).getByRole('searchbox', { name: /Buscar nesta tabela/ }), texto)

describe('E1.787 P10 Sustentação B: busca nas tabelas', () => {
  it('S9: filtra pelo nome do motivo', async () => {
    const el = await abrir('S9', <CartaoS9 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      const base = r.porMotivo[0] as Qualquer
      r.porMotivo = ['Cliente', 'Fornecedor', 'Regulador', 'Peça', 'Terceiro', 'Outro setor'].map(
        (motivo) => ({ ...base, motivo }),
      )
    })
    const tabela = within(el).getByTestId('tabela-S9')
    await buscar(el, 'fornec')
    await waitFor(() => expect(within(tabela).getAllByRole('row')).toHaveLength(2))
    expect(within(tabela).getByText('Fornecedor')).toBeInTheDocument()
  })

  it('S11: com 6 grupos o campo aparece e filtra só aquela tabela', async () => {
    const el = await abrir('S11', <CartaoS11 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      const base = r.porGrupo[0] as Qualquer
      r.porGrupo = ['Contorno', 'Urgente', 'Rotina', 'Crítico', 'Interno', 'Externo'].map(
        (grupo) => ({ ...base, grupo }),
      )
    })
    const tabela = within(el).getByTestId('tabela-S11')
    await buscar(el, 'encerrados')
    await waitFor(() => expect(within(tabela).getAllByRole('row')).toHaveLength(2))
    expect(within(tabela).getByText('Encerrados por contorno')).toBeInTheDocument()
  })

  it('S12: filtra os sistemas pelo nome', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      const base = r.reincidencia[0] as Qualquer
      r.campoDisponivel = true
      r.reincidencia = ['ERP', 'CRM', 'Portal', 'Fatura', 'Rede', 'Telefonia'].map((sistema) => ({
        ...base,
        sistema,
      }))
    })
    const tabela = within(el).getByTestId('tabela-S12-reincidencia')
    await buscar(el, 'portal')
    await waitFor(() => expect(within(tabela).getAllByRole('row')).toHaveLength(2))
    expect(within(tabela).getByText('Portal')).toBeInTheDocument()
  })

  it('S8 (série por mês, ordem fixa) não tem campo de busca', async () => {
    const { CartaoS8 } = await import('@/features/complementares/sustentacao')
    const el = await abrir('S8', <CartaoS8 filtros={FILTROS_SUSTENTACAO} />, () => undefined)
    expect(within(el).queryByRole('searchbox')).toBeNull()
  })

  it('S5: o campo aparece com 6 ou mais motivos e filtra pela tabela de motivos', async () => {
    const el = await abrir('S5', <CartaoS5 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      const base = r.motivos[0] as Qualquer
      r.motivos = ['Dúvida', 'Erro', 'Acesso', 'Lentidão', 'Cadastro', 'Relatório'].map(
        (motivo) => ({ ...base, motivo }),
      )
    })
    const tabela = within(el).getByTestId('tabela-S5-detalhe')
    await buscar(el, 'lentidao')
    await waitFor(() => expect(within(tabela).getAllByRole('row')).toHaveLength(2))
  })

  it('Composição da EI: abaixo de 6 linhas sem campo; com etapas não decididas, o campo filtra', async () => {
    const c = {
      chamados: 120,
      semEtapas: 3,
      filaInicial: { chamados: 100, horasUteis: 40.5 },
      finais: { chamados: 110, horasUteis: 12 },
      naoDecididas: {
        chamados: 30,
        horasUteis: 75.25,
        etapas: [] as { etapa: string; chamados: number; horasUteis: number }[],
      },
    }
    const { unmount } = render(<ComposicaoSust c={c} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
    unmount()
    c.naoDecididas.etapas = [
      { etapa: 'Aprovação', chamados: 20, horasUteis: 50 },
      { etapa: 'Data Acordada', chamados: 10, horasUteis: 25.25 },
    ]
    render(<ComposicaoSust c={c} />)
    await userEvent.type(screen.getByRole('searchbox', { name: /Buscar nesta tabela/ }), 'acordada')
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2))
    expect(screen.getByRole('rowheader', { name: /Data Acordada/ })).toBeInTheDocument()
  })
})
