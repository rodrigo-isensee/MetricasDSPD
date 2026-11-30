import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

/** F3 do 122 (piloto): a seção do Tático monta pelo registro, por lugar e habilitada; a fonte conta as consultas. */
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

const marcacao = (tatico: {
  lugar?: Record<string, 'painel' | 'complementares'>
  desabilitar?: string[]
}): MarcacaoExibicao => ({
  versao: 2,
  revisao: 1,
  atualizadoEm: '2026-11-28T10:00:00.000Z',
  paineis: { tatico: { lugar: tatico.lugar ?? {}, desabilitar: tatico.desabilitar ?? [] } },
})

const idsNaTela = () =>
  Array.from(document.querySelectorAll('[data-testid^="metrica-"]')).map((e) =>
    e.getAttribute('data-testid')!.replace('metrica-', ''),
  )

function montar(fonte: MockFonteMetricas, exibicao?: MarcacaoExibicao) {
  const roteador = criarRoteadorMemoria(['/tatico'])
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

const DE_HOJE = ['T2', 'T1', 'T5', 'T4', 'T3', 'T9', 'T7', 'EI-FL2']

describe('Tático pelo registro (F3 do 122)', () => {
  it('sem preferência, os mesmos cartões na mesma ordem de hoje (sem provedor e com marcação padrão)', async () => {
    montar(fonteDeTeste)
    await screen.findByTestId('metrica-EI-FL2')
    expect(idsNaTela()).toEqual(DE_HOJE)
    document.body.innerHTML = ''
    montar(fonteDeTeste, marcacao({}))
    await screen.findByTestId('metrica-EI-FL2')
    expect(idsNaTela()).toEqual(DE_HOJE)
  })

  it('desabilitada não é montada e a fonte não é consultada para o id dela; as outras seguem', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ desabilitar: ['t1'] }))
    await screen.findByTestId('metrica-EI-FL2')
    expect(idsNaTela()).toEqual(DE_HOJE.filter((i) => i !== 'T1'))
    expect(fonte.chamadas).not.toContain('T1')
    expect(fonte.chamadas).toContain('T2')
  })

  it('desabilitada continua no Pede atenção (consulta do T4) e na exportação do painel', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ desabilitar: ['t4'] }))
    await screen.findByTestId('metrica-EI-FL2')
    expect(idsNaTela()).not.toContain('T4')
    await waitFor(() => expect(fonte.chamadas).toContain('T4'))
    expect(itensDoNivel('tatico', []).some((i) => i.chave === 'tatico:t4')).toBe(true)
  })

  it('mudou de lugar para os complementares: sai do painel e aparece em Métricas complementares (F7a); seção sem nenhum cartão no painel some', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ lugar: { 'ei-fl2': 'complementares', t5: 'complementares' } }))
    await screen.findByTestId('metrica-T2')
    expect(idsNaTela()).toEqual(['T2', 'T1', 'T4', 'T3', 'T9', 'T7'])
    // Fechada, a seção não consulta: a métrica só pede dados quando a pessoa abre (carga sob demanda).
    expect(fonte.chamadas).not.toContain('T5')
    expect(screen.queryByText(/Quanto do tempo do solicitante/)).not.toBeInTheDocument()
    await userEvent.click(within(screen.getByTestId('mais-metricas')).getByText(/Mais métricas/))
    expect(await screen.findByTestId('metrica-T5')).toBeInTheDocument()
    expect(idsNaTela()).toContain('EI-FL2')
    expect(fonte.chamadas).toContain('T5')
  })
})
