import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { NOTAS_SUSTENTACAO } from './notas'

/**
 * K-658 L8 (regra 4a, resposta 11a): S1 e S2 mostram o valor de 1 a 19 chamados com o selo de amostra pequena e o n;
 * sem o valor do servidor, só o aviso. O número é o do DTO; o front não calcula nada.
 */
type Obj = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const URL = '/sustentacao?mock=sem-calibracao'

function fonteCom(id: 'S1' | 'S2', alterar: (linhaP1: Obj, outras: Obj[]) => void) {
  return Object.create(fonteDeTeste, {
    obter: {
      value: async (i: string, ...resto: unknown[]) => {
        const r = await (fonteDeTeste.obter as (...a: unknown[]) => Promise<Obj>)(i, ...resto)
        const c = structuredClone<Obj>(r)
        if (i === id) {
          const p1 = c.prioridades.find((l: Obj) => l.prioridade === 'P1') as Obj
          alterar(p1, c.prioridades)
        }
        return c
      },
    },
  }) as typeof fonteDeTeste
}

/**
 * Renderiza e espera pelo CONTEÚDO certo, não pelo estado do cartão: o `data-estado=ok` pode valer para um dado que
 * ainda não é o do caso (A1 do review: a linha lida cedo trazia o percentual do caso anterior). Cada tentativa relê
 * o cartão e a linha do DOM atual, e só devolve quando o texto da linha satisfaz `pronto`.
 */
async function linhaPronta(
  codigo: string,
  fonte: typeof fonteDeTeste,
  achar: (el: HTMLElement) => HTMLElement,
  pronto: (texto: string) => boolean,
) {
  renderizarApp(URL, fonte)
  return waitFor(
    () => {
      const el = screen.getByTestId(`metrica-${codigo}`)
      expect(el).toHaveAttribute('data-estado', 'ok')
      const linha = achar(el)
      expect(pronto(linha.textContent)).toBe(true)
      return linha
    },
    { timeout: limiteEspera(8000) },
  )
}

async function leituraDe(codigo: 'S1' | 'S2', fonte: typeof fonteDeTeste, frase: string) {
  renderizarApp(URL, fonte)
  await waitFor(() => expect(screen.getByTestId(`leitura-${codigo}`)).toHaveTextContent(frase), {
    timeout: limiteEspera(8000),
  })
  return screen.getByTestId(`leitura-${codigo}`)
}

type Modo = 'valor' | 'sem-valor' | 'valor-sem-irmao'

const VALOR_S1 = { p50: 2, p85: 3, p95: 4, media: 2.5 }

/** Põe a célula do S1 no estado pedido: n de 1 a 19 com valor e irmão, sem valor, ou n >= 20. */
function celulaS1(c: Obj, n: number, com: Modo) {
  const janela = c.estatistica.janela
  c.n = n
  if (n >= 20) {
    c.estatistica = { status: 'ok', n, valor: VALOR_S1, janela }
    c.statusMeta = 'dentro'
    delete c.statusMetaAmostraPequena
    return
  }
  c.estatistica = {
    status: 'insuficiente',
    n,
    minimo: 20,
    janela,
    ...(com !== 'sem-valor' ? { valor: VALOR_S1 } : {}),
  }
  c.statusMeta = 'sem-referencia'
  c.razaoMediana = null
  c.razaoP85 = null
  if (com === 'valor') c.statusMetaAmostraPequena = { n, valor: 'dentro' }
  else delete c.statusMetaAmostraPequena // sem valor, ou com valor sem o veredito do irmão
}

async function linhaS1(n: number, com: Modo, pronto: (texto: string) => boolean) {
  return linhaPronta(
    'S1',
    fonteCom('S1', (p1) => celulaS1(p1.restauracao, n, com)),
    (el) => {
      const tabela = within(within(el).getByTestId('s1-mttr')).getByTestId('tabela-S1-MTTR-detalhe')
      return within(tabela).getByRole('row', { name: /^P1/ })
    },
    pronto,
  )
}

const temSelo = (t: string) => t.includes('Amostra pequena')

describe('K-658 L8: S1 de 1 a 19 chamados', () => {
  it('(a) com valor e irmão do servidor: mostra os tempos, o veredito e o selo com o n', async () => {
    const linha = await linhaS1(
      5,
      'valor',
      (t) => t.includes('dentro do prazo combinado') && temSelo(t),
    )
    expect(linha).not.toHaveTextContent('—')
    expect(linha).toHaveTextContent('Tempo típico dentro do prazo combinado')
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 5 chamados',
    )
    expect(linha).toHaveTextContent('5 chamados')
    expect(screen.queryByTestId('s1-insuficiente-mttr-p1')).toBeNull()
  })

  it('(b) sem o valor do servidor: só o aviso, sem número nem selo de valor', async () => {
    const linha = await linhaS1(
      5,
      'sem-valor',
      (t) => temSelo(t) && !t.includes('dentro do prazo combinado'),
    )
    expect(within(linha).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(linha).toHaveTextContent('Amostra pequena: 5 chamados')
    expect(linha.textContent.match(/—/g)).toHaveLength(4)
    expect(screen.getByTestId('s1-insuficiente-mttr-p1')).toHaveTextContent(
      'Amostra pequena: 5 chamados',
    )
  })

  it('(c) com 20 ou mais: sem aviso', async () => {
    const linha = await linhaS1(
      25,
      'valor',
      (t) => t.includes('dentro do prazo combinado') && !temSelo(t),
    )
    expect(within(linha).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(linha).not.toHaveTextContent('Amostra pequena')
    expect(linha).toHaveTextContent('Tempo típico dentro do prazo combinado')
  })

  it('(d) com 1 chamado o selo e a base ficam no singular', async () => {
    const linha = await linhaS1(1, 'valor', (t) => t.includes('Amostra pequena: 1 chamado.'))
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 1 chamado.',
    )
    expect(linha).toHaveTextContent(/1 chamado(?!s)/)
  })

  it('(f) com valor e sem o veredito do irmão: só o selo, sem o aviso duplicado nem a situação', async () => {
    const linha = await linhaS1(5, 'valor-sem-irmao', (t) => t.includes('Amostra pequena'))
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 5 chamados',
    )
    expect(linha.textContent.match(/Amostra pequena/g)).toHaveLength(1)
    expect(linha).not.toHaveTextContent('dentro do prazo combinado')
    expect(linha).not.toHaveTextContent('acima do prazo combinado')
    expect(linha).not.toHaveTextContent('—')
  })

  it('(g) leitura com algum valor de 1 a 19: diz que os tempos estão na tabela, sem "publicar"', async () => {
    const leitura = await leituraDe(
      'S1',
      fonteCom('S1', (_p1, todas) => todas.forEach((l) => celulaS1(l.restauracao, 7, 'valor'))),
      'Nenhuma prioridade chegou a 20 chamados no período. Os tempos de 1 a 19 chamados aparecem na tabela com o aviso de amostra pequena.',
    )
    expect(leitura).not.toHaveTextContent('publicar')
  })

  it('(h) leitura sem nenhum valor do servidor: diz que não há tempos para mostrar, sem "publicar"', async () => {
    const leitura = await leituraDe(
      'S1',
      fonteCom('S1', (_p1, todas) => todas.forEach((l) => celulaS1(l.restauracao, 7, 'sem-valor'))),
      'Sem tempos para mostrar neste período: as prioridades têm poucos chamados e o servidor não devolveu o cálculo.',
    )
    expect(leitura).not.toHaveTextContent('publicar')
  })

  it('(e) a nota do cartão não fala mais em mínimo de 20', () => {
    const n = NOTAS_SUSTENTACAO.S1!
    const texto = [n.oQueE, n.comoSeCalcula, n.comoLer, n.cuidados].join(' ')
    expect(texto).not.toMatch(
      /não mostra|não publica|mínimo de 20|itens mínimos|20 chamados para publicar/,
    )
    expect(n.comoSeCalcula).toMatch(/amostra pequena/i)
  })
})

function celulaS2(c: Obj, k: number, n: number, com: Modo) {
  if (n >= 20) {
    c.taxa = { status: 'ok', k, n, pct: (k / n) * 100 }
    c.statusMeta = 'dentro'
    delete c.statusMetaAmostraPequena
    return
  }
  c.taxa = {
    status: 'insuficiente',
    k,
    n,
    minimo: 20,
    ...(com !== 'sem-valor' ? { pct: (k / n) * 100 } : {}),
  }
  c.statusMeta = 'sem-referencia'
  if (com === 'valor') c.statusMetaAmostraPequena = { n, valor: k / n >= 0.9 ? 'dentro' : 'fora' }
  else delete c.statusMetaAmostraPequena
}

async function linhaS2(k: number, n: number, com: Modo, pronto: (texto: string) => boolean) {
  return linhaPronta(
    'S2',
    fonteCom('S2', (p1) => {
      celulaS2(p1.primeiroAtendimento, k, n, com)
      celulaS2(p1.restauracao, k, n, com)
    }),
    (el) => within(within(el).getByTestId('tabela-S2-detalhe')).getByRole('row', { name: /^P1/ }),
    pronto,
  )
}

describe('K-658 L8: S2 de 1 a 19 chamados', () => {
  it('(a) P1 com 14 de 15: percentual, veredito do irmão e selo com o n', async () => {
    const linha = await linhaS2(
      14,
      15,
      'valor',
      (t) => t.includes('93% · 14 de 15') && t.includes('Acima de 90%'),
    )
    expect(linha).toHaveTextContent('93% · 14 de 15')
    expect(linha).toHaveTextContent('Acima de 90%')
    expect(within(linha).getAllByTestId('selo-amostra-pequena')[0]).toHaveTextContent(
      'Amostra pequena: 15 chamados',
    )
  })

  it('(a2) o veredito "fora" do irmão aparece como abaixo de 90%', async () => {
    const linha = await linhaS2(
      10,
      15,
      'valor',
      (t) => t.includes('67% · 10 de 15') && t.includes('Abaixo de 90%'),
    )
    expect(linha).toHaveTextContent('67% · 10 de 15')
    expect(linha).toHaveTextContent('Abaixo de 90%')
  })

  it('(b) sem o percentual do servidor: só "k de n" e o aviso, sem número em %', async () => {
    const linha = await linhaS2(
      14,
      15,
      'sem-valor',
      (t) => t.includes('14 de 15') && temSelo(t) && !t.includes('%'),
    )
    expect(linha).toHaveTextContent('14 de 15')
    expect(linha).toHaveTextContent('Amostra pequena: 15 chamados')
    expect(within(linha).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(linha).not.toHaveTextContent('%')
  })

  it('(c) com 20 ou mais: percentual sem aviso', async () => {
    const linha = await linhaS2(23, 25, 'valor', (t) => t.includes('92% · 23 de 25') && !temSelo(t))
    expect(linha).toHaveTextContent('92% · 23 de 25')
    expect(linha).not.toHaveTextContent('Amostra pequena')
  })

  it('(d) com 1 chamado o selo fica no singular', async () => {
    const linha = await linhaS2(1, 1, 'valor', (t) => t.includes('Amostra pequena: 1 chamado.'))
    expect(within(linha).getAllByTestId('selo-amostra-pequena')[0]).toHaveTextContent(
      'Amostra pequena: 1 chamado.',
    )
  })

  it('(f) com percentual e sem o veredito do irmão: só o selo em cada célula, sem o aviso duplicado', async () => {
    const linha = await linhaS2(14, 15, 'valor-sem-irmao', (t) => t.includes('93% · 14 de 15'))
    expect(within(linha).getAllByTestId('selo-amostra-pequena')).toHaveLength(2)
    expect(linha.textContent.match(/Amostra pequena/g)).toHaveLength(2)
    expect(linha).not.toHaveTextContent('Acima de 90%')
    expect(linha).not.toHaveTextContent('Abaixo de 90%')
  })

  it('(g) leitura com algum percentual de 1 a 19: diz que os percentuais estão na tabela, sem "publicar"', async () => {
    const leitura = await leituraDe(
      'S2',
      fonteCom('S2', (_p1, todas) =>
        todas.forEach((l) => {
          celulaS2(l.primeiroAtendimento, 14, 15, 'valor')
          celulaS2(l.restauracao, 14, 15, 'valor')
        }),
      ),
      'Nenhuma prioridade chegou a 20 chamados no período. Os percentuais de 1 a 19 chamados aparecem no gráfico e na tabela, com o aviso de amostra pequena.',
    )
    expect(leitura).not.toHaveTextContent('publicar')
  })

  it('(h) leitura sem nenhum percentual do servidor: diz que a tabela traz só o k de n, sem "publicar"', async () => {
    const leitura = await leituraDe(
      'S2',
      fonteCom('S2', (_p1, todas) =>
        todas.forEach((l) => {
          celulaS2(l.primeiroAtendimento, 14, 15, 'sem-valor')
          celulaS2(l.restauracao, 14, 15, 'sem-valor')
        }),
      ),
      'Sem percentual para mostrar neste período: as prioridades têm poucos chamados e a tabela traz só o k de n.',
    )
    expect(leitura).not.toHaveTextContent('publicar')
  })

  it('(e) a nota do cartão não fala mais em mínimo de 20', () => {
    const n = NOTAS_SUSTENTACAO.S2!
    const texto = [n.oQueE, n.comoSeCalcula, n.comoLer, n.cuidados].join(' ')
    expect(texto).not.toMatch(
      /não mostra|não publica|mínimo de 20|itens mínimos|20 chamados para publicar/,
    )
    expect(n.comoSeCalcula).toMatch(/amostra pequena/i)
  })
})
