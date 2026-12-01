import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { gerarCapacidadeMock } from '@metricas-dspd/mock'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Provedores } from '@/app/App'
import { fonteDeTeste } from '@/test/helpers'
import { nomeDoCsv } from './BotoesExportar'
import CapacidadePage from './CapacidadePage'

const HOJE = '2026-11-15T12:00:00-03:00'

function montar(comDados: boolean, url = '/tatico/capacidade') {
  return render(
    <Provedores fonte={fonteDeTeste}>
      <MemoryRouter initialEntries={[url]}>
        {comDados ? (
          <CapacidadePage estado="vazio" dados={gerarCapacidadeMock({ hoje: HOJE })} />
        ) : (
          <CapacidadePage estado="vazio" />
        )}
      </MemoryRouter>
    </Provedores>,
  )
}

const { createObjectURL, revokeObjectURL } = URL

afterEach(() => {
  vi.restoreAllMocks()
  URL.createObjectURL = createObjectURL
  URL.revokeObjectURL = revokeObjectURL
  vi.useRealTimers()
})

describe('119 F5b: botões de CSV da aba Capacidade (E1.91)', () => {
  it('sem dados não há botão de exportar', () => {
    montar(false)
    expect(screen.queryByRole('button', { name: /exportar/i })).not.toBeInTheDocument()
  })

  it('com dados há os dois botões, com o aviso de que a lista não é controle de ponto', () => {
    montar(true)
    expect(screen.getByRole('button', { name: 'Exportar indicadores CSV' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Baixar lista por pessoa (CSV)' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('botoes-exportar')).toHaveTextContent('não é controle de ponto')
    expect(screen.getByTestId('botoes-exportar')).toHaveTextContent(
      'Contém nomes reais; não circule fora da gestão.',
    )
  })

  it('com a lista de pessoas vazia o botão da lista fica desabilitado, com texto de apoio', () => {
    const dados = gerarCapacidadeMock({ hoje: HOJE })
    dados.businessmap.capacidade.pessoas = []
    render(
      <Provedores fonte={fonteDeTeste}>
        <MemoryRouter initialEntries={['/tatico/capacidade']}>
          <CapacidadePage estado="vazio" dados={dados} />
        </MemoryRouter>
      </Provedores>,
    )
    expect(screen.getByRole('button', { name: 'Baixar lista por pessoa (CSV)' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Exportar indicadores CSV' })).toBeEnabled()
    expect(screen.getByTestId('botoes-exportar')).toHaveTextContent('Sem pessoas no recorte')
  })

  it('o botão da lista é ligado ao texto de apoio: o motivo quando desabilitado, o aviso quando habilitado', () => {
    const { unmount } = montar(true)
    const habilitado = screen.getByRole('button', { name: 'Baixar lista por pessoa (CSV)' })
    expect(habilitado).toHaveAccessibleDescription(/Contém nomes reais; não circule fora da gestão/)
    unmount()
    const dados = gerarCapacidadeMock({ hoje: HOJE })
    dados.businessmap.capacidade.pessoas = []
    render(
      <Provedores fonte={fonteDeTeste}>
        <MemoryRouter initialEntries={['/tatico/capacidade']}>
          <CapacidadePage estado="vazio" dados={dados} />
        </MemoryRouter>
      </Provedores>,
    )
    expect(
      screen.getByRole('button', { name: 'Baixar lista por pessoa (CSV)' }),
    ).toHaveAccessibleDescription('Sem pessoas no recorte: não há lista por pessoa para baixar.')
  })

  it('ao baixar a lista por pessoa anuncia que ela contém nomes reais; o outro botão não anuncia', () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    URL.createObjectURL = vi.fn(() => 'blob:x')
    URL.revokeObjectURL = vi.fn()
    montar(true)
    const aviso = screen.getByTestId('aviso-ao-baixar')
    expect(aviso).toBeEmptyDOMElement()
    fireEvent.click(screen.getByRole('button', { name: 'Exportar indicadores CSV' }))
    expect(aviso).toBeEmptyDOMElement()
    fireEvent.click(screen.getByRole('button', { name: 'Baixar lista por pessoa (CSV)' }))
    expect(aviso).toHaveTextContent('Contém nomes reais; não circule fora da gestão.')
  })

  it('cada botão baixa o seu arquivo, com mês e recorte no nome', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] })
    const blobs: Blob[] = []
    URL.createObjectURL = vi.fn((b: Blob | MediaSource) => (blobs.push(b as Blob), 'blob:x'))
    const revogar = vi.fn()
    URL.revokeObjectURL = revogar
    const nomes: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      nomes.push(this.download)
    })
    montar(true, '/tatico/capacidade?mes=2026-10')
    fireEvent.click(screen.getByRole('button', { name: 'Exportar indicadores CSV' }))
    fireEvent.click(screen.getByRole('button', { name: 'Baixar lista por pessoa (CSV)' }))
    expect(nomes).toEqual(['indicadores_2026-10_todas.csv', 'pessoas_2026-10_todas.csv'])
    expect(revogar).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(revogar).toHaveBeenCalledTimes(2)
    vi.useRealTimers()
    const [indicadores, pessoas] = await Promise.all(blobs.map((b) => b.text()))
    expect(indicadores).toContain('Indicador')
    expect(pessoas).toContain('Aviso de amostra')
  })

  it('o recorte no nome do arquivo não carrega espaço nem barra', () => {
    expect(nomeDoCsv('indicadores', '2026-10', 'time a/b')).toBe('indicadores_2026-10_time-a-b.csv')
  })

  it('o mês vindo da URL também é saneado no nome do arquivo', () => {
    expect(nomeDoCsv('pessoas', '../2026 10', 'todas')).toBe('pessoas_-2026-10_todas.csv')
  })
})
