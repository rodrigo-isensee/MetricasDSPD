import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { NOTAS_SUSTENTACAO } from './notas'
import { percentualIndisponivel, semPercentual } from './components/CartaoMotivos'

/**
 * K-658 L10 (regra 4a, resposta 11a): S5 e S6 (percentual dos motivos), S6 (taxa de contorno) e S7 (percentual por mês)
 * mostram o valor de 1 a 19 chamados com o selo e o n do servidor; um aviso só por cartão. O número é o do DTO.
 */
type Obj = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const URL_S5 = '/sustentacao?mock=sem-calibracao'
const URL_S5_EVOLUCAO = '/sustentacao?mock=sem-calibracao&s5=evolucao'

function fonteCom(id: 'S5' | 'S6' | 'S7', alterar: (r: Obj) => void) {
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

/** Espera o cartão em estado ok e o conteúdo certo (o texto do caso tem de aparecer). */
async function cartaoPronto(
  codigo: 'S5' | 'S6' | 'S7',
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

/** Põe a base em `n` chamados (n de 1 a 20; 20 é a borda sem percentual): `pct` null e o irmão com o valor do servidor (a contagem do motivo sobre n). */
function pequeno(r: Obj, n: number, comIrmao = true, valorDoServidor?: number) {
  r.base.n = n
  const linhas = (motivos: Obj[]) =>
    motivos.forEach((m, i) => {
      m.n = i === 0 ? n : 0
      m.pct = null
      delete m.pctAmostraPequena
      if (comIrmao) m.pctAmostraPequena = { n, valor: valorDoServidor ?? (m.n / n) * 100 }
    })
  linhas(r.motivos)
  for (const mes of r.evolucao as Obj[]) {
    mes.emAndamento = false
    mes.n = n
    linhas(mes.motivos)
  }
}

const tabelaPronta = (codigo: string, texto: string) => (el: HTMLElement) =>
  within(el).getByTestId(`tabela-${codigo}`).textContent.includes(texto)

describe('K-658 L10: S5 de 1 a 19 chamados', () => {
  it('(a) com o irmão: o percentual aparece na tabela e o aviso é um só (o selo), sem a frase de não publicado', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => pequeno(r, 8)),
      tabelaPronta('S5-detalhe', '100%'),
    )
    expect(within(el).getAllByTestId('selo-amostra-pequena')).toHaveLength(1)
    expect(within(el).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 8 chamados',
    )
    expect(within(el).queryByTestId('s5-sem-percentual')).toBeNull()
    expect(el).not.toHaveTextContent('Percentuais não publicados')
    expect(el).not.toHaveTextContent('o percentual some')
  })

  it('(b) sem o irmão: só as contagens, traço no percentual e a frase de aviso', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => pequeno(r, 8, false)),
      (c) => c.querySelector('[data-testid="s5-sem-percentual"]') !== null,
    )
    expect(within(el).getByTestId('s5-sem-percentual')).toHaveTextContent(
      'Percentuais não publicados: amostra pequena; as contagens permanecem.',
    )
    expect(within(el).getByTestId('tabela-S5-detalhe')).not.toHaveTextContent('100%')
  })

  it('(a2) o percentual é o do servidor: 37% para 1 de 8 (a conta do front daria 12,5%) e 0% fica visível', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => {
        pequeno(r, 8, true, 37)
        r.motivos[1].pctAmostraPequena.valor = 0
      }),
      tabelaPronta('S5-detalhe', '37%'),
    )
    const tabela = within(el).getByTestId('tabela-S5-detalhe')
    expect(tabela).not.toHaveTextContent('13%')
    expect(tabela).not.toHaveTextContent('12,5%')
    expect(tabela).toHaveTextContent('0%')
  })

  it('(a3) com 1 chamado a leitura vai no singular', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => pequeno(r, 1)),
      (c) => c.querySelector('[data-testid="leitura-S5"]') !== null,
    )
    const leitura = within(el).getByTestId('leitura-S5')
    expect(leitura).toHaveTextContent('1 chamado escalado;')
    expect(leitura).not.toHaveTextContent('1 chamados')
  })

  it('(a4) sem o irmão a leitura diz o que a tela mostra: contagens sim, percentual não enviado', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => pequeno(r, 8, false)),
      (c) => c.querySelector('[data-testid="leitura-S5"]') !== null,
    )
    const leitura = within(el).getByTestId('leitura-S5')
    expect(leitura).toHaveTextContent('as contagens aparecem; o percentual não foi enviado.')
    expect(leitura).not.toHaveTextContent('vêm com o aviso')
  })

  it('(a5) na evolução o mês pequeno é marcado no próprio rótulo do eixo', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5_EVOLUCAO,
      fonteCom('S5', (r) => pequeno(r, 8)),
      (c) => c.textContent.includes('(amostra pequena)'),
    )
    expect(el).toHaveTextContent(/\w{3}\/\d{4} \(amostra pequena\)/)
  })

  it('(c) 20 chamados ou mais: nenhum aviso e o percentual do campo velho', async () => {
    const el = await cartaoPronto('S5', URL_S5, fonteDeTeste, (c) =>
      c.textContent.includes('Motivo'),
    )
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(within(el).queryByTestId('s5-sem-percentual')).toBeNull()
  })

  it('(d) evolução: o mês pequeno entra no gráfico e um selo diz o mês e o n', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5_EVOLUCAO,
      fonteCom('S5', (r) => pequeno(r, 7)),
      (c) => c.querySelector('[data-testid="selo-amostra-pequena"]') !== null,
    )
    const selos = within(el).getAllByTestId('selo-amostra-pequena')
    expect(selos.some((s) => /Amostra pequena em .*\(7 chamados\)/.test(s.textContent))).toBe(true)
  })
})

describe('K-979 e W15 QA A1: predicado único do "sem percentual" no S5', () => {
  const leituraDe = (el: HTMLElement) => within(el).getByTestId('leitura-S5').textContent

  it('(f) com o irmão a tabela não avisa e a leitura fala do aviso de amostra pequena (os dois pelo mesmo predicado)', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => pequeno(r, 8)),
      (c) => c.querySelector('[data-testid="leitura-S5"]') !== null,
    )
    expect(within(el).queryByTestId('s5-sem-percentual')).toBeNull()
    expect(leituraDe(el)).toContain('vêm com o aviso de amostra pequena')
    expect(leituraDe(el)).not.toContain('o percentual não foi enviado')
  })

  it('(g) sem o irmão a tabela avisa e a leitura diz que o percentual não foi enviado', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => pequeno(r, 8, false)),
      (c) => c.querySelector('[data-testid="s5-sem-percentual"]') !== null,
    )
    expect(leituraDe(el)).toContain('o percentual não foi enviado')
    expect(leituraDe(el)).not.toContain('vêm com o aviso')
  })

  it('(h) borda: com 19 chamados sem percentual o aviso e o selo aparecem', async () => {
    const el19 = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => pequeno(r, 19, false)),
      (c) => c.querySelector('[data-testid="s5-sem-percentual"]') !== null,
    )
    expect(within(el19).getByTestId('selo-amostra-pequena')).toHaveTextContent('19 chamados')
  })

  it('(i) borda: com exatamente 20 chamados e todos os pct nulos não há aviso de não publicado nem selo', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => {
        pequeno(r, 20, false)
      }),
      (c) => c.querySelector('[data-testid="leitura-S5"]') !== null,
    )
    expect(within(el).queryByTestId('s5-sem-percentual')).toBeNull()
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(el).not.toHaveTextContent('Percentuais não publicados')
    expect(leituraDe(el)).toContain('20 chamados escalados.')
    expect(leituraDe(el)).not.toContain('abaixo de 20')
    expect(leituraDe(el)).not.toContain('não foi enviado')
  })
})

describe('K-658 L10: S5 sem percentual fora da amostra pequena', () => {
  it('(j) com 20 chamados e pct nulo a tabela explica o traço e as contagens permanecem', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5,
      fonteCom('S5', (r) => pequeno(r, 20, false)),
      (c) => c.querySelector('[data-testid="s5-percentual-indisponivel"]') !== null,
    )
    expect(within(el).getByTestId('s5-percentual-indisponivel')).toHaveTextContent(
      'Percentuais indisponíveis neste momento; as contagens permanecem.',
    )
    expect(within(el).queryByTestId('s5-sem-percentual')).toBeNull()
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
  })

  it('(k2) o predicado não vale para 0 chamados nem para 20 ou mais, só de 1 a 19', () => {
    expect(semPercentual(0, [])).toBe(false)
    expect(semPercentual(20, [{ motivo: 'A', n: 20, pct: null }])).toBe(false)
    expect(semPercentual(19, [{ motivo: 'A', n: 19, pct: null }])).toBe(true)
  })

  it('(k) o aviso de percentual indisponível não vale para 0 chamados nem para 1 a 19, só de 20 em diante', () => {
    expect(percentualIndisponivel(0, [])).toBe(false)
    expect(percentualIndisponivel(0, [{ motivo: 'A', n: 0, pct: null }])).toBe(false)
    expect(percentualIndisponivel(19, [{ motivo: 'A', n: 19, pct: null }])).toBe(false)
    expect(percentualIndisponivel(20, [{ motivo: 'A', n: 20, pct: null }])).toBe(true)
    expect(percentualIndisponivel(20, [{ motivo: 'A', n: 20, pct: 100 }])).toBe(false)
  })

  it('(q1) na visão evolução, com 20 chamados e pct nulo, o aviso aparece e não há selo', async () => {
    const el = await cartaoPronto(
      'S5',
      URL_S5_EVOLUCAO,
      fonteCom('S5', (r) => pequeno(r, 20, false)),
      (c) => c.querySelector('[data-testid="s5-percentual-indisponivel"]') !== null,
    )
    expect(within(el).getByTestId('s5-percentual-indisponivel')).toHaveTextContent(
      'Percentuais indisponíveis neste momento; as contagens permanecem.',
    )
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
  })

  it('(q4) no S6, com 20 chamados e pct nulo, o aviso aparece com o testid do S6 e sem selo', async () => {
    const el = await cartaoPronto(
      'S6',
      URL_S5,
      fonteCom('S6', (r) => pequeno(r, 20, false)),
      (c) => c.querySelector('[data-testid="s6-percentual-indisponivel"]') !== null,
    )
    expect(within(el).getByTestId('s6-percentual-indisponivel')).toHaveTextContent(
      'Percentuais indisponíveis neste momento; as contagens permanecem.',
    )
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
  })
})

describe('K-658 L10: S6 de 1 a 19 chamados', () => {
  it('(e) taxa de contorno com o valor do servidor, o k de n e um aviso só', async () => {
    const el = await cartaoPronto(
      'S6',
      URL_S5,
      fonteCom('S6', (r) => {
        pequeno(r, 10)
        r.taxaContorno = { status: 'insuficiente', k: 3, n: 10, minimo: 20, pct: 30 }
      }),
      (c) =>
        c.querySelector('[data-testid="s6-taxa-contorno"]')?.textContent.includes('30%') === true,
    )
    const taxa = within(el).getByTestId('s6-taxa-contorno')
    expect(taxa).toHaveTextContent('3 de 10')
    expect(taxa).not.toHaveTextContent('Amostra pequena')
    expect(within(el).getAllByTestId('selo-amostra-pequena')).toHaveLength(1)
    expect(within(el).getByTestId('leitura-S6')).toHaveTextContent(
      'Taxa de contorno em amostra pequena: 30%, 3 por contorno em 10 chamados',
    )
  })

  it('(e2) com 1 chamado o texto da taxa vai no singular: 1 de 1 encerramento', async () => {
    const el = await cartaoPronto(
      'S6',
      URL_S5,
      fonteCom('S6', (r) => {
        pequeno(r, 1)
        r.taxaContorno = { status: 'insuficiente', k: 1, n: 1, minimo: 20, pct: 100 }
      }),
      (c) =>
        c.querySelector('[data-testid="s6-taxa-contorno"]')?.textContent.includes('100%') === true,
    )
    const taxa = within(el).getByTestId('s6-taxa-contorno')
    expect(taxa).toHaveTextContent('1 de 1 encerramento')
    expect(taxa).not.toHaveTextContent('1 de 1 encerramentos')
  })

  it('(e3) taxa de contorno 0 no mês pequeno mostra 0%, sem sumir', async () => {
    const el = await cartaoPronto(
      'S6',
      URL_S5,
      fonteCom('S6', (r) => {
        pequeno(r, 10)
        r.taxaContorno = { status: 'insuficiente', k: 0, n: 10, minimo: 20, pct: 0 }
      }),
      (c) =>
        c.querySelector('[data-testid="s6-taxa-contorno"]')?.textContent.includes('0%') === true,
    )
    const taxa = within(el).getByTestId('s6-taxa-contorno')
    expect(taxa).toHaveTextContent('0 de 10')
    expect(taxa).not.toHaveTextContent('—')
    expect(within(el).getByTestId('leitura-S6')).toHaveTextContent(
      'Taxa de contorno em amostra pequena: 0%, 0 por contorno',
    )
  })

  it('(f) taxa de contorno sem o valor: traço e o aviso com o n, sem número', async () => {
    const el = await cartaoPronto(
      'S6',
      URL_S5,
      fonteCom('S6', (r) => {
        pequeno(r, 10, false)
        r.taxaContorno = { status: 'insuficiente', k: 3, n: 10, minimo: 20 }
      }),
      (c) =>
        c.querySelector('[data-testid="s6-taxa-contorno"]')?.textContent.includes('—') === true,
    )
    expect(within(el).getByTestId('s6-taxa-contorno')).toHaveTextContent('Amostra pequena')
    expect(within(el).getByTestId('leitura-S6')).toHaveTextContent(
      'Taxa de contorno indisponível: amostra pequena',
    )
  })
})

describe('K-658 L10: S7 de 1 a 19 chamados no mês', () => {
  const alterarS7 = (r: Obj) => {
    for (const bloco of [r.ajusteDePrioridade, r.reclassificacaoDeTipo] as Obj[]) {
      bloco.meses.forEach((m: Obj, i: number) => {
        m.emAndamento = false
        m.total = i === 0 ? 1 : 9
        m.ocorrencias = 1
        m.pct = {
          status: 'insuficiente',
          k: 1,
          n: m.total,
          minimo: 20,
          ...(i === 1 ? {} : { pct: (1 / m.total) * 100 }),
        }
      })
    }
  }

  it('(g) mês com o valor mostra o percentual e o selo com o n; mês sem o valor mostra só o aviso', async () => {
    const el = await cartaoPronto(
      'S7',
      URL_S5,
      fonteCom('S7', alterarS7),
      (c) =>
        c.querySelector(
          '[data-testid="tabela-S7-prioridade"] [data-testid="selo-amostra-pequena"]',
        ) !== null,
    )
    const tabela = within(el).getByTestId('tabela-S7-prioridade')
    const selos = within(tabela).getAllByTestId('selo-amostra-pequena')
    expect(selos[0]).toHaveTextContent('Amostra pequena: 1 chamado.')
    expect(tabela).toHaveTextContent('11,1%')
    expect(within(tabela).getAllByText(/Amostra pequena: 9 chamados/).length).toBeGreaterThan(0)
    expect(tabela).not.toHaveTextContent('a % some')
  })

  it('(g2) mês pequeno com pct 0 mostra 0% com o selo, sem o zero sumir', async () => {
    const el = await cartaoPronto(
      'S7',
      URL_S5,
      fonteCom('S7', (r) => {
        alterarS7(r)
        for (const bloco of [r.ajusteDePrioridade, r.reclassificacaoDeTipo] as Obj[]) {
          bloco.meses[0].ocorrencias = 0
          bloco.meses[0].pct = { status: 'insuficiente', k: 0, n: 1, minimo: 20, pct: 0 }
        }
      }),
      (c) =>
        c.querySelector('[data-testid="tabela-S7-prioridade"]')?.textContent.includes('0%') ===
        true,
    )
    const tabela = within(el).getByTestId('tabela-S7-prioridade')
    expect(within(tabela).getByText(/^0%/)).toBeInTheDocument()
    expect(within(tabela).getAllByTestId('selo-amostra-pequena')[0]).toHaveTextContent(
      'Amostra pequena: 1 chamado.',
    )
  })
})

describe('K-658 L10: notas', () => {
  it('(h) S5, S6 e S7 não dizem que o percentual some nem "só a contagem"; falam do aviso de amostra pequena', () => {
    for (const id of ['S5', 'S6', 'S7']) {
      const t = NOTAS_SUSTENTACAO[id]!.comoSeCalcula
      expect(t).toContain('aviso de amostra pequena')
      expect(t).not.toMatch(/só as contagens|só a contagem|sem percentual|Percentual só em mês/)
    }
  })
})
