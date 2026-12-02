// E1.773 (P5 Tático A): busca nas tabelas do Tático (T1, T4, T5, T7, T9), decisões P1 a P5 do dono.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoT1 } from './components/CartaoT1'
import { CartaoT4 } from './components/CartaoT4'
import { CartaoT5 } from './components/CartaoT5'
import { CartaoT7 } from './components/CartaoT7'
import { CartaoT9 } from './components/CartaoT9'

const pronto = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const primeiraColuna = (tabela: HTMLElement) =>
  within(tabela)
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getByRole('rowheader').textContent)

const frentes = (x: { idades: Record<string, unknown>[] }) => {
  const modelo = x.idades[0] as Record<string, unknown>
  x.idades = [30, 9, 20, 10, 5, 12, 8, 15, 11, 6, 40, 3].map((idade, i) => ({
    ...modelo,
    titulo: `Frente ${String(i).padStart(2, '0')}`,
    idadeDiasUteis: idade,
  }))
}

describe('E1.773: busca nas tabelas do Tático A', () => {
  it('T7: com 12 frentes aparece o campo; filtra, mostra a contagem e limpa', async () => {
    const u = userEvent.setup()
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: frentes }),
    })
    const el = await pronto('T7')
    const campo = within(el).getByRole('searchbox', { name: /Buscar nesta tabela/ })
    await u.type(campo, 'frente 07')
    const tabela = within(el).getByRole('region', { name: /Frentes abertas/ })
    await waitFor(() => expect(primeiraColuna(tabela)).toEqual(['Frente 07']))
    await u.click(within(el).getByRole('button', { name: 'Limpar busca' }))
    await waitFor(() => expect(primeiraColuna(tabela)).toHaveLength(12))
  })

  it('T7: a ordem escolhida segue valendo sobre o resultado da busca (CA-7)', async () => {
    const u = userEvent.setup()
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: frentes }),
    })
    const el = await pronto('T7')
    const tabela = within(el).getByRole('region', { name: /Frentes abertas/ })
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Idade' }))
    await u.type(within(el).getByRole('searchbox', { name: /Buscar nesta tabela/ }), 'frente 0')
    // "0" sai de 'Frente 11' (idade 3): sobram 11 linhas, ainda da menor idade para a maior.
    await waitFor(() => expect(primeiraColuna(tabela)).toHaveLength(11))
    expect(primeiraColuna(tabela).slice(0, 3)).toEqual(['Frente 04', 'Frente 09', 'Frente 06'])
  })

  it('T1 (decomposição, ordem fixa) e T4 (poucas linhas) ficam sem o campo (decisão P2)', async () => {
    renderizarCartao(<CartaoT1 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({}),
    })
    const t1 = await pronto('T1')
    expect(within(t1).queryByRole('searchbox')).toBeNull()
  })

  it('T4: tabela de poucas prioridades não ganha o campo (até 5 linhas)', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({}),
    })
    const t4 = await pronto('T4')
    expect(within(t4).queryByRole('searchbox')).toBeNull()
  })

  it('T4: com 6 prioridades aparece o campo e filtra pelo texto da prioridade', async () => {
    const u = userEvent.setup()
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T4: (x: { classes: Record<string, unknown>[] }) => {
          const modelo = x.classes[0] as Record<string, unknown>
          x.classes = ['Alfa', 'Beta', 'Gama', 'Delta', 'Epsilon', 'Zeta'].map((classe) => ({
            ...modelo,
            classe,
          }))
        },
      }),
    })
    const el = await pronto('T4')
    const tabela = within(el).getByRole('region', { name: /Demanda × capacidade/ })
    await u.type(within(el).getByRole('searchbox', { name: /Buscar nesta tabela/ }), 'gama')
    await waitFor(() => expect(within(tabela).getAllByRole('row')).toHaveLength(2))
    expect(within(tabela).getByText('Gama')).toBeInTheDocument()
  })

  it('T5: com 6 grupos aparece o campo, filtra, e a busca volta limpa ao trocar de aba', async () => {
    const u = userEvent.setup()
    const grupos = (x: {
      porSistema: Record<string, unknown>[]
      porArea: Record<string, unknown>[]
    }) => {
      const modelo = x.porSistema[0] as Record<string, unknown>
      const cria = (p: string) =>
        ['Um', 'Dois', 'Tres', 'Quatro', 'Cinco', 'Seis'].map((n, i) => ({
          ...modelo,
          id: `${p}${i}`,
          nome: `${p} ${n}`,
        }))
      x.porSistema = cria('Sis')
      x.porArea = cria('Area')
    }
    renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T5: grupos }),
    })
    const el = await pronto('T5')
    const campo = () => within(el).getByRole('searchbox', { name: /Buscar nesta tabela/ })
    await u.type(campo(), 'sis tres')
    const tabela = () => within(el).getByRole('region', { name: /Volume e parcela de falha/ })
    await waitFor(() => expect(primeiraColuna(tabela())).toEqual(['Sis Tres']))
    await u.click(within(el).getByRole('tab', { name: 'Por área' }))
    await waitFor(() => expect(primeiraColuna(tabela())).toHaveLength(6))
    expect(campo()).toHaveValue('')
  })

  it('T9: com 6 projetos aparece o campo e filtra pelo texto do projeto', async () => {
    const u = userEvent.setup()
    renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T9: (x: { projetos: Record<string, unknown>[] }) => {
          const modelo = x.projetos[0] as Record<string, unknown>
          x.projetos = ['Aurora', 'Boreal', 'Cometa', 'Duna', 'Eco', 'Farol'].map((nome, i) => ({
            ...modelo,
            id: `p${i}`,
            projeto: nome,
            nome,
            titulo: nome,
          }))
        },
      }),
    })
    const el = await pronto('T9')
    await u.type(within(el).getByRole('searchbox', { name: /Buscar nesta tabela/ }), 'cometa')
    const tabela = within(el).getByRole('region', { name: /Avanço real e escopo/ })
    await waitFor(() => expect(within(tabela).getAllByRole('row')).toHaveLength(2))
  })
})
