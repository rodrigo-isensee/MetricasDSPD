import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RouterProvider } from 'react-router'
import {
  cartoesDoPainel,
  type CorpoMarcacaoExibicao,
  type MarcacaoExibicao,
} from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { ErroApi } from '@/data/http/ErroApi'
import { HttpFonteExibicao, ProvedorExibicao, type FonteExibicao } from '@/features/exibicao'
import { MockFonteExibicao } from '@/features/exibicao/MockFonteExibicao'
import { Provedores } from '@/app/App'
import { criarRoteadorMemoria } from '@/app/router'

/** F8b do 122: o dono muda os dois controles e grava para todos pelo PUT /exibicao, sem senha nem código. */
const tatico = cartoesDoPainel('tatico').filter((c) => c.grupo !== 'percepcao')
const nucleo = tatico.filter((c) => c.grupo === 'nucleo')
const [a, b] = [nucleo[0]!, nucleo[1]!]

const PADRAO: MarcacaoExibicao = {
  versao: 2,
  revisao: 3,
  atualizadoEm: '2026-11-28T10:00:00.000Z',
  paineis: {},
}

function montar(fonte: FonteExibicao) {
  return render(
    <Provedores fonte={new MockFonteMetricas({ latenciaMs: 0 })}>
      <ProvedorExibicao
        fonte={fonte}
        armazenamento={{ getItem: () => null, setItem: () => undefined }}
      >
        <RouterProvider router={criarRoteadorMemoria(['/preferencias'])} />
      </ProvedorExibicao>
    </Provedores>,
  )
}

const linha = (secao: HTMLElement, id: string) =>
  secao.querySelector(`[data-estado="${id}"]`)!.closest('li') as HTMLElement
const caixa = (secao: HTMLElement, id: string, nome: 'Habilitada' | 'Em Métricas complementares') =>
  within(linha(secao, id)).getByRole('checkbox', { name: nome })
const salvar = () => screen.getByRole('button', { name: /Salvar para todos|Salvando/ })

afterEach(() => window.localStorage.clear())

describe('F8b: edição dos dois controles', () => {
  it('avisa que vale para todos e começa sem nada para salvar', async () => {
    montar(new MockFonteExibicao(PADRAO))
    await screen.findByTestId('exibicao-tatico')
    expect(screen.getByTestId('exibicao-aviso-todos')).toHaveTextContent('valem para todos')
    expect(screen.getByTestId('exibicao-mudancas')).toHaveTextContent('Nenhuma mudança')
    expect(salvar()).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Descartar mudanças' })).toBeDisabled()
  })

  it('muda os dois controles, grava o corpo do PUT e relê o GET', async () => {
    const mock = new MockFonteExibicao(PADRAO)
    const gravar = vi.spyOn(mock, 'gravar')
    const obter = vi.spyOn(mock, 'obter')
    const user = userEvent.setup()
    montar(mock)
    const secao = await screen.findByTestId('exibicao-tatico')
    await user.click(caixa(secao, a.id, 'Habilitada'))
    await user.click(caixa(secao, b.id, 'Em Métricas complementares'))
    expect(linha(secao, a.id)).toHaveTextContent('mudança não gravada')
    expect(linha(secao, a.id)).toHaveTextContent('Desabilitada')
    expect(linha(secao, b.id)).toHaveTextContent('Aparece em Métricas complementares.')
    expect(screen.getByTestId('exibicao-mudancas')).toHaveTextContent(
      '2 métricas mudaram e ainda não foram gravadas. Ao salvar, vale para todos.',
    )
    // Nada foi gravado antes do botão: o contador do painel segue o que vale hoje.
    expect(screen.getByTestId('exibicao-contador-tatico')).toHaveTextContent('0 desabilitadas')
    const leituras = obter.mock.calls.length

    await user.click(salvar())

    await waitFor(() => expect(screen.getByTestId('exibicao-resultado')).toHaveTextContent('Salvo'))
    const corpo = gravar.mock.calls[0]![0]
    expect(corpo).toEqual({
      revisao: 3,
      paineis: { tatico: { lugar: { [b.id]: 'complementares' }, desabilitar: [a.id] } },
    })
    expect(obter.mock.calls.length).toBe(leituras + 1)
    expect(screen.getByTestId('exibicao-contador-tatico')).toHaveTextContent('1 desabilitada')
    expect(screen.queryByText('mudança não gravada')).not.toBeInTheDocument()
    expect(screen.getByTestId('exibicao-nucleo-tatico')).toHaveTextContent(
      `1 de ${nucleo.length} métricas principais desabilitada para todos.`,
    )
    expect(salvar()).toBeDisabled()
  })

  it('desmarcar de novo o que mudou tira da lista de mudanças', async () => {
    const user = userEvent.setup()
    montar(new MockFonteExibicao(PADRAO))
    const secao = await screen.findByTestId('exibicao-tatico')
    await user.click(caixa(secao, a.id, 'Habilitada'))
    expect(salvar()).toBeEnabled()
    await user.click(caixa(secao, a.id, 'Habilitada'))
    expect(screen.getByTestId('exibicao-mudancas')).toHaveTextContent('Nenhuma mudança')
    expect(salvar()).toBeDisabled()
  })

  it('habilitar de volta o que estava desabilitado grava a marcação sem ele', async () => {
    const mock = new MockFonteExibicao({
      ...PADRAO,
      paineis: { tatico: { lugar: {}, desabilitar: [a.id] } },
    })
    const gravar = vi.spyOn(mock, 'gravar')
    const user = userEvent.setup()
    montar(mock)
    const secao = await screen.findByTestId('exibicao-tatico')
    expect(caixa(secao, a.id, 'Habilitada')).not.toBeChecked()
    await user.click(caixa(secao, a.id, 'Habilitada'))
    await user.click(salvar())
    await waitFor(() => expect(screen.getByTestId('exibicao-resultado')).toHaveTextContent('Salvo'))
    expect(gravar.mock.calls[0]![0]).toEqual({ revisao: 3, paineis: {} })
    expect(screen.queryByTestId('exibicao-nucleo-tatico')).not.toBeInTheDocument()
  })

  it('avisa antes de salvar quando a mudança desabilita métricas principais', async () => {
    const user = userEvent.setup()
    montar(new MockFonteExibicao(PADRAO))
    const secao = await screen.findByTestId('exibicao-tatico')
    expect(screen.queryByTestId('exibicao-aviso-nucleo-tatico')).not.toBeInTheDocument()
    await user.click(caixa(secao, a.id, 'Habilitada'))
    expect(screen.getByTestId('exibicao-aviso-nucleo-tatico')).toHaveTextContent(
      `Ao salvar, 1 de ${nucleo.length} métricas principais de`,
    )
  })

  it('descartar volta os controles ao que vale hoje', async () => {
    const user = userEvent.setup()
    montar(new MockFonteExibicao(PADRAO))
    const secao = await screen.findByTestId('exibicao-tatico')
    await user.click(caixa(secao, a.id, 'Habilitada'))
    await user.click(screen.getByRole('button', { name: 'Descartar mudanças' }))
    expect(caixa(secao, a.id, 'Habilitada')).toBeChecked()
    expect(screen.getByTestId('exibicao-mudancas')).toHaveTextContent('Nenhuma mudança')
  })

  it('salvando: o botão e os controles ficam parados até terminar', async () => {
    let terminar!: (m: MarcacaoExibicao) => void
    const mock = new MockFonteExibicao(PADRAO)
    vi.spyOn(mock, 'gravar').mockImplementation(
      () => new Promise<MarcacaoExibicao>((res) => (terminar = res)),
    )
    const user = userEvent.setup()
    montar(mock)
    const secao = await screen.findByTestId('exibicao-tatico')
    await user.click(caixa(secao, a.id, 'Habilitada'))
    await user.click(salvar())
    expect(salvar()).toHaveTextContent('Salvando…')
    expect(screen.getByTestId('exibicao-resultado')).toHaveTextContent('Salvando…')
    expect(salvar()).toBeDisabled()
    expect(caixa(secao, a.id, 'Habilitada')).toBeDisabled()
    terminar({ ...PADRAO, revisao: 4 })
    await waitFor(() => expect(screen.getByTestId('exibicao-resultado')).toHaveTextContent('Salvo'))
    expect(caixa(secao, a.id, 'Habilitada')).toBeEnabled()
  })

  it('erro: mostra a mensagem, mantém as mudanças e deixa tentar de novo', async () => {
    const mock = new MockFonteExibicao(PADRAO)
    const gravar = vi
      .spyOn(mock, 'gravar')
      .mockRejectedValueOnce(new ErroApi(0, 'REDE_INDISPONIVEL'))
    const user = userEvent.setup()
    montar(mock)
    const secao = await screen.findByTestId('exibicao-tatico')
    await user.click(caixa(secao, a.id, 'Habilitada'))
    await user.click(salvar())
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível salvar agora. Nada mudou para os outros. Tente de novo.',
    )
    expect(caixa(secao, a.id, 'Habilitada')).not.toBeChecked()
    expect(salvar()).toBeEnabled()
    await user.click(salvar())
    await waitFor(() => expect(screen.getByTestId('exibicao-resultado')).toHaveTextContent('Salvo'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(gravar).toHaveBeenCalledTimes(2)
  })

  it('409: mostra o que vale agora, mantém as mudanças e explica', async () => {
    const mock = new MockFonteExibicao(PADRAO)
    const user = userEvent.setup()
    montar(mock)
    const secao = await screen.findByTestId('exibicao-tatico')
    // Outra pessoa grava antes: a revisão da tela fica velha.
    await mock.gravar({ revisao: 3, paineis: { tatico: { lugar: {}, desabilitar: [b.id] } } })
    await user.click(caixa(secao, a.id, 'Habilitada'))
    await user.click(salvar())
    expect(await screen.findByRole('alert')).toHaveTextContent('Outra pessoa mudou')
    expect(caixa(secao, b.id, 'Habilitada')).not.toBeChecked()
    expect(caixa(secao, a.id, 'Habilitada')).not.toBeChecked()
    expect(linha(secao, a.id)).toHaveTextContent('mudança não gravada')
    await user.click(salvar())
    await waitFor(() => expect(screen.getByTestId('exibicao-resultado')).toHaveTextContent('Salvo'))
    expect(screen.getByTestId('exibicao-contador-tatico')).toHaveTextContent('2 desabilitadas')
  })

  it('409: só reaplica o controle que a pessoa mudou e não desfaz o outro controle da mesma métrica', async () => {
    const mock = new MockFonteExibicao(PADRAO)
    const gravar = vi.spyOn(mock, 'gravar')
    const user = userEvent.setup()
    montar(mock)
    const secao = await screen.findByTestId('exibicao-tatico')
    // Outra pessoa manda a mesma métrica para Métricas complementares; a tela ainda tem a revisão velha.
    await mock.gravar({
      revisao: 3,
      paineis: { tatico: { lugar: { [a.id]: 'complementares' }, desabilitar: [] } },
    })
    await user.click(caixa(secao, a.id, 'Habilitada'))
    await user.click(salvar())
    expect(await screen.findByRole('alert')).toHaveTextContent('A tela já mostra o que vale agora')
    expect(caixa(secao, a.id, 'Em Métricas complementares')).toBeChecked()
    expect(caixa(secao, a.id, 'Habilitada')).not.toBeChecked()
    await user.click(salvar())
    await waitFor(() => expect(screen.getByTestId('exibicao-resultado')).toHaveTextContent('Salvo'))
    // O segundo PUT leva a revisão da releitura e mantém a escolha da outra pessoa.
    expect(gravar.mock.calls[2]![0]).toEqual({
      revisao: 4,
      paineis: { tatico: { lugar: { [a.id]: 'complementares' }, desabilitar: [a.id] } },
    })
    expect(caixa(secao, a.id, 'Em Métricas complementares')).toBeChecked()
  })

  it('409 com a releitura falhando: a mensagem não diz que a tela foi atualizada', async () => {
    const mock = new MockFonteExibicao(PADRAO)
    const user = userEvent.setup()
    montar(mock)
    const secao = await screen.findByTestId('exibicao-tatico')
    await mock.gravar({ revisao: 3, paineis: { tatico: { lugar: {}, desabilitar: [b.id] } } })
    vi.spyOn(mock, 'obter').mockRejectedValue(new ErroApi(0, 'REDE_INDISPONIVEL'))
    await user.click(caixa(secao, a.id, 'Habilitada'))
    await user.click(salvar())
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('não foi possível atualizar a tela agora')
    expect(alerta).not.toHaveTextContent('já mostra')
    expect(linha(secao, a.id)).toHaveTextContent('mudança não gravada')
  })

  it('se a releitura falhar depois de gravar, vale a marcação devolvida pelo PUT', async () => {
    const mock = new MockFonteExibicao(PADRAO)
    const user = userEvent.setup()
    montar(mock)
    const secao = await screen.findByTestId('exibicao-tatico')
    vi.spyOn(mock, 'obter').mockRejectedValue(new ErroApi(0, 'REDE_INDISPONIVEL'))
    await user.click(caixa(secao, a.id, 'Habilitada'))
    await user.click(salvar())
    await waitFor(() => expect(screen.getByTestId('exibicao-resultado')).toHaveTextContent('Salvo'))
    expect(screen.getByTestId('exibicao-contador-tatico')).toHaveTextContent('1 desabilitada')
  })
})

describe('HttpFonteExibicao.gravar', () => {
  const corpo: CorpoMarcacaoExibicao = {
    revisao: 3,
    paineis: { tatico: { lugar: {}, desabilitar: [a.id] } },
  }
  const gravada: MarcacaoExibicao = { ...PADRAO, revisao: 4, paineis: corpo.paineis }

  it('faz PUT /exibicao com o corpo e sem cabeçalho de edição', async () => {
    const fetchImpl = vi.fn<typeof fetch>(() =>
      Promise.resolve(new Response(JSON.stringify(gravada), { status: 200 })),
    )
    const m = await new HttpFonteExibicao({ base: '/api/v1/', fetchImpl }).gravar(corpo)
    expect(m.revisao).toBe(4)
    const [url, init] = fetchImpl.mock.calls[0]!
    expect(url).toBe('/api/v1/exibicao')
    expect(init?.method).toBe('PUT')
    expect(JSON.parse(init?.body as string)).toEqual(corpo)
    const cabecalhos = Object.keys(init?.headers ?? {}).map((h) => h.toLowerCase())
    expect(cabecalhos).not.toContain('x-codigo-edicao')
    expect(cabecalhos).not.toContain('authorization')
  })

  it('erro do servidor vira ErroApi com o status e o code do corpo', async () => {
    const fetchImpl = vi.fn<typeof fetch>(() =>
      Promise.resolve(
        new Response(JSON.stringify({ error: { code: 'REVISAO_DESATUALIZADA', message: 'x' } }), {
          status: 409,
        }),
      ),
    )
    await expect(new HttpFonteExibicao({ fetchImpl }).gravar(corpo)).rejects.toMatchObject({
      status: 409,
      code: 'REVISAO_DESATUALIZADA',
    })
  })

  it('rede fora vira REDE_INDISPONIVEL e 200 fora do contrato vira RESPOSTA_INVALIDA', async () => {
    const fora = vi.fn<typeof fetch>(() => Promise.reject(new TypeError('falhou')))
    await expect(new HttpFonteExibicao({ fetchImpl: fora }).gravar(corpo)).rejects.toMatchObject({
      status: 0,
      code: 'REDE_INDISPONIVEL',
    })
    const torta = vi.fn<typeof fetch>(() =>
      Promise.resolve(new Response(JSON.stringify({ ok: true }), { status: 200 })),
    )
    await expect(new HttpFonteExibicao({ fetchImpl: torta }).gravar(corpo)).rejects.toMatchObject({
      code: 'RESPOSTA_INVALIDA',
    })
  })
})
