import { gerarBaseMock } from '@metricas-dspd/mock'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { describe, expect, it } from 'vitest'
import { buildApp } from '../src/app.js'
import { bancoDoMock } from './base-duble.js'
import { criarDublePg, type Respondedor } from './duble-pg.js'

// QA do K-592 L9 (decisão 11a, ADR 0039): pela API, com um dublê de banco que limita a amostra, o histograma do T7 e do S10,
// a série mensal das quatro esperas invisíveis e a série e a variação do P85 do O3 trazem valor de 1 a 19 itens (irmão com `n`),
// nada com 0 e o campo velho com 20 ou mais. BusinessMap e Acelerato nunca se misturam (cada teste lê uma fonte só).
const AGORA = new Date('2026-10-10T15:00:00Z')
const base = gerarBaseMock({ escala: 0.25 })
const mock = bancoDoMock(base)
/** O JSON da API, lido sem tipo (só em teste). */
type Solto = ReturnType<typeof JSON.parse>
type Linha = Record<string, unknown>
const t = (v: unknown): number =>
  v === null || v === undefined ? 0 : new Date(v as string | Date).getTime()

/** Mantém, por grupo, só os `n` cards entregues mais recentes (os outros entregues saem, com as transições); o resto fica. */
function limitarBM(
  porGrupo: (c: Linha) => string | null,
  n: number,
  extra: { anterior?: number; anteriorSemCiclo?: boolean } = {},
): Respondedor {
  const cards = mock({ texto: 'FROM dspd_bm.dim_card', valores: [] } as never) as Linha[]
  const corteAnterior = t('2026-04-09T23:59:59Z')
  const grupos = new Map<string, Linha[]>()
  for (const c of cards) {
    const g = porGrupo(c)
    if (g === null || c.concluido_em === null) continue
    grupos.set(g, [...(grupos.get(g) ?? []), c])
  }
  const fora = new Set<string>()
  for (const lista of grupos.values()) {
    const atual = lista
      .filter((c) => t(c.concluido_em) > corteAnterior)
      .sort((a, b) => t(b.concluido_em) - t(a.concluido_em))
    const ant = lista
      .filter((c) => t(c.concluido_em) <= corteAnterior)
      .sort((a, b) => t(b.concluido_em) - t(a.concluido_em))
    // `anterior` ausente: a janela do passado fica como está (so o que cai no período atual é limitado)
    atual.slice(n).forEach((c) => fora.add(c.card_id as string))
    if (extra.anterior !== undefined)
      ant.slice(extra.anterior).forEach((c) => fora.add(c.card_id as string))
  }
  // `anteriorSemCiclo`: os entregues da janela anterior ficam com todas as transições no mesmo instante (ciclo 0, P85 anterior 0)
  const zerados = new Map<string, number>()
  if (extra.anteriorSemCiclo === true)
    for (const c of cards)
      if (
        c.concluido_em !== null &&
        t(c.concluido_em) <= corteAnterior &&
        !fora.has(c.card_id as string)
      )
        zerados.set(c.card_id as string, t(c.concluido_em))
  return (c) => {
    const r = mock(c) as Linha[]
    if (c.texto.includes('FROM dspd_bm.dim_card'))
      return r
        .filter((x) => !fora.has(x.card_id as string))
        .map((x) =>
          zerados.has(x.card_id as string)
            ? {
                ...x,
                iniciado_em: new Date(t(x.concluido_em) - 1000),
                comprometido_em: new Date(t(x.concluido_em) - 2000),
              }
            : x,
        )
    if (c.texto.includes('FROM dspd_bm.vw_transicao_canonica')) {
      // transições do card espremidas nos segundos finais antes da entrega (ciclo de ~0 dia útil, que o `r2` arredonda a 0)
      const doCard = (id: string): Linha[] =>
        r.filter((x) => x.card_id === id).sort((a, b) => t(a.ocorrido_em) - t(b.ocorrido_em))
      return r
        .filter((x) => !fora.has(x.card_id as string))
        .map((x) => {
          const fim = zerados.get(x.card_id as string)
          if (fim === undefined) return x
          const lista = doCard(x.card_id as string)
          return { ...x, ocorrido_em: fim - (lista.length - 1 - lista.indexOf(x)) * 1000 }
        })
    }
    return r
  }
}
/** Idem para o Acelerato: os `n` chamados finalizados mais recentes por prioridade. */
function limitarAC(n: number): Respondedor {
  const ch = mock({ texto: 'FROM dspd_ac.dim_chamado', valores: [] } as never) as Linha[]
  const por = new Map<string, Linha[]>()
  for (const c of ch)
    if (c.data_finalizado !== null)
      por.set(c.prioridade as string, [...(por.get(c.prioridade as string) ?? []), c])
  const fora = new Set<string>()
  for (const l of por.values())
    l.sort((a, b) => t(b.data_finalizado) - t(a.data_finalizado))
      .slice(n)
      .forEach((c) => fora.add(c.chamado_id as string))
  return (c) => {
    const r = mock(c) as Linha[]
    if (
      c.texto.includes('FROM dspd_ac.dim_chamado') ||
      c.texto.includes('FROM dspd_ac.fato_etapa_chamado')
    )
      return r.filter((x) => !fora.has(x.chamado_id as string))
    return r
  }
}
async function ler(db: Respondedor, id: string): Promise<Solto> {
  const app = await buildApp({
    modoMock: true,
    db: criarDublePg(db).pool,
    agora: () => AGORA,
    nivelLog: 'silent',
  })
  const r = await app.inject(`/api/v1/metricas/${id}`)
  expect(r.statusCode, id).toBe(200)
  const j = r.json()
  expect(
    SCHEMAS_RESULTADO[id as keyof typeof SCHEMAS_RESULTADO].safeParse(j).success,
    `${id} dentro do schema`,
  ).toBe(true)
  return j
}
const soma = (f: { contagem: number }[]): number => f.reduce((s, x) => s + x.contagem, 0)
const Ns = [1, 5, 19]

describe('T7: histograma das frentes concluídas', () => {
  // o mock tem 9 frentes entregues na janela: 19 e 20 do T7 só o núcleo alcança (l9.histograma-espera.test.ts)
  it.each([1, 5, 9])(
    'n %i: insuficiente com as faixas e n (soma = n); sem isso não há valor',
    async (n) => {
      const j = await ler(
        limitarBM((c) => (c.granularidade === 'frente' ? 'f' : null), n),
        'T7',
      )
      expect(j.histograma).toMatchObject({ status: 'insuficiente', n, minimo: 20 })
      expect(soma(j.histograma.valor.faixas)).toBe(n)
    },
  )
  it('n 0: sem valor nenhum', async () => {
    const j = await ler(
      limitarBM((c) => (c.granularidade === 'frente' ? 'f' : null), 0),
      'T7',
    )
    expect(j.histograma.n).toBe(0)
    expect(j.histograma.status).toBe('insuficiente')
    expect(j.histograma).not.toHaveProperty('valor')
  })
  it('n 20 (limite): ok, sem aviso, soma 20 (se a base do mock chega a 20 frentes)', async () => {
    const cheio = await ler(mock, 'T7')
    const total = cheio.histograma.n as number
    if (total >= 20) {
      const j = await ler(
        limitarBM((c) => (c.granularidade === 'frente' ? 'f' : null), 20),
        'T7',
      )
      expect(j.histograma.status).toBe('ok')
      expect(soma(j.histograma.valor.faixas)).toBe(20)
    } else {
      expect(total).toBeLessThan(20) // o mock tem < 20 frentes: o 20 do T7 fica com o teste do núcleo (l9.histograma-espera.test.ts)
    }
  })
})

describe('S10 (Acelerato): histograma da atribuição', () => {
  it.each(Ns)(
    'n %i: histograma null e irmão com n e faixas somando n, em toda prioridade pequena',
    async (n) => {
      const j = await ler(limitarAC(n), 'S10')
      const pequenas = j.prioridades.filter((p: Solto) => p.n >= 1 && p.n < 20)
      expect(pequenas.length).toBeGreaterThan(0)
      if (n === 1) expect(j.prioridades.some((p: Solto) => p.n === 1)).toBe(true)
      for (const p of j.prioridades) {
        if (p.n === 0) {
          expect(p.histograma).toBeNull()
          expect(p).not.toHaveProperty('histogramaAmostraPequena')
        } else if (p.n < 20) {
          expect(p.histograma).toBeNull()
          expect(p.histogramaAmostraPequena.n).toBe(p.n)
          expect(soma(p.histogramaAmostraPequena.valor)).toBe(p.n)
        }
      }
    },
  )
  it('mock inteiro (igual ao de antes): com 20 ou mais o histograma vem e não há irmão; a pequena traz o irmão', async () => {
    const j = await ler(mock, 'S10')
    const grande = j.prioridades.find((p: Solto) => p.n >= 20)
    expect(grande).toBeDefined()
    expect(soma(grande.histograma)).toBe(grande.n)
    expect(grande).not.toHaveProperty('histogramaAmostraPequena')
    for (const p of j.prioridades.filter((x: Solto) => x.n < 20 && x.n > 0))
      expect(p.histogramaAmostraPequena.n).toBe(p.n)
  })
  it('n 20 exato: histograma ok e sem irmão', async () => {
    const j = await ler(limitarAC(20), 'S10')
    const p20 = j.prioridades.find((p: Solto) => p.n === 20)
    if (p20 !== undefined) {
      expect(soma(p20.histograma)).toBe(20)
      expect(p20).not.toHaveProperty('histogramaAmostraPequena')
    }
  })
})

const checarSerieEI = (segmentos: Solto[]): { ns: number[] } => {
  const ns: number[] = []
  for (const s of segmentos)
    for (const p of s.serie) {
      ns.push(p.n)
      if (p.n === 0) {
        expect(p.cliente).toBeNull()
        expect(p).not.toHaveProperty('medianasAmostraPequena')
      } else if (p.n < 20) {
        expect([p.cliente, p.time, p.indicePct]).toEqual([null, null, null])
        expect(p.medianasAmostraPequena.n).toBe(p.n)
        for (const k of ['cliente', 'time', 'indicePct'])
          expect(typeof p.medianasAmostraPequena.valor[k]).toBe('number')
      } else {
        expect(typeof p.cliente).toBe('number')
        expect(p).not.toHaveProperty('medianasAmostraPequena')
      }
    }
  return { ns }
}

describe('série mensal das quatro esperas invisíveis', () => {
  const casos: [string, (n: number) => Respondedor][] = [
    ['EI_FL1', (n) => limitarBM((c) => (c.granularidade === 'story' ? String(c.tipo) : null), n)],
    ['EI_FL2', (n) => limitarBM((c) => (c.granularidade === 'frente' ? 'f' : null), n)],
    ['EI_FL3', (n) => limitarBM((c) => (c.granularidade === 'projeto' ? 'p' : null), n)],
    ['EI_SUST', (n) => limitarAC(n)],
  ]
  for (const [id, lim] of casos) {
    it.each(Ns)(
      `${id} n %i: cada ponto com 1 a 19 traz o irmão com n; sem dado, nada`,
      async (n) => {
        const j = await ler(lim(n), id)
        const { ns } = checarSerieEI(j.segmentos)
        expect(Math.max(...ns)).toBeGreaterThanOrEqual(Math.min(n, 1))
        expect(ns.some((x) => x >= 1 && x < 20)).toBe(true)
      },
    )
    it(`${id} mock inteiro: mesma regra em todos os pontos`, async () => {
      checarSerieEI((await ler(mock, id)).segmentos)
    })
  }
  it('EI_FL1 com n 20 exato: ponto ok sem irmão (limite)', async () => {
    const j = await ler(
      limitarBM((c) => (c.granularidade === 'story' ? String(c.tipo) : null), 20),
      'EI_FL1',
    )
    const { ns } = checarSerieEI(j.segmentos)
    expect(ns).toContain(20)
  })
  it('FL1..FL3 são só do BusinessMap e EI_SUST só do Acelerato (sem mistura)', async () => {
    for (const id of ['EI_FL1', 'EI_FL2', 'EI_FL3'])
      expect((await ler(mock, id)).fonte).toBe('BusinessMap')
    expect((await ler(mock, 'EI_SUST')).fonte).toBe('Acelerato')
  })
})

describe('O3: série e variação do P85', () => {
  const regras = (classes: Solto[]): void => {
    for (const c of classes) {
      for (const p of c.serieP85) {
        if (p.n === 0) expect(p).not.toHaveProperty('p85AmostraPequena')
        else if (p.n < 20) {
          expect(p.p85).toBeNull()
          expect(p.p85AmostraPequena.n).toBe(p.n)
          expect(typeof p.p85AmostraPequena.valor).toBe('number')
        } else {
          expect(typeof p.p85).toBe('number')
          expect(p).not.toHaveProperty('p85AmostraPequena')
        }
      }
      const v = c.variacaoP85
      if (v.status === 'ok') {
        expect(v).not.toHaveProperty('variacaoPctAmostraPequena')
        expect(v).not.toHaveProperty('atualAmostraPequena')
        expect(v).not.toHaveProperty('anteriorAmostraPequena')
      }
      for (const k of [
        'atualAmostraPequena',
        'anteriorAmostraPequena',
        'variacaoPctAmostraPequena',
      ]) {
        if (v[k] !== undefined) {
          expect(v[k].n).toBeGreaterThanOrEqual(1)
          expect(v[k].n).toBeLessThan(20)
        }
      }
      if (v.variacaoPctAmostraPequena !== undefined) {
        const lados = [v.atualAmostraPequena?.n, v.anteriorAmostraPequena?.n].filter(
          (x) => x !== undefined,
        )
        expect(lados.length).toBeGreaterThan(0)
        expect(v.variacaoPct).toBeNull()
      }
    }
  }
  it.each(Ns)(
    'n %i nos dois lados: série e variação trazem valor com n, tudo pelo menor lado',
    async (n) => {
      const j = await ler(
        limitarBM((c) => (c.granularidade === 'story' ? String(c.tipo) : null), n, { anterior: n }),
        'O3',
      )
      regras(j.classes)
      const c = j.classes.find((x: Solto) => x.n === n)
      expect(c, `uma classe com n ${n}`).toBeDefined()
      const v = c.variacaoP85
      expect(v.status).toBe('indisponivel')
      expect(v.atual).toBeNull()
      expect(v.atualAmostraPequena.n).toBe(n)
      expect(v.anteriorAmostraPequena.n).toBe(n)
      expect(v.variacaoPctAmostraPequena.n).toBe(n)
      const ult = c.serieP85[c.serieP85.length - 1]
      expect(ult.p85AmostraPequena.n).toBe(ult.n)
    },
  )
  it('lado atual com 5 e anterior com 19: n da variação = 5 (o menor)', async () => {
    const lim = limitarBM((c) => (c.granularidade === 'story' ? String(c.tipo) : null), 5, {
      anterior: 19,
    })
    const j = await ler(lim, 'O3')
    regras(j.classes)
    const c = j.classes.find(
      (x: Solto) => x.n === 5 && x.variacaoP85.anteriorAmostraPequena?.n === 19,
    )
    expect(c).toBeDefined()
    expect(c.variacaoP85.variacaoPctAmostraPequena.n).toBe(5)
    expect(c.variacaoP85.atualAmostraPequena.n).toBe(5)
    expect(c.variacaoP85.anteriorAmostraPequena.n).toBe(19)
  })
  it('P85 anterior igual a 0 (ciclo 0): sem variação em percentual (nunca divisão por zero), resposta dentro do schema', async () => {
    const lim = limitarBM((c) => (c.granularidade === 'story' ? String(c.tipo) : null), 5, {
      anterior: 5,
      anteriorSemCiclo: true,
    })
    const j = await ler(lim, 'O3')
    const c = j.classes.find(
      (x: Solto) => x.n === 5 && x.variacaoP85.anteriorAmostraPequena?.valor === 0,
    )
    expect(c, 'classe com P85 anterior 0').toBeDefined()
    expect(c.variacaoP85).not.toHaveProperty('variacaoPctAmostraPequena')
    expect(c.variacaoP85.variacaoPct).toBeNull()
  })
  it('mock inteiro (igual ao de antes): classe com 20+ nos dois lados mantém variacaoPct e não ganha irmão', async () => {
    const j = await ler(mock, 'O3')
    regras(j.classes)
    const grande = j.classes.find((x: Solto) => x.variacaoP85.status === 'ok')
    expect(grande).toBeDefined()
    expect(typeof grande.variacaoP85.variacaoPct).toBe('number')
  })
  it('0 itens no período atual: sem série nem variação com valor', async () => {
    const j = await ler(
      limitarBM((c) => (c.granularidade === 'story' ? String(c.tipo) : null), 0, { anterior: 0 }),
      'O3',
    )
    regras(j.classes)
    for (const c of j.classes) {
      if (c.n === 0) {
        expect(c.variacaoP85.status).toBe('indisponivel')
        expect(c.variacaoP85).not.toHaveProperty('atualAmostraPequena')
        expect(c.variacaoP85).not.toHaveProperty('variacaoPctAmostraPequena')
      }
    }
  })
})

describe('abuso: contrato recusa n fora de 1 a 19 e histograma incoerente', () => {
  it('irmão do S10 com n negativo, 0 ou 20 é recusado pelo schema', async () => {
    const j = await ler(limitarAC(5), 'S10')
    const i = j.prioridades.findIndex((p: Solto) => p.histogramaAmostraPequena !== undefined)
    expect(i).toBeGreaterThanOrEqual(0)
    for (const n of [-1, 0, 20]) {
      const c = structuredClone(j)
      c.prioridades[i].histogramaAmostraPequena.n = n
      expect(SCHEMAS_RESULTADO.S10.safeParse(c).success, `n ${n}`).toBe(false)
    }
  })
  it('T7 insuficiente com valor e n negativo é recusado; com n 20 vira ok exigido', async () => {
    const j = await ler(
      limitarBM((c) => (c.granularidade === 'frente' ? 'f' : null), 5),
      'T7',
    )
    const c = structuredClone(j)
    c.histograma.n = -1
    expect(SCHEMAS_RESULTADO.T7.safeParse(c).success).toBe(false)
    const d = structuredClone(j)
    d.histograma.n = 20
    expect(SCHEMAS_RESULTADO.T7.safeParse(d).success).toBe(false)
  })
  it('ponto do O3 e da EI com irmão de n negativo é recusado', async () => {
    const o3 = await ler(
      limitarBM((c) => (c.granularidade === 'story' ? String(c.tipo) : null), 5, { anterior: 5 }),
      'O3',
    )
    const ci = o3.classes.findIndex((x: Solto) => x.n === 5)
    const a = structuredClone(o3)
    a.classes[ci].serieP85[a.classes[ci].serieP85.length - 1].p85AmostraPequena.n = -3
    expect(SCHEMAS_RESULTADO.O3.safeParse(a).success).toBe(false)
    const ei = await ler(
      limitarBM((c) => (c.granularidade === 'frente' ? 'f' : null), 5),
      'EI_FL2',
    )
    const b = structuredClone(ei)
    const pt = b.segmentos[0].serie.find((p: Solto) => p.medianasAmostraPequena !== undefined)
    pt.medianasAmostraPequena.n = -1
    expect(SCHEMAS_RESULTADO.EI_FL2.safeParse(b).success).toBe(false)
  })
  it('faixa vazia: nenhum irmão de histograma sai com faixas vazias ou soma diferente de n (motor)', async () => {
    for (const n of [1, 5, 19]) {
      const j = await ler(limitarAC(n), 'S10')
      for (const p of j.prioridades)
        if (p.histogramaAmostraPequena !== undefined) {
          expect(p.histogramaAmostraPequena.valor.length).toBeGreaterThan(0)
          expect(soma(p.histogramaAmostraPequena.valor)).toBe(p.n)
        }
    }
  })
})
