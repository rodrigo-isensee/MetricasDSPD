import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PreferenciasPainel } from '@/components/ui/PreferenciasPainel'
import { AvisosCriterioOcultas } from './AvisosCriterioOcultas'

const versoes = vi.hoisted(() => ({ lista: [] as unknown[] }))
vi.mock('@/data', () => ({ useCriterios: () => ({ data: versoes.lista }) }))

const O9 = { id: 'o9', codigo: 'O9', rotulo: 'Relógios', metricas: ['O9', 'O9b'] }
const T5 = { id: 't5', codigo: 'T5', rotulo: 'Falha', metricas: ['T5'] }

function v(id: string, data: string, afeta: string[]) {
  return { id, data, descricao: 'd', afeta }
}

function pintar(cartoes: unknown[], mostrar = vi.fn()) {
  const p = { cartoes, ocultos: new Set(['o9', 't5']), mostrar } as unknown as PreferenciasPainel
  render(<AvisosCriterioOcultas p={p} />)
  return mostrar
}

afterEach(() => {
  vi.unstubAllEnvs()
  versoes.lista = []
})

describe('D1: um aviso por cartão oculto', () => {
  it('CA-1 e CA-5: uma versão, texto de 1 versão e botão que mostra o cartão', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    versoes.lista = [v('a', '2026-03-12', ['O9'])]
    const mostrar = pintar([O9])
    expect(screen.getByRole('note')).toHaveTextContent(
      'Critério alterado em Relógios (O9) (oculta) em 12/03/2026.',
    )
    const botao = screen.getByRole('button', { name: 'Mostrar Relógios (O9) nesta visita' })
    await userEvent.setup().click(botao)
    expect(mostrar).toHaveBeenCalledWith('o9')
  })

  it('CA-2: duas versões, um aviso, datas em ordem crescente, um botão', () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    versoes.lista = [v('b', '2026-05-02', ['O9']), v('a', '2026-03-12', ['O9'])]
    pintar([O9])
    expect(screen.getAllByRole('note')).toHaveLength(1)
    expect(screen.getByRole('note')).toHaveTextContent(
      'Critério alterado 2 vezes em Relógios (O9) (oculta): em 12/03/2026 e em 02/05/2026.',
    )
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('CA-2: três versões', () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    versoes.lista = [
      v('c', '2026-07-18', ['O9']),
      v('a', '2026-03-12', ['O9']),
      v('b', '2026-05-02', ['O9']),
    ]
    pintar([O9])
    expect(screen.getAllByRole('note')).toHaveLength(1)
    expect(screen.getByRole('note')).toHaveTextContent(
      'Critério alterado 3 vezes em Relógios (O9) (oculta): em 12/03/2026, 02/05/2026 e 18/07/2026.',
    )
  })

  it('CA-3: quatro ou mais versões, contagem e só a última data', () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    versoes.lista = ['01', '02', '03', '04'].map((m) => v(`x${m}`, `2026-${m}-10`, ['O9']))
    pintar([O9])
    expect(screen.getByRole('note')).toHaveTextContent(
      'Critério alterado 4 vezes em Relógios (O9) (oculta); a última em 10/04/2026.',
    )
  })

  it('CA-4: a mesma versão em duas métricas do cartão conta uma vez', () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    versoes.lista = [v('a', '2026-03-12', ['O9', 'O9b'])]
    pintar([O9])
    expect(screen.getByRole('note')).toHaveTextContent(
      'Critério alterado em Relógios (O9) (oculta) em 12/03/2026.',
    )
  })

  it('CA-6: dois cartões ocultos afetados mostram dois avisos', () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    versoes.lista = [v('a', '2026-03-12', ['O9', 'T5'])]
    pintar([O9, T5])
    const notas = screen.getAllByRole('note')
    expect(notas).toHaveLength(2)
    expect(
      within(notas[1] as HTMLElement).getByRole('button', {
        name: 'Mostrar Falha (T5) nesta visita',
      }),
    ).toBeInTheDocument()
  })
})
