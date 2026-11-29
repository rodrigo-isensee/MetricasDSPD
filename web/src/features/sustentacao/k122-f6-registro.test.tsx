import { render, screen, waitFor } from '@testing-library/react'
import { RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { FiltrosDe, MetricaId, ResultadoDe } from '@metricas-dspd/contratos'
import { Provedores } from '@/app/App'
import { criarRoteadorMemoria } from '@/app/router'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { ProvedorExibicao } from '@/features/exibicao'
import { MockFonteExibicao } from '@/features/exibicao/MockFonteExibicao'
import { itensDoNivel } from '@/features/exportar/selecao'
import { fonteDeTeste } from '@/test/helpers'
import type { MarcacaoExibicao } from '@metricas-dspd/contratos'

/** F6 do 122: as seções da Sustentação montam pelo registro, por lugar e habilitada; a fonte conta as consultas. */
class FonteContadora extends MockFonteMetricas {
  readonly chamadas: MetricaId[] = []
  constructor() {
    super({ latenciaMs: 0 })
  }
  override async obter<K extends MetricaId>(id: K, filtros: FiltrosDe<K>): Promise<ResultadoDe<K>> {
    this.chamadas.push(id)
    return super.obter(id, filtros)
  }
}

const marcacao = (sustentacao: {
  lugar?: Record<string, 'painel' | 'complementares'>
  desabilitar?: string[]
}): MarcacaoExibicao => ({
  versao: 2,
  revisao: 1,
  atualizadoEm: '2026-11-28T10:00:00.000Z',
  paineis: {
    sustentacao: { lugar: sustentacao.lugar ?? {}, desabilitar: sustentacao.desabilitar ?? [] },
  },
})

const NUCLEO = ['S2', 'S1', 'S3', 'S4', 'S5', 'S6', 'S7', 'EI-SUST', 'PV1']

const idsNaTela = () =>
  Array.from(document.querySelectorAll('[data-testid^="metrica-"]'))
    .map((e) => e.getAttribute('data-testid')!.replace('metrica-', ''))
    .filter((i) => NUCLEO.includes(i))

function montar(fonte: MockFonteMetricas, exibicao?: MarcacaoExibicao) {
  const roteador = criarRoteadorMemoria(['/sustentacao'])
  const pagina = <RouterProvider router={roteador} />
  return render(
    <Provedores fonte={fonte}>
      {exibicao ? (
        <ProvedorExibicao
          fonte={new MockFonteExibicao(exibicao)}
          armazenamento={{ getItem: () => null, setItem: () => undefined }}
        >
          {pagina}
        </ProvedorExibicao>
      ) : (
        pagina
      )}
    </Provedores>,
  )
}

describe('Sustentação pelo registro (F6 do 122)', () => {
  it('sem preferência, os mesmos cartões na mesma ordem de hoje (sem provedor e com marcação padrão)', async () => {
    montar(fonteDeTeste)
    await screen.findByTestId('metrica-PV1')
    expect(idsNaTela()).toEqual(NUCLEO)
    document.body.innerHTML = ''
    montar(fonteDeTeste, marcacao({}))
    await screen.findByTestId('metrica-PV1')
    expect(idsNaTela()).toEqual(NUCLEO)
  })

  it('desabilitada não é montada e a fonte não é consultada para o id dela; as outras seguem', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ desabilitar: ['s4'] }))
    await screen.findByTestId('metrica-PV1')
    expect(idsNaTela()).toEqual(NUCLEO.filter((i) => i !== 'S4'))
    expect(fonte.chamadas).not.toContain('S4')
    expect(fonte.chamadas).toContain('S3')
  })

  it('desabilitada continua no Pede atenção (consulta do S2) e na exportação do painel', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ desabilitar: ['s2'] }))
    await screen.findByTestId('metrica-PV1')
    expect(idsNaTela()).not.toContain('S2')
    await waitFor(() => expect(fonte.chamadas).toContain('S2'))
    expect(itensDoNivel('sustentacao', []).some((i) => i.chave === 'sustentacao:s2')).toBe(true)
  })

  it('mudou de lugar para os complementares: sai do painel; seção sem nenhum cartão no painel some', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ lugar: { ['ei-sust']: 'complementares', pv1: 'complementares' } }))
    await screen.findByTestId('metrica-S7')
    expect(idsNaTela()).toEqual(['S2', 'S1', 'S3', 'S4', 'S5', 'S6', 'S7'])
    expect(fonte.chamadas).not.toContain('EI-SUST')
    expect(screen.queryByText(/Quanto do tempo do chamado/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Percepção de valor · pesquisa trimestral/)).not.toBeInTheDocument()
  })
})
