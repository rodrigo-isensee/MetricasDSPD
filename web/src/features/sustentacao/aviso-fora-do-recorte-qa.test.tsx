import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Dominio, EstadoColeta } from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { renderizarApp } from '@/test/helpers'

type Modo = 'erro' | 'carregando' | { chamados: number; medidoEm: string }

class FonteQa extends MockFonteMetricas {
  private readonly modo: Modo
  constructor(modo: Modo) {
    super({ latenciaMs: 0 })
    this.modo = modo
  }
  override async estadoColeta(dominio: Dominio): Promise<EstadoColeta> {
    if (this.modo === 'erro') throw new Error('falha simulada')
    if (this.modo === 'carregando') return new Promise<EstadoColeta>(() => {})
    const base = await super.estadoColeta(dominio)
    return { ...base, foraDoRecorte: this.modo }
  }
}

async function esperaPagina() {
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument())
  await new Promise((r) => setTimeout(r, 80))
}

describe('QA K-598 L2: aviso fora do recorte (bordas)', () => {
  it('estado da coleta em erro: nenhum aviso', async () => {
    renderizarApp('/sustentacao', new FonteQa('erro'))
    await esperaPagina()
    expect(screen.queryByTestId('aviso-fora-do-recorte')).not.toBeInTheDocument()
  })
  it('estado da coleta carregando: nenhum aviso', async () => {
    renderizarApp('/sustentacao', new FonteQa('carregando'))
    await esperaPagina()
    expect(screen.queryByTestId('aviso-fora-do-recorte')).not.toBeInTheDocument()
  })
  it('milhar em pt-BR e data inválida sem "Medido em"', async () => {
    renderizarApp('/sustentacao', new FonteQa({ chamados: 1234, medidoEm: 'lixo' }))
    const aviso = await screen.findByRole('note')
    expect(aviso).toHaveTextContent('Fora do recorte: 1.234 chamados')
    expect(aviso).not.toHaveTextContent('Medido em')
  })
  it('um só role note de aviso na aba', async () => {
    renderizarApp(
      '/sustentacao',
      new FonteQa({ chamados: 628, medidoEm: '2026-11-24T10:00:00-03:00' }),
    )
    await screen.findByTestId('aviso-fora-do-recorte')
    expect(screen.getAllByTestId('aviso-fora-do-recorte')).toHaveLength(1)
  })
})
