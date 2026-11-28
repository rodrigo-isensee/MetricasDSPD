import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TEXTO_HORAS_SEM_FONTE } from '@metricas-dspd/contratos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO1 } from './components/CartaoO1'

vi.setConfig({ testTimeout: 45000 })

type Q = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

async function abrirO1(ajuste: (r: Q) => void) {
  renderizarCartao(<CartaoO1 filtros={FILTROS_FLUXO} />, {
    fonte: new FonteAjustada({ O1: ajuste }),
  })
  const c = await screen.findByTestId('metrica-O1')
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
  return c
}

// K-754 (A2 = a, 27/11): horas vazias = não sabemos; o cartão diz que as horas não chegaram, sem número falso.
describe('O1: time sem a fonte de horas (K-754)', () => {
  it('CA-1 e CA-7: mostra o texto do contrato e "Não calculado" no lugar do limite', async () => {
    const c = await abrirO1((r) => {
      r.semFonteHoras = { times: ['Alfa'] }
    })
    const aviso = within(c).getByTestId('o1-aviso-sem-horas')
    expect(aviso).toHaveTextContent(TEXTO_HORAS_SEM_FONTE)
    const linha = within(c).getByTestId('o1-sem-horas-Alfa')
    expect(linha).toHaveTextContent('Alfa')
    expect(linha).toHaveTextContent('Não calculado')
  })

  it('CA-2: o aviso de menos de 2 pessoas não aparece para o time sem horas', async () => {
    const c = await abrirO1((r) => {
      r.semFonteHoras = { times: ['Alfa'] }
      r.avisoPisoTime = { piso: 2, times: ['Alfa'] }
    })
    expect(within(c).queryByTestId('o1-aviso-piso')).toBeNull()
    expect(within(c).getByTestId('o1-aviso-sem-horas')).toBeInTheDocument()
  })

  it('os dois avisos convivem só para times diferentes, cada um com o seu', async () => {
    const c = await abrirO1((r) => {
      r.semFonteHoras = { times: ['Alfa'] }
      r.avisoPisoTime = { piso: 2, times: ['Alfa', 'Beta'] }
    })
    const piso = within(c).getByTestId('o1-aviso-piso')
    expect(piso).toHaveTextContent('a equipe Beta')
    expect(piso).not.toHaveTextContent('Alfa')
  })

  it('CA-3: sem número de limite, zero nem selo para o time sem horas', async () => {
    const c = await abrirO1((r) => {
      r.semFonteHoras = { times: ['Alfa'] }
      r.hoje.limite = 0
      r.porColuna = null
    })
    const linha = within(c).getByTestId('o1-sem-horas-Alfa')
    expect(linha).not.toHaveTextContent(/\d/)
    expect(within(c).getByTestId('o1-wip-hoje')).not.toHaveTextContent(/limite \d/)
  })

  it('a frase de leitura diz não calculado, e não "sem limite definido", para o time sem horas', async () => {
    const c = await abrirO1((r) => {
      r.semFonteHoras = { times: ['Alfa'] }
      r.hoje.limite = 0
      r.porColuna = null
      r.avisoPisoTime = null
    })
    expect(c).toHaveTextContent('Limite não calculado: as horas não chegaram')
    expect(c).not.toHaveTextContent('Sem limite definido')
  })

  it('CA-4: com a lista vazia ou ausente, o cartão fica como antes', async () => {
    const c = await abrirO1((r) => {
      r.semFonteHoras = { times: [] }
    })
    expect(within(c).queryByTestId('o1-aviso-sem-horas')).toBeNull()
    expect(within(c).queryByText('Não calculado')).toBeNull()
  })

  it('CA-5: o aviso tem ícone e texto, sem depender de cor', async () => {
    const c = await abrirO1((r) => {
      r.semFonteHoras = { times: ['Alfa'] }
    })
    const aviso = within(c).getByTestId('o1-aviso-sem-horas')
    expect(aviso.querySelector('svg')).not.toBeNull()
    expect(aviso).not.toHaveClass(/alerta|erro|perigo/)
  })

  it('com vários times, o texto aparece uma vez e cada time tem a sua linha', async () => {
    const c = await abrirO1((r) => {
      r.semFonteHoras = { times: ['Alfa', 'Beta'] }
    })
    expect(within(c).getAllByTestId('o1-aviso-sem-horas')).toHaveLength(1)
    expect(within(c).getByTestId('o1-sem-horas-Alfa')).toBeInTheDocument()
    expect(within(c).getByTestId('o1-sem-horas-Beta')).toBeInTheDocument()
  })
})
