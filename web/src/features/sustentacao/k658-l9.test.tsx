import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { numeroS1 } from '@/features/operacional/resumo/modelo'
import { NOTAS_SUSTENTACAO } from './notas'

/**
 * K-658 L9 (regra 4a, resposta 11a): S3 (P1 + P2 e prioridades por mês) e S4 (percentual por nível) mostram o valor
 * de 1 a 19 chamados com o selo e o n do servidor; sem o irmão, só o aviso. O número é o do DTO; o front não calcula.
 */
type Obj = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const URL_S3 = '/sustentacao?mock=sem-calibracao&s3=proporcao'
const URL_S4 = '/sustentacao?mock=sem-calibracao&s4=p2'

function fonteCom(id: 'S3' | 'S4', alterar: (r: Obj) => void) {
  return Object.create(fonteDeTeste, {
    obter: {
      value: async (i: string, ...resto: unknown[]) => {
        const r = await (fonteDeTeste.obter as (...a: unknown[]) => Promise<Obj>)(i, ...resto)
        const c = structuredClone<Obj>(r)
        if (i === id) alterar(c)
        return c
      },
    },
  }) as typeof fonteDeTeste
}

/** Renderiza e espera pelo CONTEÚDO certo (não só pelo estado ok do cartão): o texto do caso tem de aparecer. */
async function cartaoPronto(
  codigo: 'S3' | 'S4',
  url: string,
  fonte: typeof fonteDeTeste,
  pronto: (el: HTMLElement) => boolean,
) {
  renderizarApp(url, fonte)
  return waitFor(
    () => {
      const el = screen.getByTestId(`metrica-${codigo}`)
      expect(el).toHaveAttribute('data-estado', 'ok')
      expect(pronto(el)).toBe(true)
      return el
    },
    { timeout: limiteEspera(8000) },
  )
}

/* ---------- S3 ---------- */

/** 'valor': os dois irmãos; 'so-p1p2' e 'so-prioridades': cada irmão por si; 'sem-valor': nenhum. */
type ModoS3 = 'valor' | 'so-p1p2' | 'so-prioridades' | 'sem-valor'

const DIVISAO = [0.2, 0.2, 0.3, 0.2, 0.1]

/** Põe todos os meses fechados com `n` chamados: de 1 a 19 sem `pct` e com o irmão pedido; de 20 em diante, só `pct`. */
function mesesS3(r: Obj, n: number, com: ModoS3, nIrmao = n) {
  const ks = n === 1 ? [1, 0, 0, 0, 0] : DIVISAO.map((d) => Math.round(n * d))
  const p1p2 = (((ks[0] as number) + (ks[1] as number)) / n) * 100
  for (const m of r.meses as Obj[]) {
    m.emAndamento = false
    m.total = n
    m.porPrioridade = ['P1', 'P2', 'P3', 'P4', 'P5'].map((prioridade, i) => {
      const k = ks[i] as number
      const pct = (k / n) * 100
      const linha: Obj = { prioridade, n: k, pct: n >= 20 ? pct : null }
      if (n < 20 && (com === 'valor' || com === 'so-prioridades'))
        linha.pctAmostraPequena = { n: nIrmao, valor: pct }
      return linha
    })
    delete m.p1p2PctAmostraPequena
    m.p1p2Pct = n >= 20 ? p1p2 : null
    if (n < 20 && (com === 'valor' || com === 'so-p1p2'))
      m.p1p2PctAmostraPequena = { n: nIrmao, valor: p1p2 }
  }
}

const fonteS3 = (n: number, com: ModoS3, nIrmao = n) =>
  fonteCom('S3', (r) => mesesS3(r, n, com, nIrmao))

const ehTabelaPronta = (texto: string) => (el: HTMLElement) =>
  within(el).getByTestId('tabela-S3-resumo').textContent.includes(texto)

describe('K-658 L9: S3 de 1 a 19 chamados no mês', () => {
  it('(a) com os irmãos: P1 + P2 na tabela e na leitura com o selo e o n; barras com a proporção', async () => {
    const el = await cartaoPronto('S3', URL_S3, fonteS3(10, 'valor'), ehTabelaPronta('40%'))
    const tabela = within(el).getByTestId('tabela-S3-resumo')
    const selos = within(tabela).getAllByTestId('selo-amostra-pequena')
    expect(selos[0]).toHaveTextContent('Amostra pequena: 10 chamados')
    expect(tabela).not.toHaveTextContent('sem percentual')
    expect(within(el).getByTestId('leitura-S3')).toHaveTextContent(
      'entraram 10 chamados; 4 (40%, amostra pequena: 10 chamados) foram P1 ou P2.',
    )
    expect(within(el).getByTestId('s3-amostra-pequena')).toHaveTextContent(
      /Amostra pequena \(menos de 20 chamados no mês; a proporção vem com o aviso\): .*\(10 chamados\)/,
    )
    expect(screen.queryByTestId('s3-sem-proporcao')).toBeNull()
  })

  it('(b) sem nenhum irmão: só o aviso de que não foi calculado, sem número nem selo', async () => {
    const el = await cartaoPronto('S3', URL_S3, fonteS3(10, 'sem-valor'), (c) =>
      within(c).getByTestId('leitura-S3').textContent.includes('não foi calculada'),
    )
    expect(within(el).getByTestId('leitura-S3')).toHaveTextContent(
      'entraram 10 chamados; a proporção de P1 e P2 deste mês não foi calculada.',
    )
    const tabela = within(el).getByTestId('tabela-S3-resumo')
    expect(within(tabela).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(tabela).toHaveTextContent('— sem percentual neste mês')
    expect(tabela).not.toHaveTextContent('%')
    expect(within(el).getByTestId('s3-sem-proporcao')).toHaveTextContent(
      'Sem proporção (o servidor não devolveu o cálculo; o absoluto permanece)',
    )
    expect(screen.queryByTestId('s3-amostra-pequena')).toBeNull()
  })

  it('(c) com 20 ou mais: sem aviso nem selo', async () => {
    const el = await cartaoPronto('S3', URL_S3, fonteS3(30, 'valor'), ehTabelaPronta('40%'))
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(screen.queryByTestId('s3-amostra-pequena')).toBeNull()
    expect(screen.queryByTestId('s3-sem-proporcao')).toBeNull()
    expect(within(el).getByTestId('leitura-S3')).toHaveTextContent(
      'entraram 30 chamados; 12 (40%) foram P1 ou P2.',
    )
    expect(within(el).getByTestId('leitura-S3')).not.toHaveTextContent('amostra pequena')
  })

  it('(d) com 1 chamado o selo, a leitura e a lista ficam no singular', async () => {
    const el = await cartaoPronto('S3', URL_S3, fonteS3(1, 'valor'), ehTabelaPronta('100%'))
    expect(within(el).getAllByTestId('selo-amostra-pequena')[0]).toHaveTextContent(
      'Amostra pequena: 1 chamado.',
    )
    expect(within(el).getByTestId('leitura-S3')).toHaveTextContent(
      'entrou 1 chamado; 1 (100%, amostra pequena: 1 chamado) foi P1 ou P2.',
    )
    expect(within(el).getByTestId('s3-amostra-pequena')).toHaveTextContent(/\(1 chamado\)/)
  })

  it('(f) só o irmão do P1 + P2: o selo e o número valem, a lista não mente sobre as prioridades', async () => {
    const el = await cartaoPronto('S3', URL_S3, fonteS3(10, 'so-p1p2'), ehTabelaPronta('40%'))
    expect(within(el).getAllByTestId('selo-amostra-pequena')[0]).toHaveTextContent(
      'Amostra pequena: 10 chamados',
    )
    expect(within(el).getByTestId('s3-amostra-pequena')).toHaveTextContent('(10 chamados)')
    expect(screen.queryByTestId('s3-sem-proporcao')).toBeNull()
  })

  it('(g) só o irmão das prioridades: o P1 + P2 segue sem número e o mês entra na lista do aviso', async () => {
    const el = await cartaoPronto('S3', URL_S3, fonteS3(10, 'so-prioridades'), (c) =>
      within(c).getByTestId('leitura-S3').textContent.includes('não foi calculada'),
    )
    const tabela = within(el).getByTestId('tabela-S3-resumo')
    expect(tabela).toHaveTextContent('— sem percentual neste mês')
    expect(within(tabela).queryByTestId('selo-amostra-pequena')).toBeNull()
    const lista = within(el).getByTestId('s3-amostra-pequena')
    expect(lista).toHaveTextContent('(10 chamados)')
    expect(lista).toHaveTextContent('as proporções por prioridade vêm com o aviso')
    expect(lista).toHaveTextContent('A proporção de P1 + P2 não foi calculada em:')
    expect(screen.queryByTestId('s3-sem-proporcao')).toBeNull()
  })

  it('(i) o gráfico recebe o percentual do irmão: na tabela do gráfico, P1 + P2 e P1 trazem o valor', async () => {
    const el = await cartaoPronto('S3', URL_S3, fonteS3(10, 'valor'), ehTabelaPronta('40%'))
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tabelas = await within(el).findAllByRole('table')
    const grafico = tabelas.find((t) => within(t).queryByRole('columnheader', { name: /P1 \+ P2/ }))
    expect(grafico).toBeDefined()
    const linha = within(grafico as HTMLElement).getAllByRole('row')[1] as HTMLElement
    expect(linha).toHaveTextContent('40%')
    expect(linha).toHaveTextContent('20%')
  })

  it('(j) o n do irmão vale no selo, na leitura e na lista, mesmo diferente do total do mês', async () => {
    const el = await cartaoPronto('S3', URL_S3, fonteS3(12, 'valor', 10), ehTabelaPronta('33%'))
    expect(within(el).getAllByTestId('selo-amostra-pequena')[0]).toHaveTextContent(
      'Amostra pequena: 10 chamados',
    )
    expect(within(el).getByTestId('leitura-S3')).toHaveTextContent(
      'entraram 12 chamados; 4 (33%, amostra pequena: 10 chamados) foram P1 ou P2.',
    )
    const lista = within(el).getByTestId('s3-amostra-pequena')
    expect(lista).toHaveTextContent('(10 chamados)')
    expect(lista).not.toHaveTextContent('(12 chamados)')
  })

  it('(k) com 20 ou mais e um irmão fora do contrato: o aviso do mês não aparece', async () => {
    const fonte = fonteCom('S3', (r) => {
      mesesS3(r, 30, 'valor')
      for (const m of r.meses as Obj[]) m.p1p2PctAmostraPequena = { n: 30, valor: 40 }
    })
    const el = await cartaoPronto('S3', URL_S3, fonte, ehTabelaPronta('40%'))
    expect(screen.queryByTestId('s3-amostra-pequena')).toBeNull()
    expect(within(el).queryByTestId('s3-sem-proporcao')).toBeNull()
  })

  it('(l) com 20 ou mais e sem o percentual do P1 + P2: o traço da tabela tem explicação', async () => {
    const fonte = fonteCom('S3', (r) => {
      mesesS3(r, 30, 'sem-valor')
      for (const m of r.meses as Obj[]) m.p1p2Pct = null
    })
    const el = await cartaoPronto('S3', URL_S3, fonte, (c) =>
      within(c).getByTestId('tabela-S3-resumo').textContent.includes('— sem percentual'),
    )
    expect(within(el).getByTestId('s3-sem-proporcao')).toHaveTextContent(
      'Sem proporção (o servidor não devolveu o cálculo',
    )
  })

  it('(m) mês sem chamado não entra na lista de "o servidor não devolveu o cálculo"', async () => {
    const fonte = fonteCom('S3', (r) => {
      mesesS3(r, 10, 'valor')
      const m = (r.meses as Obj[])[0] as Obj
      m.total = 0
      m.p1p2Pct = null
      delete m.p1p2PctAmostraPequena
      m.porPrioridade = m.porPrioridade.map((p: Obj) => ({
        prioridade: p.prioridade,
        n: 0,
        pct: null,
      }))
    })
    const el = await cartaoPronto('S3', URL_S3, fonte, ehTabelaPronta('40%'))
    expect(within(el).queryByTestId('s3-sem-proporcao')).toBeNull()
  })

  it('(h) a leitura e os rótulos não dizem "não é publicada" nem "menos de 20" quando há valor', async () => {
    const el = await cartaoPronto('S3', URL_S3, fonteS3(10, 'valor'), ehTabelaPronta('40%'))
    expect(within(el).getByTestId('leitura-S3')).not.toHaveTextContent(/publicad|mínimo/)
    expect(within(el).getByTestId('tabela-S3-resumo')).not.toHaveTextContent('menos de 20')
  })

  it('(e) a nota do cartão não fala mais em proporção não mostrada nem em mínimo de 20', () => {
    const n = NOTAS_SUSTENTACAO.S3!
    const texto = [n.oQueE, n.comoSeCalcula, n.comoLer, n.cuidados].join(' ')
    expect(texto).not.toMatch(/não é mostrada|não mostra|não publica|mínimo de 20|itens mínimos/)
    expect(n.comoSeCalcula).toMatch(/amostra pequena/i)
  })
})

/* ---------- S4 ---------- */

type ModoS4 = 'valor' | 'sem-valor'

const JANELA = { inicio: '2026-01-01', fim: '2026-03-31' }

/** P2 com `n` chamados fechados, todos resolvidos no N1; o tempo do N1 vem com `nTempo` chamados (o da janela de 12 semanas). */
function prioridadeP2(r: Obj, n: number, nTempo: number, com: ModoS4, nIrmao = n) {
  const p2 = (r.prioridades as Obj[]).find((p) => p.prioridade === 'P2') as Obj
  const janela: Obj = (p2.niveis as Obj[]).find((x) => x.tempoEtapa)?.tempoEtapa?.janela ?? JANELA
  p2.n = n
  p2.niveis = ['N1', 'N2', 'N3', 'Fornecedor'].map((nivel) => {
    const dele = nivel === 'N1' ? n : 0
    const pct = n >= 20 ? (dele / n) * 100 : null
    const linha: Obj = { nivel, n: dele, pct }
    if (n < 20 && com === 'valor') linha.pctAmostraPequena = { n: nIrmao, valor: (dele / n) * 100 }
    linha.tempoEtapa =
      nivel === 'Fornecedor' ? null : { status: 'insuficiente', n: nTempo, minimo: 20, janela }
    return linha
  })
  p2.semNivel = { n: 0, pct: null }
}

const fonteS4 = (n: number, com: ModoS4, nTempo = n, nIrmao = n) =>
  fonteCom('S4', (r) => prioridadeP2(r, n, nTempo, com, nIrmao))

const linhaN1 = (el: HTMLElement) =>
  within(within(el).getByTestId('tabela-S4-detalhe')).getByRole('row', { name: /^N1/ })

describe('K-658 L9: S4 de 1 a 19 chamados na prioridade', () => {
  it('(a) P2 N1 com 13 chamados: percentual com o selo e o mesmo n no tempo e na linha (DEF-3)', async () => {
    const el = await cartaoPronto('S4', URL_S4, fonteS4(13, 'valor'), (c) =>
      linhaN1(c).textContent.includes('100%'),
    )
    const linha = linhaN1(el)
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 13 chamados',
    )
    expect(linha).toHaveTextContent(/N1\s*13\s*100%/)
    // o tempo da etapa traz o mesmo n da linha (a fixture põe 13 nos dois)
    expect(linha.textContent.match(/Amostra pequena: 13 chamados/g)).toHaveLength(2)
    expect(within(el).getByTestId('leitura-S4')).toHaveTextContent(
      'P2: o N1 resolveu 100% dos 13 chamados fechados (amostra pequena).',
    )
    expect(within(el).getByTestId('s4-insuficiente')).toHaveTextContent(
      'os percentuais vêm com o aviso de amostra pequena; as contagens permanecem.',
    )
  })

  it('(a2) a tabela avisa que o tempo usa as 12 semanas, e o n do tempo é o do tempo', async () => {
    const el = await cartaoPronto('S4', URL_S4, fonteS4(13, 'valor', 6), (c) =>
      linhaN1(c).textContent.includes('Amostra pequena: 6 chamados'),
    )
    expect(within(linhaN1(el)).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 13 chamados',
    )
    expect(within(el).getByTestId('tabela-S4-detalhe')).toHaveTextContent(
      'o tempo usa as últimas 12 semanas, por isso o seu número de chamados pode diferir do da linha',
    )
  })

  it('(b) sem o irmão: "—" no percentual, sem selo de valor, e o aviso diz que o servidor não devolveu', async () => {
    const el = await cartaoPronto('S4', URL_S4, fonteS4(13, 'sem-valor'), (c) =>
      within(c).getByTestId('leitura-S4').textContent.includes('não devolveu'),
    )
    const linha = linhaN1(el)
    expect(within(linha).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(linha).toHaveTextContent(/N1\s*13\s*—/)
    expect(linha).not.toHaveTextContent('%')
    expect(within(el).getByTestId('leitura-S4')).toHaveTextContent(
      'P2: 13 chamados fechados; o servidor não devolveu o percentual do N1.',
    )
    expect(within(el).getByTestId('s4-insuficiente')).toHaveTextContent(
      'o servidor não devolveu os percentuais; as contagens permanecem.',
    )
  })

  it('(c) com 20 ou mais: percentual sem selo e sem o aviso da prioridade', async () => {
    const el = await cartaoPronto('S4', URL_S4, fonteS4(25, 'valor'), (c) =>
      linhaN1(c).textContent.includes('100%'),
    )
    expect(within(linhaN1(el)).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(screen.queryByTestId('s4-insuficiente')).toBeNull()
    expect(within(el).getByTestId('leitura-S4')).toHaveTextContent(
      'P2: o N1 resolveu 100% dos 25 chamados fechados.',
    )
  })

  it('(d) com 1 chamado o selo e a leitura ficam no singular', async () => {
    const el = await cartaoPronto('S4', URL_S4, fonteS4(1, 'valor'), (c) =>
      linhaN1(c).textContent.includes('100%'),
    )
    expect(within(linhaN1(el)).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 1 chamado.',
    )
    expect(within(el).getByTestId('leitura-S4')).toHaveTextContent(
      'P2: o N1 resolveu 100% do único chamado fechado (amostra pequena).',
    )
    expect(within(el).getByTestId('leitura-S4')).not.toHaveTextContent(/dos 1 /)
  })

  it('(a3) o selo e a leitura trazem o n do irmão, que pode diferir do total da prioridade e do tempo', async () => {
    const el = await cartaoPronto('S4', URL_S4, fonteS4(13, 'valor', 6, 11), (c) =>
      linhaN1(c).textContent.includes('Amostra pequena: 11 chamados'),
    )
    const linha = linhaN1(el)
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 11 chamados',
    )
    expect(linha).toHaveTextContent(/N1\s*13\s*100%/)
    expect(linha).toHaveTextContent('Amostra pequena: 6 chamados')
    expect(within(el).getByTestId('leitura-S4')).toHaveTextContent(
      'P2: o N1 resolveu 100% dos 11 chamados fechados (amostra pequena).',
    )
  })

  it('(b2) sem o irmão e com 1 chamado: a leitura fica no singular e diz que o servidor não devolveu', async () => {
    const el = await cartaoPronto('S4', URL_S4, fonteS4(1, 'sem-valor'), (c) =>
      within(c).getByTestId('leitura-S4').textContent.includes('não devolveu'),
    )
    expect(within(el).getByTestId('leitura-S4')).toHaveTextContent(
      'P2: 1 chamado fechado; o servidor não devolveu o percentual do N1.',
    )
  })

  it('(b3) prioridade sem chamado: não sugere falha do servidor', async () => {
    const el = await cartaoPronto('S4', URL_S4, fonteS4(0, 'sem-valor'), (c) =>
      within(c).getByTestId('leitura-S4').textContent.includes('nenhum chamado'),
    )
    expect(within(el).getByTestId('leitura-S4')).toHaveTextContent(
      'P2: nenhum chamado fechado no período.',
    )
    expect(within(el).getByTestId('s4-insuficiente')).toHaveTextContent(
      'sem chamados fechados nesta prioridade',
    )
    expect(within(el).getByTestId('s4-insuficiente')).not.toHaveTextContent('não devolveu')
    expect(within(el).getByTestId('leitura-S4')).not.toHaveTextContent('não devolveu')
  })

  it('(e) a nota do cartão não fala mais em mínimo de 20 nem em "não mostra percentual"', () => {
    const n = NOTAS_SUSTENTACAO.S4!
    const texto = [n.oQueE, n.comoSeCalcula, n.comoLer, n.cuidados].join(' ')
    expect(texto).not.toMatch(/não mostra|não publica|mínimo de 20|itens mínimos|nem tempo/)
    expect(n.comoSeCalcula).toMatch(/amostra pequena/i)
    expect(n.comoSeCalcula).toMatch(/12 semanas/)
  })
})

/* ---------- Textos do Resumo que citam o mínimo nos S-cartões ---------- */

describe('K-658 L9: Resumo, número do S1 sem prioridade de 20 chamados', () => {
  const s1Vazio = { prioridades: [], base: { n: 0 } } as unknown as Parameters<typeof numeroS1>[0]

  it('o aviso e a base apontam o S1 com o aviso de amostra pequena, sem dizer que não há número', () => {
    const n = numeroS1(s1Vazio)
    expect(n.insuficiente).toMatch(/painel de Sustentação/)
    expect(n.insuficiente).toMatch(/amostra pequena/)
    expect(n.insuficiente).not.toMatch(/mínimo de|Por isso não mostramos/)
    expect(n.base).toMatch(
      /no painel de Sustentação as de menos chamados aparecem com o aviso de amostra pequena/,
    )
    expect(n.base).not.toMatch(/Só entram/)
  })
})
