import { cleanup, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  MOTIVO_ALVOS_NAO_CARREGADOS,
  MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL,
  MOTIVO_O22_AGUARDANDO_CARGA,
  MOTIVO_O27_AGUARDANDO_CARGA,
  type MetricaId,
} from '@metricas-dspd/contratos'
import { SemDadoRealErro } from '@/data'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { FILTROS_FLUXO } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO12 } from '@/features/operacional/components/CartaoO12'
import { CartaoO22 } from './operacionais'

vi.setConfig({ testTimeout: 30000 })

const GENERICA = 'Ainda não foi definido de onde vêm os dados desta parte.'

class FonteSemDado extends MockFonteMetricas {
  private readonly motivo: string
  constructor(motivo: string) {
    super({ latenciaMs: 0 })
    this.motivo = motivo
  }
  override obter(id: MetricaId): Promise<never> {
    return Promise.reject(new SemDadoRealErro(id, this.motivo))
  }
}

afterEach(cleanup)

const motivoNaTela = async (C: typeof CartaoO22, codigo: string, motivo: string) => {
  renderizarCartao(<C filtros={FILTROS_FLUXO} />, { fonte: new FonteSemDado(motivo) })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  const m = await within(el).findByTestId(`motivo-sem-dado-real-${codigo}`)
  return { el, m }
}

describe('K-628 na tela: frase do motivo de sem dado real', () => {
  it('O22 com o motivo do contrato mostra a frase nova, nunca a genérica', async () => {
    const { m } = await motivoNaTela(CartaoO22, 'O22', MOTIVO_O22_AGUARDANDO_CARGA)
    expect(m).toHaveTextContent(
      'Motivo: O histórico de quando cada card foi mexido pela primeira vez ainda não foi carregado. Esta parte aparece assim que ele chegar.',
    )
    expect(m).not.toHaveTextContent(/Ainda não foi definido/)
  })
  it('O12 com o motivo do contrato mostra a frase nova com a data de início, nunca a genérica', async () => {
    const { m } = await motivoNaTela(CartaoO12, 'O12', MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL)
    expect(m).toHaveTextContent(
      'Motivo: Ainda não há cards vencidos com o campo "Responsabilidade do Atraso" preenchido. Esta parte começa a ser contada em 16/11/2026.',
    )
    expect(m).not.toHaveTextContent(/Ainda não foi definido/)
  })
  it('outros motivos seguem iguais (O22 com alvos e com O27)', async () => {
    const a = await motivoNaTela(CartaoO22, 'O22', MOTIVO_ALVOS_NAO_CARREGADOS)
    expect(a.m).toHaveTextContent(
      'Motivo: Os prazos combinados por prioridade ainda não foram carregados.',
    )
    cleanup()
    const b = await motivoNaTela(CartaoO22, 'O22', MOTIVO_O27_AGUARDANDO_CARGA)
    expect(b.m).toHaveTextContent(
      'Motivo: Aguardando a carga do campo Causa Raiz dos bugs do BusinessMap.',
    )
  })
  it('abuso: motivo desconhecido (e nome de propriedade de objeto) cai na genérica, sem texto cru', async () => {
    for (const cru of ['rode o ac:ref-sync', 'constructor', '__proto__']) {
      const { m } = await motivoNaTela(CartaoO22, 'O22', cru)
      expect(m).toHaveTextContent('Motivo: ' + GENERICA)
      expect(m).not.toHaveTextContent(/ac:ref-sync|constructor|__proto__|function/)
      cleanup()
    }
  })
})
