import { render, screen, waitFor } from '@testing-library/react'
import { RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { FiltrosDe, MarcacaoExibicao, MetricaId, ResultadoDe } from '@metricas-dspd/contratos'
import { Provedores } from '@/app/App'
import { criarRoteadorMemoria } from '@/app/router'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { ProvedorExibicao } from '@/features/exibicao'
import { MockFonteExibicao } from '@/features/exibicao/MockFonteExibicao'
import { itensDoNivel } from '@/features/exportar/selecao'
import { fonteDeTeste } from '@/test/helpers'

/** F5 do 122: o Operacional (diária e semanal) monta pelo registro, por lugar e habilitada; a fonte conta as consultas. */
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

const marcacao = (op: {
  lugar?: Record<string, 'painel' | 'complementares'>
  desabilitar?: string[]
}): MarcacaoExibicao => ({
  versao: 2,
  revisao: 1,
  atualizadoEm: '2026-11-28T10:00:00.000Z',
  paineis: { operacional: { lugar: op.lugar ?? {}, desabilitar: op.desabilitar ?? [] } },
})

const idsNaTela = () =>
  Array.from(document.querySelectorAll('[data-testid^="metrica-"]')).map((e) =>
    e.getAttribute('data-testid')!.replace('metrica-', ''),
  )

function montar(url: string, fonte: MockFonteMetricas, exibicao?: MarcacaoExibicao) {
  const pagina = <RouterProvider router={criarRoteadorMemoria([url])} />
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

const DIARIA = '/operacional?cadencia=diaria'
const SEMANAL = '/operacional?cadencia=semanal'
const IDS_DIARIA = ['O2', 'BLOQUEADOS', 'O1']
const IDS_SEMANAL = ['O3', 'O9', 'O4', 'O12', 'O10', 'O7', 'O15', 'O18', 'EI-FL1']

describe('Operacional pelo registro (F5 do 122)', () => {
  it.each([
    [DIARIA, 'O1', IDS_DIARIA],
    [SEMANAL, 'EI-FL1', IDS_SEMANAL],
  ])(
    'sem preferência (e com marcação padrão), mesmos ids na mesma ordem: %s',
    async (url, ultimo, ids) => {
      montar(url, fonteDeTeste)
      await screen.findByTestId(`metrica-${ultimo}`)
      const semProvedor = idsNaTela()
      document.body.innerHTML = ''
      montar(url, fonteDeTeste, marcacao({}))
      await screen.findByTestId(`metrica-${ultimo}`)
      expect(idsNaTela()).toEqual(semProvedor)
      expect(semProvedor.map((i) => i.toUpperCase())).toEqual(ids)
    },
  )

  it('semanal: desabilitada não é montada e a fonte não é consultada para o id dela', async () => {
    const fonte = new FonteContadora()
    montar(SEMANAL, fonte, marcacao({ desabilitar: ['o9', 'o10'] }))
    await screen.findByTestId('metrica-EI-FL1')
    expect(idsNaTela()).toEqual(IDS_SEMANAL.filter((i) => i !== 'O9' && i !== 'O10'))
    expect(fonte.chamadas).not.toContain('O9')
    expect(fonte.chamadas).toContain('O3')
  })

  it('diária: desabilitada não é montada e segue no Pede atenção e na exportação; O2 mantém o bloco O23', async () => {
    const fonte = new FonteContadora()
    montar(DIARIA, fonte, marcacao({ desabilitar: ['o1'] }))
    await screen.findByTestId('metrica-O2')
    await waitFor(() => expect(idsNaTela()).toEqual(['O2', 'BLOQUEADOS']))
    // O1 segue consultado pelo Pede atenção da diária (P2): a consulta do cartão sai, a da faixa fica.
    expect(idsNaTela()).not.toContain('O1')
    expect(itensDoNivel('operacional', []).some((i) => i.chave === 'operacional:o1')).toBe(true)
  })

  it('semanal: desabilitada continua no Pede atenção (consulta própria)', async () => {
    const fonte = new FonteContadora()
    montar(SEMANAL, fonte, marcacao({ desabilitar: ['o3'] }))
    await screen.findByTestId('metrica-EI-FL1')
    expect(idsNaTela()).not.toContain('O3')
    await waitFor(() => expect(fonte.chamadas).toContain('O3'))
  })

  it('movida para os complementares sai do painel; seção sem cartão no painel some', async () => {
    const fonte = new FonteContadora()
    montar(
      SEMANAL,
      fonte,
      marcacao({ lugar: { o4: 'complementares', 'ei-fl1': 'complementares' } }),
    )
    await screen.findByTestId('metrica-O3')
    expect(idsNaTela()).not.toContain('O4')
    expect(idsNaTela()).not.toContain('EI-FL1')
    expect(document.getElementById('fluxo')).toBeNull()
    expect(document.getElementById('espera-invisivel')).toBeNull()
  })
})
