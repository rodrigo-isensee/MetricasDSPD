import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Dominio, EstadoColeta } from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { renderizarApp } from '@/test/helpers'

type Fora = EstadoColeta['foraDoRecorte']

class FonteComFora extends MockFonteMetricas {
  private readonly fora: Fora | undefined
  constructor(fora: Fora | undefined) {
    super({ latenciaMs: 0 })
    this.fora = fora
  }
  override async estadoColeta(dominio: Dominio): Promise<EstadoColeta> {
    const base = await super.estadoColeta(dominio)
    if (this.fora === undefined) {
      const { foraDoRecorte: _f, ...sem } = base
      return sem as EstadoColeta
    }
    return { ...base, foraDoRecorte: this.fora }
  }
}

async function abrir(fora: Fora | undefined) {
  renderizarApp('/sustentacao', new FonteComFora(fora))
  await screen.findByTestId('recorte-sustentacao')
}

describe('aviso dos chamados fora do recorte (K-598, decisão 8a)', () => {
  it('com o número: diz quantos ficaram fora, o que são e quando foram medidos, para leitor de tela', async () => {
    await abrir({ chamados: 628, medidoEm: '2026-11-24T10:00:00-03:00' })
    const aviso = await screen.findByRole('note')
    expect(aviso).toHaveTextContent(
      'Fora do recorte: 628 chamados com categoria de incidente das equipes do DSPD estão em outras organizações e não entram nos números desta aba. Medido em 24/11/2026.',
    )
    expect(aviso).toBe(screen.getByTestId('aviso-fora-do-recorte'))
  })

  it('singular com 1 chamado', async () => {
    await abrir({ chamados: 1, medidoEm: '2026-11-24T10:00:00-03:00' })
    expect(await screen.findByRole('note')).toHaveTextContent(
      'Fora do recorte: 1 chamado com categoria de incidente das equipes do DSPD está em outras organizações e não entra',
    )
  })

  it.each([
    ['null (sem medição)', null],
    ['campo ausente', undefined],
    ['zero chamados', { chamados: 0, medidoEm: '2026-11-24T10:00:00-03:00' }],
  ])('%s: não mostra o aviso', async (_n, fora) => {
    await abrir(fora)
    await waitFor(() => expect(screen.getByTestId('recorte-sustentacao')).toBeInTheDocument())
    await new Promise((r) => setTimeout(r, 50))
    expect(screen.queryByTestId('aviso-fora-do-recorte')).not.toBeInTheDocument()
  })
})
