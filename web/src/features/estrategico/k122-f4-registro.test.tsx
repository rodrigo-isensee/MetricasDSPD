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

/** F4 do 122: a seção do Estratégico monta pelo registro, por lugar e habilitada; a fonte conta as consultas. */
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

const marcacao = (estrategico: {
  lugar?: Record<string, 'painel' | 'complementares'>
  desabilitar?: string[]
}): MarcacaoExibicao => ({
  versao: 2,
  revisao: 1,
  atualizadoEm: '2026-11-28T10:00:00.000Z',
  paineis: {
    estrategico: { lugar: estrategico.lugar ?? {}, desabilitar: estrategico.desabilitar ?? [] },
  },
})

const idsNaTela = () =>
  Array.from(document.querySelectorAll('[data-testid^="metrica-"]')).map((e) =>
    e.getAttribute('data-testid')!.replace('metrica-', ''),
  )

function montar(fonte: MockFonteMetricas, exibicao?: MarcacaoExibicao) {
  const roteador = criarRoteadorMemoria(['/estrategico'])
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

const DE_HOJE = ['E1', 'E2', 'E3', 'EI-FL3']

describe('Estratégico pelo registro (F4 do 122)', () => {
  it('sem preferência, os mesmos cartões na mesma ordem de hoje (sem provedor e com marcação padrão)', async () => {
    montar(fonteDeTeste)
    await screen.findByTestId('metrica-EI-FL3')
    expect(idsNaTela()).toEqual(DE_HOJE)
    document.body.innerHTML = ''
    montar(fonteDeTeste, marcacao({}))
    await screen.findByTestId('metrica-EI-FL3')
    expect(idsNaTela()).toEqual(DE_HOJE)
  })

  it('desabilitada não é montada e a fonte não é consultada para o id dela; as outras seguem', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ desabilitar: ['e1'] }))
    await screen.findByTestId('metrica-EI-FL3')
    expect(idsNaTela()).toEqual(DE_HOJE.filter((i) => i !== 'E1'))
    expect(fonte.chamadas).not.toContain('E1')
    expect(fonte.chamadas).toContain('E2')
  })

  it('desabilitada continua no Pede atenção (consulta do E3) e na exportação do painel', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ desabilitar: ['e3'] }))
    await screen.findByTestId('metrica-EI-FL3')
    expect(idsNaTela()).not.toContain('E3')
    await waitFor(() => expect(fonte.chamadas).toContain('E3'))
    expect(itensDoNivel('estrategico', []).some((i) => i.chave === 'estrategico:e3')).toBe(true)
  })

  it('mudou de lugar para os complementares: sai do painel; seção sem nenhum cartão no painel some', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ lugar: { 'ei-fl3': 'complementares', e1: 'complementares' } }))
    await screen.findByTestId('metrica-E2')
    expect(idsNaTela()).toEqual(['E2', 'E3'])
    expect(fonte.chamadas).not.toContain('E1')
    expect(screen.queryByText(/Quanto do tempo do solicitante/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Quanto tempo leva/)).not.toBeInTheDocument()
  })
})
