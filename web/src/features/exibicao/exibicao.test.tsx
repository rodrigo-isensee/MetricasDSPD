import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MARCACAO_PADRAO, type MarcacaoExibicao } from '@metricas-dspd/contratos'
import { ErroApi } from '@/data/http/ErroApi'
import {
  CHAVE_EXIBICAO,
  HttpFonteExibicao,
  PRAZO_EXIBICAO_MS,
  ProvedorExibicao,
  useLugar,
  type FonteExibicao,
} from './index'
import { MockFonteExibicao } from './MockFonteExibicao'

// T2 é do núcleo e T6, complementar, no catálogo do Tático.
const marcacao = (extra: Partial<MarcacaoExibicao['paineis']> = {}): MarcacaoExibicao => ({
  versao: 2,
  revisao: 7,
  atualizadoEm: '2026-11-28T10:00:00.000Z',
  paineis: extra,
})
const MOVIDA = marcacao({ tatico: { lugar: { t2: 'complementares' }, desabilitar: ['t6'] } })

function Sonda() {
  const l = useLugar('tatico')
  return (
    <ul>
      <li>{l.resolvida ? 'resolvida' : 'aguardando'}</li>
      <li>t2 {l.lugar('t2')}</li>
      <li>t6 {l.lugar('t6')}</li>
      <li>t2 {l.habilitada('t2') ? 'habilitada' : 'desabilitada'}</li>
      <li>t6 {l.habilitada('t6') ? 'habilitada' : 'desabilitada'}</li>
    </ul>
  )
}

function fonteControlada() {
  let resolver!: (m: MarcacaoExibicao) => void
  let rejeitar!: (e: unknown) => void
  const promessa = new Promise<MarcacaoExibicao>((res, rej) => {
    resolver = res
    rejeitar = rej
  })
  const fonte: FonteExibicao = {
    tipo: 'mock',
    obter: () => promessa,
    gravar: () => promessa,
  }
  return { fonte, resolver, rejeitar }
}

const montar = (fonte: FonteExibicao) =>
  render(
    <ProvedorExibicao fonte={fonte}>
      <Sonda />
    </ProvedorExibicao>,
  )

const copiaGuardada = (): unknown =>
  JSON.parse(window.localStorage.getItem(CHAVE_EXIBICAO) ?? 'null') as unknown

/** Roda a ação e deixa as promessas pendentes assentarem dentro do `act`. */
const agir = (acao: () => unknown) =>
  act(async () => {
    acao()
    await Promise.resolve()
  })

describe('ProvedorExibicao', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('sem cópia, aguarda o servidor e depois usa a marcação: lugar e habilitada para todos', async () => {
    const { fonte, resolver } = fonteControlada()
    montar(fonte)
    expect(screen.getByText('aguardando')).toBeInTheDocument()
    await agir(() => resolver(MOVIDA))
    expect(screen.getByText('resolvida')).toBeInTheDocument()
    expect(screen.getByText('t2 complementares')).toBeInTheDocument()
    expect(screen.getByText('t6 desabilitada')).toBeInTheDocument()
    expect(copiaGuardada()).toEqual(MOVIDA)
  })

  it('sem marcação para o painel, vale o padrão: tudo habilitado e o lugar do catálogo', async () => {
    montar(new MockFonteExibicao())
    await agir(() => undefined)
    expect(screen.getByText('resolvida')).toBeInTheDocument()
    expect(screen.getByText('t2 painel')).toBeInTheDocument()
    expect(screen.getByText('t6 complementares')).toBeInTheDocument()
    expect(screen.getByText('t2 habilitada')).toBeInTheDocument()
    expect(screen.getByText('t6 habilitada')).toBeInTheDocument()
  })

  it('falha de leitura vira o padrão e a tela não trava', async () => {
    const { fonte, rejeitar } = fonteControlada()
    montar(fonte)
    await agir(() => rejeitar(new ErroApi(500, 'HTTP_500')))
    expect(screen.getByText('resolvida')).toBeInTheDocument()
    expect(screen.getByText('t6 habilitada')).toBeInTheDocument()
    expect(window.localStorage.getItem(CHAVE_EXIBICAO)).toBeNull()
  })

  it('prazo de 1,5 s estourado vale o padrão, e a resposta tardia não troca a tela, só a cópia', async () => {
    const { fonte, resolver } = fonteControlada()
    montar(fonte)
    await agir(() => void vi.advanceTimersByTime(PRAZO_EXIBICAO_MS - 1))
    expect(screen.getByText('aguardando')).toBeInTheDocument()
    await agir(() => void vi.advanceTimersByTime(1))
    expect(screen.getByText('resolvida')).toBeInTheDocument()
    expect(screen.getByText('t6 habilitada')).toBeInTheDocument()
    await agir(() => resolver(MOVIDA))
    expect(screen.getByText('t6 habilitada')).toBeInTheDocument()
    expect(screen.getByText('t2 painel')).toBeInTheDocument()
    expect(copiaGuardada()).toEqual(MOVIDA)
  })

  it('com cópia válida desenha na hora; o servidor traz outra e a tela aberta não troca, só a próxima carga', async () => {
    window.localStorage.setItem(CHAVE_EXIBICAO, JSON.stringify(MOVIDA))
    const nova = marcacao({ tatico: { lugar: {}, desabilitar: ['t2'] } })
    const { fonte, resolver } = fonteControlada()
    const primeira = montar(fonte)
    expect(screen.getByText('resolvida')).toBeInTheDocument()
    expect(screen.getByText('t6 desabilitada')).toBeInTheDocument()
    await agir(() => resolver(nova))
    expect(screen.getByText('t6 desabilitada')).toBeInTheDocument()
    expect(screen.getByText('t2 habilitada')).toBeInTheDocument()
    expect(copiaGuardada()).toEqual(nova)
    primeira.unmount()
    montar(new MockFonteExibicao(nova))
    expect(screen.getByText('t2 desabilitada')).toBeInTheDocument()
  })

  it('com cópia válida, falha do servidor mantém a cópia', async () => {
    window.localStorage.setItem(CHAVE_EXIBICAO, JSON.stringify(MOVIDA))
    const { fonte, rejeitar } = fonteControlada()
    montar(fonte)
    await agir(() => rejeitar(new Error('rede')))
    expect(screen.getByText('t6 desabilitada')).toBeInTheDocument()
    expect(copiaGuardada()).toEqual(MOVIDA)
  })

  it('cópia ilegível ou de estrutura inválida é tratada como ausente: aguarda o servidor', () => {
    window.localStorage.setItem(CHAVE_EXIBICAO, '{nao-json')
    const a = montar(fonteControlada().fonte)
    expect(screen.getByText('aguardando')).toBeInTheDocument()
    a.unmount()
    window.localStorage.setItem(CHAVE_EXIBICAO, JSON.stringify({ versao: 9, paineis: {} }))
    montar(fonteControlada().fonte)
    expect(screen.getByText('aguardando')).toBeInTheDocument()
  })

  it('armazenamento bloqueado não derruba o provedor', async () => {
    const bloqueado = {
      getItem: () => {
        throw new Error('bloqueado')
      },
      setItem: () => {
        throw new Error('bloqueado')
      },
    }
    render(
      <ProvedorExibicao fonte={new MockFonteExibicao(MOVIDA)} armazenamento={bloqueado}>
        <Sonda />
      </ProvedorExibicao>,
    )
    await agir(() => undefined)
    expect(screen.getByText('t6 desabilitada')).toBeInTheDocument()
  })

  it('useLugar fora do provedor falha com mensagem clara', () => {
    const erro = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => render(<Sonda />)).toThrow('useExibicao fora do ProvedorExibicao')
    erro.mockRestore()
  })
})

describe('HttpFonteExibicao', () => {
  const resposta = (corpo: unknown, init: ResponseInit = {}) =>
    Promise.resolve(new Response(JSON.stringify(corpo), { status: 200, ...init }))

  it('lê GET /exibicao sem credencial nem cabeçalho de edição, pela marcação versao 2', async () => {
    const fetchImpl = vi.fn<typeof fetch>(() => resposta(MOVIDA))
    const m = await new HttpFonteExibicao({ base: '/api/v1/', fetchImpl }).obter()
    expect(m).toEqual(MOVIDA)
    const [url, init] = fetchImpl.mock.calls[0]!
    expect(url).toBe('/api/v1/exibicao')
    expect(Object.keys((init?.headers ?? {}) as object)).toEqual(['Accept'])
    expect(init?.method ?? 'GET').toBe('GET')
  })

  it('versao 1 (sem desabilitar) é lida como tudo habilitado; id desconhecido descarta só a entrada', async () => {
    const corpo = {
      versao: 1,
      revisao: 3,
      atualizadoEm: null,
      paineis: { tatico: { lugar: { t2: 'complementares', inexistente: 'painel' } } },
    }
    const m = await new HttpFonteExibicao({ fetchImpl: () => resposta(corpo) }).obter()
    expect(m.paineis.tatico).toEqual({ lugar: { t2: 'complementares' }, desabilitar: [] })
  })

  it('estrutura inválida, status de erro e rede fora do ar rejeitam (o provedor cai no padrão)', async () => {
    const f = (fetchImpl: typeof fetch) => new HttpFonteExibicao({ fetchImpl }).obter()
    await expect(f(() => resposta({ versao: 99, paineis: {} }))).rejects.toMatchObject({
      code: 'RESPOSTA_INVALIDA',
    })
    await expect(f(() => resposta('texto'))).rejects.toMatchObject({ code: 'RESPOSTA_INVALIDA' })
    await expect(f(() => resposta({}, { status: 503 }))).rejects.toMatchObject({ status: 503 })
    await expect(f(() => Promise.reject(new TypeError('x')))).rejects.toMatchObject({
      code: 'REDE_INDISPONIVEL',
    })
  })
})

describe('MockFonteExibicao', () => {
  it('devolve o padrão, ou a marcação dada', async () => {
    expect(await new MockFonteExibicao().obter()).toEqual(MARCACAO_PADRAO)
    expect(await new MockFonteExibicao(MOVIDA).obter()).toEqual(MOVIDA)
  })
})

describe('resposta fora do contrato nunca apaga a cópia válida (A1 do review)', () => {
  const resposta = (corpo: unknown) =>
    Promise.resolve(new Response(JSON.stringify(corpo), { status: 200 }))
  const SEM_REVISAO = {
    versao: 2,
    atualizadoEm: null,
    paineis: { tatico: { desabilitar: ['t2'] } },
  }

  it('S1: versao 2 sem revisao rejeita com RESPOSTA_INVALIDA', async () => {
    const fonte = new HttpFonteExibicao({ fetchImpl: () => resposta(SEM_REVISAO) })
    await expect(fonte.obter()).rejects.toMatchObject({ code: 'RESPOSTA_INVALIDA' })
  })

  it.each([
    ['sem revisao', SEM_REVISAO],
    ['versao 99', { versao: 99, revisao: 8, paineis: {}, atualizadoEm: null }],
    ['revisao negativa', { ...MOVIDA, revisao: -1 }],
  ])('S2: com cópia válida e resposta %s, a cópia continua igual', async (_nome, corpo) => {
    window.localStorage.setItem(CHAVE_EXIBICAO, JSON.stringify(MOVIDA))
    montar(new HttpFonteExibicao({ fetchImpl: () => resposta(corpo) }))
    await agir(() => undefined)
    expect(screen.getByText('t6 desabilitada')).toBeInTheDocument()
    expect(copiaGuardada()).toEqual(MOVIDA)
  })
})
