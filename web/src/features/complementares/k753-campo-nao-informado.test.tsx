import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { NOTAS_COMPLEMENTARES } from './notas'
import { CartaoS12, CartaoS8 } from './sustentacao'

type Q = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

// K-753: com o K-711 a reincidência é publicada quando o campo vem preenchido. Campo vazio na janela é "ninguém
// informou", não "a coleta não traz o campo".
describe('K-753: S12 sem resposta à pergunta dos 90 dias', () => {
  it('diz que nenhum chamado do período tem resposta à pergunta dos 90 dias, sem culpar a coleta', async () => {
    const fonte = new FonteAjustada({
      S12: (r: Q) => {
        r.campoDisponivel = false
        r.cobertura = { n: 0, total: 50 }
      },
    })
    renderizarCartao(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const el = await screen.findByTestId('metrica-S12')
    const aviso = await within(el).findByTestId('campo-sem-fonte-S12')
    expect(aviso).toHaveTextContent(
      'Reincidência: sem dado. Nenhum chamado do período tem resposta à pergunta "Este problema já ocorreu nos últimos 90 dias?", por isso a proporção não é publicada. Isto não significa zero. O volume por sistema acima é dado real.',
    )
    expect(aviso).not.toHaveTextContent('não vem da coleta')
  })
})

describe('K-753: S8 sem resposta à pergunta dos 90 dias', () => {
  it('diz que nenhum incidente do período tem resposta à pergunta dos 90 dias, sem culpar a coleta', async () => {
    const fonte = new FonteAjustada({
      S8: (r: Q) => {
        r.campoDisponivel = false
        r.cobertura = { n: 0, total: 40 }
      },
    })
    renderizarCartao(<CartaoS8 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const el = await screen.findByTestId('metrica-S8')
    const aviso = await within(el).findByTestId('campo-sem-fonte-S8')
    expect(aviso).toHaveTextContent(
      'Nenhum incidente do período tem resposta à pergunta "Este problema já ocorreu nos últimos 90 dias?", por isso a taxa não é publicada. Isto não significa zero: significa que ainda não sabemos.',
    )
    expect(aviso).not.toHaveTextContent('não vem de nenhuma coleta')
  })

  it('com taxa publicada, o resumo e a legenda da tabela falam da pergunta dos 90 dias', async () => {
    renderizarCartao(<CartaoS8 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({}),
    })
    const el = await screen.findByTestId('metrica-S8')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
    expect(el).toHaveTextContent(
      /dos incidentes com resposta à pergunta dos 90 dias são reincidentes\. Sem resposta fica fora da conta\./,
    )
    expect(
      within(el).getByText(
        'Incidentes com resposta à pergunta dos 90 dias (denominador da taxa), por mês de abertura',
      ),
    ).toBeInTheDocument()
  })

  it('Como ler traz a pergunta dos 90 dias uma só vez, sem repetir o que Como se calcula já diz', () => {
    const { comoLer, comoSeCalcula, oQueE } = NOTAS_COMPLEMENTARES.S8
    expect(comoLer).toContain(
      'Cada incidente responde "sim" ou "não" à pergunta "Este problema já ocorreu nos últimos 90 dias?"; reincidente é o "sim". Incidente sem resposta fica fora da conta, e o cartão diz quantos são.',
    )
    expect(comoLer).not.toContain('O campo')
    expect(comoSeCalcula).not.toMatch(/pedido 105|decisão do dono/)
    expect(oQueE).toBe(
      'De cada 100 incidentes com resposta, quantos são a volta de um problema que já tinha ocorrido nos últimos 90 dias. Conta por mês de abertura.',
    )
  })

  it('os Cuidados do S12 usam o nome da pergunta dos 90 dias, sem "ninguém informar o campo"', () => {
    expect(NOTAS_COMPLEMENTARES.S12.cuidados).toContain(
      'Reincidência depende de a pergunta dos 90 dias ser respondida nos chamados: sem nenhuma resposta no período, ela fica sem dado.',
    )
  })

  it('o S12 não diz mais que só o volume por sistema vem com dado real', () => {
    const { comoSeCalcula, cuidados } = NOTAS_COMPLEMENTARES.S12
    expect(`${comoSeCalcula} ${cuidados}`).not.toContain('Hoje só o volume por sistema')
  })
})
