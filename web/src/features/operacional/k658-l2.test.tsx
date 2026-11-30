// K-658 L2 (regra 4a/11a): O1, O4, O12, O15 e O18 mostram o valor do servidor de 1 a 19, sempre com o selo de
// amostra pequena e o n; sem valor, só o aviso. Casos (a) a (e) do plano 115-k658, seção 3, lote L2.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada, J } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { NOTAS_OPERACIONAL } from './notas'
import { CartaoO1 } from './components/CartaoO1'
import { CartaoO4 } from './components/CartaoO4'
import { CartaoO12 } from './components/CartaoO12'
import { CartaoO15 } from './components/CartaoO15'
import { CartaoO18 } from './components/CartaoO18'

vi.setConfig({ testTimeout: 45000 })

type Ajuste = (r: never) => void
const montar = async (codigo: string, cartao: ReactElement, ajuste: Ajuste) => {
  renderizarCartao(cartao, { fonte: new FonteAjustada({ [codigo]: ajuste }) })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const selos = (el: HTMLElement) => within(el).queryAllByTestId('selo-amostra-pequena')
/** O que o gráfico mostra, lido pela tabela alternativa. */
const tabelas = async (el: HTMLElement) => {
  await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
  return within(el)
    .queryAllByRole('table')
    .map((t) => t.textContent)
    .join(' | ')
}
const SEM_MINIMO = /(itens|bugs|acordos|dias) mínimos|não publica|não mostra contagem|só com 20/i
const nota = (c: keyof typeof NOTAS_OPERACIONAL) => JSON.stringify(NOTAS_OPERACIONAL[c])

describe('K-658 L2, O1: veredito do irmão', () => {
  type R = {
    hoje: { limite: number }
    statusMeta: string
    statusMetaAmostraPequena?: { n: number; valor: string }
    diasDentroDoLimite: unknown
  }
  const o1 =
    (n: number, irmao: boolean): Ajuste =>
    (r: R) => {
      r.hoje.limite = 10
      r.statusMeta = n >= 20 ? 'dentro' : 'sem-referencia'
      if (irmao) r.statusMetaAmostraPequena = { n, valor: 'fora' }
      else delete r.statusMetaAmostraPequena
      r.diasDentroDoLimite =
        n >= 20
          ? { status: 'ok', k: n - 1, n, pct: 95 }
          : { status: 'insuficiente', k: n - 1, n, minimo: 20, ...(irmao ? { pct: 60 } : {}) }
    }
  it('(a) n = 5 com irmão: veredito, selo com o n e o percentual', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, o1(5, true))
    expect(within(el).getByText('Fora da meta')).toBeInTheDocument()
    expect(selos(el)).toHaveLength(1)
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 5 dias úteis')
    expect(within(el).getByTestId('o1-dias-dentro')).toHaveTextContent('(60%)')
  })
  it('(b) sem irmão: nem veredito nem selo', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, o1(5, false))
    expect(within(el).queryByText('Fora da meta')).toBeNull()
    expect(within(el).queryByText('Dentro da meta')).toBeNull()
    expect(selos(el)).toHaveLength(0)
  })
  it('irmão sobrando com o veredito do servidor: vale o veredito, sem selo', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, (r: R) => {
      o1(20, false)(r as never)
      r.statusMetaAmostraPequena = { n: 5, valor: 'fora' }
    })
    expect(within(el).getByText('Dentro da meta')).toBeInTheDocument()
    expect(selos(el)).toHaveLength(0)
  })
  it('(c) n = 20: veredito sem selo', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, o1(20, false))
    expect(within(el).getByText('Dentro da meta')).toBeInTheDocument()
    expect(selos(el)).toHaveLength(0)
  })
  it('(d) n = 1: selo no singular', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, o1(1, true))
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 1 dia útil.')
    expect(within(el).getByTestId('o1-dias-dentro')).toHaveTextContent('0 de 1 dia útil (60%)')
    expect(within(el).getByTestId('leitura-O1')).toHaveTextContent(
      'No último dia útil, os itens em andamento',
    )
  })
  it('(e) a nota não cita o mínimo', () => expect(nota('O1')).not.toMatch(SEM_MINIMO))
})

describe('K-658 L2, O4: faixa e mediana', () => {
  const o4 =
    (n: number, valor: boolean): Ajuste =>
    (r: { faixa: unknown }) => {
      const v = { min: 2, max: 9, mediana: 5 }
      r.faixa =
        n >= 20
          ? { status: 'ok', n, valor: v, janela: J }
          : { status: 'insuficiente', n, minimo: 20, janela: J, ...(valor ? { valor: v } : {}) }
    }
  it('(a) n = 5 com valor: faixa e mediana do servidor, selo com o n', async () => {
    const el = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, o4(5, true))
    expect(within(el).getByTestId('leitura-O4')).toHaveTextContent(
      'entre 2 e 9 itens por semana; a mediana é 5. Amostra pequena: 5 itens concluídos.',
    )
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 5 itens concluídos')
    expect(within(el).queryByTestId('amostra-insuficiente-O4')).toBeNull()
    // A faixa e a linha da mediana do servidor são desenhadas (legenda do gráfico) mesmo com n de 1 a 19.
    expect(within(el).getByText('Faixa de vazão (mínimo a máximo)')).toBeInTheDocument()
    expect(within(el).getByText('Mediana das semanas')).toBeInTheDocument()
  })
  it('(b) sem valor: só o aviso, sem faixa nem mediana', async () => {
    const el = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, o4(5, false))
    expect(selos(el)).toHaveLength(0)
    expect(within(el).getByTestId('amostra-insuficiente-O4')).toHaveTextContent('5')
    expect(within(el).getByTestId('leitura-O4')).toHaveTextContent(
      'Faixa e mediana indisponíveis: amostra pequena, 5 itens concluídos.',
    )
    expect(within(el).getByTestId('leitura-O4')).not.toHaveTextContent(/mediana é/)
    expect(within(el).queryByText('Faixa de vazão (mínimo a máximo)')).toBeNull()
    expect(within(el).queryByText('Mediana das semanas')).toBeNull()
  })
  it('(c) n = 20: sem selo', async () => {
    const el = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, o4(20, true))
    expect(selos(el)).toHaveLength(0)
    expect(within(el).getByTestId('leitura-O4')).toHaveTextContent('a mediana é 5.')
  })
  it('(d) n = 1: selo no singular', async () => {
    const el = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, o4(1, true))
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 1 item concluído.')
  })
  it('(e) a nota não cita o mínimo', () => expect(nota('O4')).not.toMatch(SEM_MINIMO))
})

describe('K-658 L2, O12: percentual de vencidos', () => {
  type R = { totais: { pctVencidos: unknown }; meses: { pctVencidos: unknown }[] }
  const o12 =
    (n: number, pct: boolean): Ajuste =>
    (r: R) => {
      const k = Math.min(2, n)
      const t =
        n >= 20
          ? { status: 'ok', k, n, pct: 10 }
          : { status: 'insuficiente', k, n, minimo: 20, ...(pct ? { pct: 40 } : {}) }
      Object.assign(r.totais, { acordos: n, vencidos: k })
      r.totais.pctVencidos = t
      r.meses.forEach((m) => (m.pctVencidos = t))
    }
  it('(a) n = 5 com pct: percentual com selo e o n; o mês não diz que só há com 20', async () => {
    const el = await montar('O12', <CartaoO12 filtros={FILTROS_FLUXO} />, o12(5, true))
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 5 acordos')
    expect(within(el).getByTestId('leitura-O12')).toHaveTextContent(
      '2 de 5 acordos venceram (40%, amostra pequena).',
    )
    expect(within(el).getByTestId('leitura-O12').textContent).not.toMatch(/\(\d+% \(/)
    within(el)
      .getAllByTestId(/^o12-mes-/)
      .forEach((m) => expect(m.textContent).not.toMatch(/sem percentual/))
    expect(await tabelas(el)).toMatch(/40/)
  })
  it('(b) sem pct: só k de n, sem selo e sem percentual', async () => {
    const el = await montar('O12', <CartaoO12 filtros={FILTROS_FLUXO} />, o12(5, false))
    expect(selos(el)).toHaveLength(0)
    expect(within(el).getByTestId('leitura-O12').textContent).not.toMatch(/%/)
    // A ideia de "sem percentual" aparece uma vez só por mês, sem repetir "poucos acordos".
    within(el)
      .getAllByTestId(/^o12-mes-/)
      .forEach((m) => {
        expect(m.textContent).toMatch(
          /2 de 5 acordos vencidos \(amostra pequena, sem percentual\)$|2 de 5 acordos vencidos \(amostra pequena, sem percentual\) \(em andamento\)$/,
        )
        expect(m.textContent).not.toMatch(/poucos acordos/)
      })
  })
  it('(c) n = 20: sem selo', async () => {
    const el = await montar('O12', <CartaoO12 filtros={FILTROS_FLUXO} />, o12(20, true))
    expect(selos(el)).toHaveLength(0)
    expect(within(el).getByTestId('leitura-O12')).toHaveTextContent('(10%)')
  })
  it('(d) n = 1: selo no singular', async () => {
    const el = await montar('O12', <CartaoO12 filtros={FILTROS_FLUXO} />, o12(1, true))
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 1 acordo.')
    expect(within(el).getByTestId('leitura-O12')).toHaveTextContent('1 de 1 acordo venceu')
    expect(within(el).getAllByTestId(/^o12-mes-/)[0]).toHaveTextContent(
      '(1 de 1, amostra pequena) vencido',
    )
  })
  it('(e) a nota não cita o mínimo', () => expect(nota('O12')).not.toMatch(SEM_MINIMO))
})

describe('K-658 L2, O15: contagens por fase e taxas', () => {
  type Fase = { contagem: number | null; contagemAmostraPequena?: { n: number; valor: number } }
  type R = {
    fases: Fase[]
    contencao: unknown
    escape: unknown
    base: { unidade: string; n: number }
    serieMensal: { mes: string; emAndamento: boolean; contencao: unknown; escape: unknown }[]
  }
  let comIrmao = ''
  const o15 =
    (n: number, irmao: boolean): Ajuste =>
    (r: R) => {
      r.base.unidade = 'bugs registrados'
      r.base.n = n
      r.fases.forEach((f, i) => {
        delete f.contagemAmostraPequena
        f.contagem = n >= 20 ? n : null
        if (n < 20 && irmao && i === 0) {
          f.contagemAmostraPequena = { n, valor: n }
          comIrmao = (f as unknown as { fase: string }).fase
        }
      })
      const taxa = (k: number) =>
        n >= 20
          ? { status: 'ok', k, n, pct: 30 }
          : { status: 'insuficiente', k, n, minimo: 20, ...(irmao ? { pct: 30 } : {}) }
      r.contencao = taxa(1)
      r.escape = taxa(1)
      // K-861: a série mensal tem um mês pequeno, e o selo único da série o lista com o n dele.
      r.serieMensal = [{ mes: '2026-08', emAndamento: false, contencao: taxa(1), escape: taxa(1) }]
    }
  const daSerie = (s: HTMLElement) => /na série mensal/.test(s.textContent)
  const dosCampos = (el: HTMLElement) => selos(el).filter((s) => !daSerie(s))
  it('(a) n = 7 com irmãos: contagem da fase e as duas taxas, cada uma com selo e o n', async () => {
    const el = await montar('O15', <CartaoO15 filtros={FILTROS_FLUXO} />, o15(7, true))
    expect(selos(el)).toHaveLength(4)
    expect(selos(el).filter(daSerie)).toHaveLength(1)
    dosCampos(el).forEach((s) => expect(s).toHaveTextContent('Amostra pequena: 7 bugs'))
    expect(within(el).getByTestId('o15-contencao')).toHaveTextContent('30%')
    expect(within(el).getByTestId('leitura-O15').textContent).not.toMatch(
      /Percentuais indisponíveis/,
    )
    expect(await tabelas(el)).toMatch(/7/)
    // Rótulos das taxas com percentual do irmão: sem a frase do mínimo.
    expect(within(el).getByTestId('o15-contencao')).toHaveTextContent('taxa de contenção')
    expect(within(el).getByTestId('o15-escape')).toHaveTextContent('taxa de escape')
    expect(within(el).getByTestId('o15-contencao').textContent).not.toMatch(
      /sem percentual|só com 20/,
    )
    // A fase lida pelo irmão tem contagem: não entra na lista das sem contagem, e a frase não diz "menos de 20".
    const sem = within(el).getByTestId('o15-fases-sem-contagem')
    expect(sem.textContent).not.toContain(comIrmao)
    expect(sem).toHaveTextContent('Fases sem contagem publicada:')
    expect(within(el).getByTestId('leitura-O15')).toHaveTextContent(
      'Fases sem contagem publicada aparecem sem número (—).',
    )
    expect(within(el).getByTestId('leitura-O15').textContent).not.toMatch(/menos de 20/)
  })
  it('(b) sem irmãos: só o aviso, sem selo e sem percentual', async () => {
    const el = await montar('O15', <CartaoO15 filtros={FILTROS_FLUXO} />, o15(7, false))
    expect(selos(el)).toHaveLength(0)
    expect(within(el).getByTestId('leitura-O15')).toHaveTextContent(
      'Percentuais indisponíveis: amostra pequena, 7 bugs.',
    )
    expect(within(el).getByTestId('o15-contencao')).not.toHaveTextContent('%')
    expect(within(el).getByTestId('o15-contencao')).toHaveTextContent(
      'bugs contidos (sem percentual: poucos bugs)',
    )
    expect(within(el).getByTestId('o15-escape')).toHaveTextContent(
      'bugs em produção (sem percentual: poucos bugs)',
    )
    expect(within(el).getByTestId('o15-escape').textContent).not.toMatch(/só com 20/)
    // Sem nenhuma contagem de fase, o gráfico não tem o número.
    expect(await tabelas(el)).not.toMatch(/7/)
  })
  it('(c) n = 20: sem selo', async () => {
    const el = await montar('O15', <CartaoO15 filtros={FILTROS_FLUXO} />, o15(20, true))
    expect(selos(el)).toHaveLength(0)
  })
  it('(d) n = 1: selos no singular', async () => {
    const el = await montar('O15', <CartaoO15 filtros={FILTROS_FLUXO} />, o15(1, true))
    dosCampos(el).forEach((s) => expect(s).toHaveTextContent('Amostra pequena: 1 bug registrado.'))
    expect(selos(el)).toHaveLength(4)
    expect(selos(el).filter(daSerie)[0]).toHaveTextContent(
      'Amostra pequena na série mensal: ago/2026 (1 bug registrado). Use com cuidado.',
    )
  })
  it('contenção com pct e escape sem: cada irmão é lido por si', async () => {
    const el = await montar('O15', <CartaoO15 filtros={FILTROS_FLUXO} />, (r: R) => {
      o15(7, true)(r as never)
      r.escape = { status: 'insuficiente', k: 1, n: 7, minimo: 20 }
    })
    expect(within(el).getByTestId('o15-contencao')).toHaveTextContent('30%')
    expect(within(el).getByTestId('o15-escape')).not.toHaveTextContent('%')
    expect(selos(el)).toHaveLength(3)
    // A leitura trata cada taxa por si: o percentual publicado fica, o outro diz que está indisponível.
    const leitura = within(el).getByTestId('leitura-O15')
    expect(leitura).toHaveTextContent('dos bugs foram contidos antes da homologação')
    expect(leitura).toHaveTextContent('percentual de escape indisponível: amostra pequena, 7 bugs')
    expect(leitura.textContent).not.toMatch(/chegaram à produção|Percentuais indisponíveis/)
    expect(within(el).getByTestId('o15-escape')).toHaveTextContent(
      'bugs em produção (sem percentual: poucos bugs)',
    )
    // Os dois selos dizem de qual taxa falam.
    expect(selos(el).some((s) => /Contenção\./.test(s.textContent))).toBe(true)
  })
  it('escape com pct e contenção sem: a leitura diz o escape e a contenção indisponível', async () => {
    const el = await montar('O15', <CartaoO15 filtros={FILTROS_FLUXO} />, (r: R) => {
      o15(7, true)(r as never)
      r.contencao = { status: 'insuficiente', k: 1, n: 7, minimo: 20 }
    })
    const leitura = within(el).getByTestId('leitura-O15')
    expect(leitura).toHaveTextContent(
      'Percentual de contenção indisponível: amostra pequena, 7 bugs',
    )
    expect(leitura).toHaveTextContent('chegaram à produção')
    expect(leitura.textContent).not.toMatch(/foram contidos/)
    expect(selos(el).some((s) => /Escape\./.test(s.textContent))).toBe(true)
  })
  it('n = 0: os rótulos dizem nenhum bug, sem o mínimo de 20', async () => {
    const el = await montar('O15', <CartaoO15 filtros={FILTROS_FLUXO} />, (r: R) => {
      o15(0, false)(r as never)
      ;(r as unknown as { bugsSemFase: number }).bugsSemFase = 1
    })
    expect(within(el).getByTestId('o15-contencao')).toHaveTextContent(
      'bugs contidos (sem percentual: nenhum bug)',
    )
    // Os textos do cartão (leitura, rótulos e lista de fases) não repetem o 20; a nota fixa é outro teste.
    for (const id of ['leitura-O15', 'o15-escape', 'o15-fases-sem-contagem'])
      expect(within(el).getByTestId(id).textContent).not.toMatch(/20 bugs|menos de 20/)
  })
  it('(e) a nota não cita o mínimo', () => expect(nota('O15')).not.toMatch(SEM_MINIMO))
})

describe('K-658 L2, O18: densidades', () => {
  type Dens = { status: string; n: number; minimo?: 20; valor?: number }
  type R = {
    base: { unidade: string }
    totais: { densidadeGeral: Dens; densidadeAfetados: Dens }
    meses: Record<string, unknown>[]
  }
  const o18 =
    (n: number, geral: boolean, afetados: boolean): Ajuste =>
    (r: R) => {
      r.base.unidade = 'cards entregues'
      const d = (com: boolean, v: number): Dens =>
        n >= 20
          ? { status: 'ok', n, valor: v }
          : { status: 'insuficiente', n, minimo: 20, ...(com ? { valor: v } : {}) }
      r.totais.densidadeGeral = d(geral, 1.5)
      r.totais.densidadeAfetados = d(afetados, 2.5)
      // Mês fechado com taxa publicada: a leitura e a linha do gráfico leem as densidades do mês.
      r.meses.forEach((m) => {
        Object.assign(m, {
          emAndamento: false,
          emApuracaoAte: null,
          taxaLimpa: { status: 'ok', k: 24, n: 25, pct: 96 },
          densidadeGeral: d(geral, 1.5),
          densidadeAfetados: d(afetados, 2.5),
        })
      })
    }
  it('(a) n = 4 com valor: as duas densidades com selo e o n', async () => {
    const el = await montar('O18', <CartaoO18 filtros={FILTROS_FLUXO} />, o18(4, true, true))
    expect(within(el).getByTestId('o18-dens-geral')).toHaveTextContent('1,5')
    expect(within(el).getByTestId('o18-dens-afetados')).toHaveTextContent('2,5')
    expect(selos(el)).toHaveLength(2)
    selos(el).forEach((s) => expect(s).toHaveTextContent('Amostra pequena: 4 cards entregues'))
    expect(within(el).getByTestId('leitura-O18')).toHaveTextContent(
      'A densidade foi de 1,5 bug por card; entre os cards com bug, 2,5 (amostra pequena).',
    )
    expect(await tabelas(el)).toMatch(/1,5/)
  })
  it('(b) irmãos lidos cada um por si: só a geral tem valor', async () => {
    const el = await montar('O18', <CartaoO18 filtros={FILTROS_FLUXO} />, o18(4, true, false))
    expect(within(el).getByTestId('o18-dens-geral')).toHaveTextContent('1,5')
    expect(within(el).getByTestId('o18-dens-afetados')).toHaveTextContent('indisponível')
    expect(selos(el)).toHaveLength(1)
    // Sem valor: aviso de amostra pequena com o n, e nenhum texto lê "indisponível bugs por card".
    expect(within(el).getByTestId('o18-dens-afetados-aviso')).toHaveTextContent(
      'Sem valor: amostra pequena, 4 cards entregues.',
    )
    expect(within(el).queryByTestId('o18-dens-geral-aviso')).toBeNull()
    expect(within(el).getByTestId('o18-dens-afetados').textContent).not.toMatch(
      /indisponível bugs por card/,
    )
    // Com uma densidade só, a leitura não monta a frase das duas (nada de NaN nem de vazio).
    const leitura = within(el).getByTestId('leitura-O18')
    expect(leitura.textContent).not.toMatch(/A densidade foi|NaN|undefined/)
    expect(leitura).toHaveTextContent('das entregas saíram sem bug.')
  })
  it('(b3) só a de afetados tem valor: a leitura também não monta a frase', async () => {
    const el = await montar('O18', <CartaoO18 filtros={FILTROS_FLUXO} />, o18(4, false, true))
    expect(within(el).getByTestId('o18-dens-geral-aviso')).toBeInTheDocument()
    expect(within(el).queryByTestId('o18-dens-afetados-aviso')).toBeNull()
    expect(within(el).getByTestId('leitura-O18').textContent).not.toMatch(/A densidade foi|NaN/)
  })
  it('uma densidade ok e a outra pequena: a frase traz o aviso de amostra pequena', async () => {
    const el = await montar('O18', <CartaoO18 filtros={FILTROS_FLUXO} />, (r: R) => {
      o18(4, true, true)(r as never)
      const ok = { status: 'ok', n: 25, valor: 1.5 }
      r.totais.densidadeGeral = ok
      r.meses.forEach((m) => (m.densidadeGeral = ok))
    })
    expect(within(el).getByTestId('leitura-O18')).toHaveTextContent(
      'A densidade foi de 1,5 bug por card; entre os cards com bug, 2,5 (amostra pequena).',
    )
    expect(selos(el)).toHaveLength(1)
  })
  it('taxa de entrega limpa de 1 a 19 com pct: rótulo pelo percentual e selo com o n', async () => {
    const insuf = { status: 'insuficiente', k: 3, n: 5, minimo: 20, pct: 60 }
    const el = await montar('O18', <CartaoO18 filtros={FILTROS_FLUXO} />, (r: R) => {
      o18(20, true, true)(r as never)
      ;(r.totais as Record<string, unknown>).taxaLimpa = insuf
      r.meses.forEach((m) => (m.taxaLimpa = insuf))
    })
    const taxa = within(el).getByTestId('o18-taxa-limpa')
    expect(taxa).toHaveTextContent('taxa de entrega limpa')
    expect(taxa.textContent).not.toMatch(/só com 20/)
    expect(selos(el)).toHaveLength(1)
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 5 cards entregues')
    expect(within(el).getByTestId('leitura-O18')).toHaveTextContent(
      '60% (3 de 5, amostra pequena) das entregas saíram sem bug',
    )
  })
  it('taxa de entrega limpa sem pct: rótulo sem o mínimo e sem selo', async () => {
    const insuf = { status: 'insuficiente', k: 3, n: 5, minimo: 20 }
    const el = await montar('O18', <CartaoO18 filtros={FILTROS_FLUXO} />, (r: R) => {
      o18(20, true, true)(r as never)
      ;(r.totais as Record<string, unknown>).taxaLimpa = insuf
    })
    const taxa = within(el).getByTestId('o18-taxa-limpa')
    expect(taxa).toHaveTextContent('cards entregues (sem percentual: poucos cards)')
    expect(taxa.textContent).not.toMatch(/só com 20/)
    expect(selos(el)).toHaveLength(0)
  })
  it('(b2) sem valor nenhum: indisponível e sem selo', async () => {
    const el = await montar('O18', <CartaoO18 filtros={FILTROS_FLUXO} />, o18(4, false, false))
    expect(within(el).getByTestId('o18-dens-geral')).toHaveTextContent('indisponível')
    expect(selos(el)).toHaveLength(0)
    expect(within(el).getByTestId('o18-dens-geral-aviso')).toBeInTheDocument()
    expect(within(el).getByTestId('o18-dens-afetados-aviso')).toBeInTheDocument()
  })
  it('(c) n = 20: sem selo', async () => {
    const el = await montar('O18', <CartaoO18 filtros={FILTROS_FLUXO} />, o18(20, true, true))
    expect(within(el).getByTestId('o18-dens-geral')).toHaveTextContent('1,5')
    expect(selos(el)).toHaveLength(0)
  })
  it('(d) n = 1: selo no singular', async () => {
    const el = await montar('O18', <CartaoO18 filtros={FILTROS_FLUXO} />, o18(1, true, true))
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 1 card entregue.')
  })
  it('(e) a nota não cita o mínimo', () => expect(nota('O18')).not.toMatch(SEM_MINIMO))
})
