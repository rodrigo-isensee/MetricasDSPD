import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { AreaEmpilhada, SerieLinhas } from '@/components/charts'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { AvisoCriterio } from '@/components/ui'
import { SerieMensal } from '@/features/operacional/resumo/SerieMensal'
import { CartaoO20 } from '@/features/complementares/operacionais'
import { COMUM, FILTROS_FLUXO, FonteFixa } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { marcacoesVisiveis, marcasCriterioLigadas } from './marcasCriterio'

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))
afterEach(() => vi.unstubAllEnvs())

const pontos = [
  { x: '2026-09-01', valores: { a: 3 } },
  { x: '2026-09-08', valores: { a: 4 } },
]
const series = [{ chave: 'a', rotulo: 'Em andamento' }]
const marcacoes = [{ id: 'a', data: '2026-09-08', descricao: 'Novo critério' }]

function area() {
  return render(
    <AreaEmpilhada
      pontos={pontos}
      series={series}
      formatarX={(x) => x.slice(5)}
      unidade="itens"
      descricao="Fluxo"
      marcacoes={marcacoes}
    />,
  )
}
function linhas() {
  return render(
    <SerieLinhas
      pontos={pontos}
      series={series}
      formatarX={(x) => x.slice(5)}
      unidade="itens"
      descricao="Linhas"
      marcacoes={marcacoes}
    />,
  )
}
function aviso() {
  return render(
    <MemoryRouter>
      <AvisoCriterio marcacoes={marcacoes} />
    </MemoryRouter>,
  )
}

function mensal() {
  return render(
    <SerieMensal
      id="t"
      titulo="Título"
      unidade="dias úteis"
      forma="linha"
      pontos={[
        { mes: '2026-08', valor: 8, n: 30, texto: '8 dias úteis' },
        { mes: '2026-09', valor: 9, n: 30, texto: '9 dias úteis' },
      ]}
      marcacoes={marcacoes}
      frase="Frase."
      colunaValor="Valor"
    />,
  )
}
async function cartaoO20() {
  const dto = {
    ...COMUM,
    base: { ...COMUM.base, n: 30, unidade: 'itens' },
    agrupamento: 'papel',
    faixas: [{ chave: 'backlog', rotulo: 'Backlog', ordem: 0, tipoColuna: 'fila' }],
    dias: [{ dia: '2026-10-01', contagens: [5], emProgresso: 5 }],
    destaque: null,
    mudancasCriterio: [{ id: 'v2', data: '2026-10-02', descricao: 'Novo critério de início' }],
  }
  renderizarCartao(<CartaoO20 filtros={FILTROS_FLUXO} />, {
    fonte: new FonteFixa({ O20: dto }),
  })
  const el = await screen.findByTestId('metrica-O20')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

describe('chave VITE_MARCAS_CRITERIO (decisão 42a)', () => {
  it('sem a variável, as marcas ficam desligadas (padrão)', () => {
    expect(marcasCriterioLigadas()).toBe(false)
    expect(marcacoesVisiveis(marcacoes)).toHaveLength(0)
    expect(area().container.querySelectorAll('.marca-criterio')).toHaveLength(0)
    mensal()
    expect(screen.queryByTestId('marcador-criterio')).toBeNull()
  })

  it('ligada: as marcas e o aviso aparecem', () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    expect(marcasCriterioLigadas()).toBe(true)
    expect(area().container.querySelectorAll('.marca-criterio')).toHaveLength(1)
    expect(linhas().container.textContent).toContain('Mudança de critério em')
    aviso()
    expect(screen.getByTestId('aviso-criterio')).toBeInTheDocument()
    mensal()
    expect(screen.getAllByTestId('marcador-criterio').length).toBeGreaterThan(0)
  })

  it('desligada: nenhuma marca nem aviso de critério aparece', () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'desligada')
    expect(marcasCriterioLigadas()).toBe(false)
    expect(marcacoesVisiveis(marcacoes)).toHaveLength(0)
    expect(area().container.querySelectorAll('.marca-criterio')).toHaveLength(0)
    expect(linhas().container.textContent).not.toContain('Mudança de critério')
    aviso()
    expect(screen.queryByTestId('aviso-criterio')).toBeNull()
    mensal()
    expect(screen.queryByTestId('marcador-criterio')).toBeNull()
  })

  it('lista de mudanças do cartão (Marcacoes): escondida sem a chave, visível com ela', async () => {
    const sem = await cartaoO20()
    expect(within(sem).queryByTestId('marcacoes-criterio')).toBeNull()
    cleanup()
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const com = await cartaoO20()
    expect(within(com).getByTestId('marcacoes-criterio')).toHaveTextContent('Novo critério')
  })
})
