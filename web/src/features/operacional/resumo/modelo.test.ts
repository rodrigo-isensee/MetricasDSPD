import { describe, expect, it } from 'vitest'
import {
  fraseDaSerie,
  fraseDaSerieSla,
  marcacoesUnicas,
  mesPorExtenso,
  alertasDoResumo,
  numeroAcimaP95,
  numeroP85,
  numeroS1,
  numeroS2,
  numeroS3,
  numeroVazao,
  numeroVencidosInternos,
  serieConcluidos,
  serieP85,
  serieSla,
  serieVolume,
  tipoPredominante,
  tiposEmpatados,
  type PontoMensal,
} from './modelo'

const J = { inicio: '2026-07-18', fim: '2026-10-09' }
const classe = (tipo: string, n: number, status: 'ok' | 'insuficiente' = 'ok') => ({
  tipo,
  n,
  estatistica:
    status === 'ok'
      ? { status, n, valor: { p50: 4.4, p85: 9.4, p95: 15 }, janela: J }
      : { status, n, minimo: 20, janela: J },
})
const o3 = (...cs: ReturnType<typeof classe>[]) =>
  ({ classes: cs, base: { n: 0, unidade: 'itens' } }) as never

describe('número P85 (P1: tipo predominante, nunca entre tipos)', () => {
  it('escolhe o tipo com mais itens e rotula com ele', () => {
    const o = o3(classe('Bug', 30), classe('Melhoria', 90))
    expect(tipoPredominante(o)?.tipo).toBe('Melhoria')
    const n = numeroP85(o)
    expect(n).toMatchObject({
      id: 'p85',
      rotulo: 'Prazo seguro de entrega · Melhoria',
      valor: '9',
      secundario: 'Tempo típico: 50 de cada 100 itens saíram em até 4 dias úteis',
      leitura:
        '85 de cada 100 itens do tipo Melhoria foram entregues em até 9 dias úteis, contando do início do trabalho à entrega. Quanto menor, melhor.',
      base: 'Calculado com 90 itens entregues nas últimas 12 semanas, só do tipo mais frequente (Melhoria).',
      visao: 'semanal',
    })
    expect(numeroP85(o3(classe('Bug', 1))).base).toMatch(/^Calculado com 1 item entregue nas/)
  })
  it('empate no tipo predominante: ordem fixa do cartão O3, não a de chegada, e o rótulo diz "empate com"', () => {
    const a = o3(classe('Melhoria', 40), classe('Incidente', 40), classe('Bug interno', 40))
    const b = o3(classe('Bug interno', 40), classe('Melhoria', 40), classe('Incidente', 40))
    for (const o of [a, b]) {
      expect(tipoPredominante(o)?.tipo).toBe('Incidente')
      expect(tiposEmpatados(o)).toEqual(['Melhoria', 'Bug interno'])
      expect(numeroP85(o)).toMatchObject({
        rotulo: 'Prazo seguro de entrega · Incidente',
        base: 'Calculado com 40 itens entregues nas últimas 12 semanas, só do tipo mais frequente (Incidente). Melhoria e Bug interno têm a mesma quantidade.',
      })
    }
    // tipo fora do catálogo desempata por último, e por nome
    const c = o3(classe('Zeta', 5), classe('Alfa', 5), classe('Melhoria', 5))
    expect(tipoPredominante(c)?.tipo).toBe('Melhoria')
    expect(tiposEmpatados(c)).toEqual(['Alfa', 'Zeta'])
    expect(tiposEmpatados(o3())).toEqual([])
    expect(tiposEmpatados(o3(classe('Bug', 30), classe('Melhoria', 90)))).toEqual([])
  })
  it('abaixo de 20 itens não publica', () => {
    const n = numeroP85(o3(classe('Dívida técnica', 14, 'insuficiente')))
    expect(n.valor).toBeNull()
    expect(n.insuficiente).toBe('Amostra pequena: 14 itens entregues, sem prazo calculado.')
    expect(n.secundario).toBeUndefined()
  })
  it('L11 (11a): de 1 a 19 itens com valor do servidor, mostra o número com o aviso de amostra pequena e o n', () => {
    const c = {
      tipo: 'Dívida técnica',
      n: 14,
      estatistica: {
        status: 'insuficiente',
        n: 14,
        minimo: 20,
        valor: { p50: 3.2, p85: 8, p95: 12 },
        janela: J,
      },
    }
    const n = numeroP85(o3(c as never))
    expect(n.valor).toBe('8')
    expect(n.pequena).toBe('Amostra pequena: 14 itens. Use com cuidado.')
    expect(n.insuficiente).toBeUndefined()
    expect(n.secundario).toContain('3 dias úteis')
  })
  it('L11 (11a): na série mensal, o ponto pequeno com valor leva o n no texto', () => {
    const p = serieP85(
      {
        base: { n: 0, unidade: 'itens' },
        meses: [
          {
            mes: '2026-09',
            p85PorTipo: [
              {
                tipo: 'Bug',
                estatistica: {
                  status: 'insuficiente',
                  n: 1,
                  minimo: 20,
                  valor: { p50: 2, p85: 5, p95: 6 },
                  janela: J,
                },
              },
            ],
          },
        ],
      } as never,
      'Bug',
    )
    expect(p[0]).toMatchObject({ valor: 5, n: 1 })
    expect(p[0]?.texto).toBe('5 dias úteis (amostra pequena: 1 item)')
  })
  it('sem nenhuma classe', () => {
    const n = numeroP85(o3())
    expect(n).toMatchObject({
      valor: null,
      rotulo: 'Prazo seguro de entrega',
      base: 'Calculado com 0 itens entregues nas últimas 12 semanas.',
    })
    expect(n.insuficiente).toContain('0 itens')
  })
})

describe('número P85: empate com um só outro tipo', () => {
  it('usa o singular "tem" quando só um tipo empata com o predominante', () => {
    const o = o3(classe('Melhoria', 40), classe('Incidente', 40), classe('Bug', 10))
    expect(tiposEmpatados(o)).toEqual(['Melhoria'])
    expect(numeroP85(o).base).toBe(
      'Calculado com 40 itens entregues nas últimas 12 semanas, só do tipo mais frequente (Incidente). Melhoria tem a mesma quantidade.',
    )
  })
})

describe('alertas do Resumo', () => {
  it('alerta de código conhecido ganha o link; o de código sem link fica sem a chave rotuloLink', () => {
    const [com, sem] = alertasDoResumo([{ id: 'o2' }, { id: 'codigo-sem-link' }])
    if (!com || !sem) throw new Error('esperava dois alertas')
    expect(com.rotuloLink).toMatch(/^Ver os itens mais antigos/)
    expect(sem).not.toHaveProperty('rotuloLink')
    expect(sem).toEqual({ id: 'codigo-sem-link', rotuloMostrar: com.rotuloMostrar })
  })
})

describe('demais números', () => {
  const o4 = (semanas: { itens: number; emAndamento: boolean }[], faixa: unknown) =>
    ({ semanas, faixa, base: { n: 120, unidade: 'itens concluídos' } }) as never
  it('vazão: última semana fechada e a faixa; sem faixa publicada diz o n', () => {
    const a = numeroVazao(
      o4(
        [
          { itens: 9, emAndamento: false },
          { itens: 11, emAndamento: false },
          { itens: 2, emAndamento: true },
        ],
        {
          status: 'ok',
          n: 12,
          valor: { min: 8, max: 15, mediana: 11 },
          janela: J,
        },
      ),
    )
    expect(a).toMatchObject({
      valor: '11',
      unidade: 'itens entregues',
      base: 'Calculado com 120 itens entregues nas últimas 12 semanas.',
    })
    expect(a.secundario).toBe('Nas últimas 12 semanas, o ritmo variou de 8 a 15 itens por semana.')
    const b = numeroVazao(
      o4([{ itens: 1, emAndamento: false }], {
        status: 'insuficiente',
        n: 3,
        minimo: 20,
        janela: J,
      }),
    )
    expect(b).toMatchObject({ valor: '1', unidade: 'item entregue' })
    expect(b.secundario).toBe('Só 3 semanas com dados: ainda não mostramos a variação.')
    const c = numeroVazao(
      o4([{ itens: 2, emAndamento: true }], {
        status: 'insuficiente',
        n: 0,
        minimo: 20,
        janela: J,
      }),
    )
    expect(c).toMatchObject({ valor: null, unidade: 'itens entregues' })
  })
  it('acima do P95 e vencidos internos: status só quando há meta avaliada', () => {
    const base = { base: { n: 64, unidade: 'itens' } }
    expect(numeroAcimaP95({ ...base, acimaP95: 3, statusMeta: 'fora' } as never)).toMatchObject({
      valor: '3',
      unidade: 'itens',
      status: 'fora',
      meta: 'Esperado: nenhum item assim sem um plano de ação.',
      visao: 'diaria',
    })
    expect(
      numeroAcimaP95({ ...base, acimaP95: 1, statusMeta: 'sem-referencia' } as never).status,
    ).toBeUndefined()
    expect(numeroAcimaP95({ ...base, acimaP95: 1, statusMeta: 'dentro' } as never).unidade).toBe(
      'item',
    )
    expect(
      numeroVencidosInternos({ ...base, vencidosCausaInterna: 0, statusMeta: 'dentro' } as never),
    ).toMatchObject({
      valor: '0',
      status: 'dentro',
      meta: 'Esperado: zero.',
    })
    // 099: parte sem dado real (nulo): sem número, sem selo de meta, motivo em texto; nunca "0".
    const semDado = numeroVencidosInternos({
      ...base,
      vencidosCausaInterna: null,
      statusMeta: 'sem-referencia',
    } as never)
    expect(semDado).toMatchObject({
      valor: null,
      meta: 'Esperado: zero.',
      semDadoReal:
        'O quadro não registra o motivo do atraso, então não conseguimos contar. Quando esse campo for preenchido, o número aparece aqui.',
    })
    expect(semDado.status).toBeUndefined()
    expect(
      numeroVencidosInternos({
        ...base,
        vencidosCausaInterna: 2,
        statusMeta: 'sem-referencia',
      } as never).status,
    ).toBeUndefined()
  })
  const celula = (ok: boolean, meta: string) => ({
    taxa: ok
      ? { status: 'ok', k: 20, n: 25, pct: 80 }
      : { status: 'insuficiente', k: 1, n: 3, minimo: 20 },
    statusMeta: meta,
  })
  it('K-708: a base do S2 explica os fechados sem agente e os sem primeiro atendimento', () => {
    const s2 = (extra: object) =>
      ({
        base: { n: 500, unidade: 'chamados fechados' },
        prioridades: [
          {
            prioridade: 'P1',
            primeiroAtendimento: celula(true, 'dentro'),
            restauracao: celula(true, 'dentro'),
          },
        ],
        ...extra,
      }) as never
    const sem = numeroS2(s2({})).base
    expect(sem).not.toContain('por não ter agente')
    expect(sem).not.toContain('por não terem agente')
    expect(sem).not.toContain('primeiro atendimento')
    const com = numeroS2(s2({ foraSemAtribuicao: 7, semPrimeiroAtendimento: 1 })).base
    expect(com).toContain('7 chamados fechados ficaram fora desta conta por não terem agente')
    expect(com).toContain('1 chamado da base não tem o primeiro atendimento registrado')
    expect(numeroS2(s2({ foraSemAtribuicao: 0, semPrimeiroAtendimento: 0 })).base).toBe(sem)
    // Singular e plural de cada frase, e zero de um lado não apaga o outro.
    const um = numeroS2(s2({ foraSemAtribuicao: 1 })).base
    expect(um).toContain('1 chamado fechado ficou fora desta conta por não ter agente')
    expect(um).not.toContain('chamados fechados ficaram')
    expect(um).not.toContain('primeiro atendimento registrado')
    const varios = numeroS2(s2({ semPrimeiroAtendimento: 3 })).base
    expect(varios).toContain(
      '3 chamados da base não têm o primeiro atendimento registrado e ficam fora da coluna de primeiro atendimento.',
    )
    expect(varios).not.toContain('por não ter')
    expect(numeroS2(s2({ foraSemAtribuicao: 0, semPrimeiroAtendimento: 2 })).base).toContain(
      '2 chamados da base não têm o primeiro atendimento registrado',
    )
    expect(com).toContain('fica fora da coluna de primeiro atendimento.')
  })

  it('S2 e S1: k de m avaliadas, com status ou "não publicado"', () => {
    const base = { base: { n: 500, unidade: 'chamados fechados' } }
    const s2 = (ps: [boolean, string][]) =>
      ({
        ...base,
        prioridades: ps.map(([ok, m], i) => ({
          prioridade: `P${i + 1}`,
          primeiroAtendimento: celula(ok, m),
          restauracao: celula(ok, m),
        })),
      }) as never
    expect(
      numeroS2(
        s2([
          [true, 'fora'],
          [true, 'dentro'],
          [false, 'sem-referencia'],
        ]),
      ),
    ).toMatchObject({
      valor: '1 de 2',
      unidade: 'prioridades abaixo de 90%',
      status: 'fora',
    })
    expect(numeroS2(s2([[true, 'dentro']]))).toMatchObject({
      valor: '0 de 1',
      unidade: 'prioridade abaixo de 90%',
      status: 'dentro',
    })
    expect(numeroS2(s2([[true, 'dentro']])).pequena).toBeUndefined()
    const vazio = numeroS2(s2([[false, 'sem-referencia']]))
    expect(vazio.valor).toBeNull()
    expect(vazio.status).toBeUndefined()
    expect(vazio.insuficiente).toBe(
      'Nenhuma prioridade teve chamado resolvido nas últimas 12 semanas, então não há número para mostrar.',
    )
    const s1 = (ps: [string, boolean][]) =>
      ({
        ...base,
        prioridades: ps.map(([m, ok]) => ({
          restauracao: { statusMeta: m, estatistica: { status: ok ? 'ok' : 'insuficiente' } },
        })),
      }) as never
    expect(
      numeroS1(
        s1([
          ['fora', true],
          ['dentro', true],
        ]),
      ),
    ).toMatchObject({ valor: '1 de 2', status: 'fora', visao: 'sustentacao' })
    expect(numeroS1(s1([['dentro', true]]))).toMatchObject({ valor: '0 de 1', status: 'dentro' })
    expect(numeroS1(s1([['sem-referencia', false]])).valor).toBeNull()
    // D-06: o S1 escreve o alvo, como S2, O3, O2 e O12
    expect(numeroS1(s1([['dentro', true]])).meta).toBe(
      'Esperado: em cada prioridade, 50 de cada 100 chamados são resolvidos dentro do prazo combinado. Quanto menos prioridades fora do prazo, melhor.',
    )
  })
  it('S3: volume sempre publicado e P1+P2 em k de n quando há menos de 20', () => {
    const base = { base: { n: 951, unidade: 'chamados abertos' } }
    const ok = numeroS3({
      ...base,
      janela: { total: 951, p1p2: { status: 'ok', k: 65, n: 951, pct: 6.83 } },
    } as never)
    expect(ok).toMatchObject({ valor: '951', unidade: 'chamados abertos' })
    expect(ok.secundario).toBe('Urgentes, P1 (Crítico) e P2 (Alto): 7% (65 de 951)')
    const poucos = numeroS3({
      ...base,
      janela: { total: 1, p1p2: { status: 'insuficiente', k: 1, n: 1, minimo: 20 } },
    } as never)
    expect(poucos).toMatchObject({ valor: '1', unidade: 'chamado aberto' })
    expect(poucos.secundario).toBe(
      'Urgentes, P1 (Crítico) e P2 (Alto): 1 de 1 (amostra pequena: o percentual ainda não foi calculado)',
    )
  })
})

describe('séries mensais', () => {
  const mes = (m: string, extra: object) => ({
    mes: m,
    fimDoMes: `${m}-28`,
    janelaPercentis: J,
    ...extra,
  })
  const poucos = (n: number) =>
    `Amostra pequena: ${n} ${n === 1 ? 'item' : 'itens'}, sem valor calculado.`
  it('P85 do tipo escolhido; mês sem o tipo ou insuficiente fica sem valor', () => {
    const t = {
      base: { n: 0, unidade: 'itens' },
      meses: [
        mes('2026-08', { p85PorTipo: [classe('Melhoria', 40)], concluidos: 10 }),
        mes('2026-09', { p85PorTipo: [classe('Melhoria', 14, 'insuficiente')], concluidos: 0 }),
        mes('2026-10', { p85PorTipo: [classe('Bug', 40)], concluidos: 1 }),
      ],
    } as never
    expect(serieP85(t, 'Melhoria')).toEqual([
      { mes: '2026-08', valor: 9.4, n: 40, texto: '9 dias úteis' },
      { mes: '2026-09', valor: null, n: 14, texto: poucos(14) },
      { mes: '2026-10', valor: null, n: 0, texto: poucos(0) },
    ])
    expect(serieConcluidos(t).map((p) => [p.valor, p.texto])).toEqual([
      [10, '10 itens'],
      [0, '0 itens'],
      [1, '1 item'],
    ])
  })
  it('mês de janela incompleta (CA-1, CA-4): sem valor e sem base, mesmo com poucos itens ou com 30', () => {
    const t = {
      base: { n: 0, unidade: 'itens' },
      meses: [
        mes('2026-08', { p85PorTipo: [], janelaIncompleta: { historicoDesde: '2026-08-14' } }),
        mes('2026-09', {
          p85PorTipo: [classe('Melhoria', 30)],
          janelaIncompleta: { historicoDesde: '2026-08-14' },
        }),
      ],
    } as never
    const [a, b] = serieP85(t, 'Melhoria')
    expect(a).toEqual({
      mes: '2026-08',
      valor: null,
      n: null,
      texto:
        'Ainda não temos as 12 semanas completas deste mês: o histórico começa em 14/08/2026. Por isso não mostramos este número.',
      janelaIncompleta: '2026-08-14',
    })
    expect(b?.valor).toBeNull()
    expect(serieConcluidos(t).map((p) => p.janelaIncompleta)).toEqual([undefined, undefined])
  })
  it('prioridades fora do alvo em k de m avaliadas; m = 0 não publica; volume por mês', () => {
    const cel = (ok: boolean, meta: string) => ({
      taxa: ok
        ? { status: 'ok', k: 20, n: 25, pct: 80 }
        : { status: 'insuficiente', k: 1, n: 3, minimo: 20 },
      statusMeta: meta,
    })
    const pr = (ps: [boolean, string][]) =>
      ps.map(([ok, m], i) => ({
        prioridade: `P${i + 1}`,
        primeiroAtendimento: cel(ok, m),
        restauracao: cel(ok, m),
      }))
    const t = {
      meses: [
        {
          mes: '2026-08',
          fimDoMes: '2026-08-31',
          janela: J,
          prioridades: pr([
            [true, 'fora'],
            [true, 'dentro'],
            [false, 'sem-referencia'],
          ]),
          volume: 300,
        },
        {
          mes: '2026-09',
          fimDoMes: '2026-09-30',
          janela: J,
          prioridades: pr([[false, 'sem-referencia']]),
          volume: 1,
        },
      ],
    } as never
    // D-08: a frase diz o que foi contado (abaixo de 90%)
    expect(fraseDaSerieSla([{ mes: '2026-09', valor: 2, n: 5, texto: '2 de 5 prioridades' }])).toBe(
      'Em setembro: 2 de 5 prioridades ficaram com menos de 90% dos chamados no prazo.',
    )
    expect(fraseDaSerieSla([{ mes: '2026-09', valor: 1, n: 5, texto: '1 de 5 prioridades' }])).toBe(
      'Em setembro: 1 de 5 prioridades ficou com menos de 90% dos chamados no prazo.',
    )
    expect(fraseDaSerieSla([])).toBe('')
    expect(fraseDaSerieSla([{ mes: '2026-07', valor: null, n: 0, texto: 'não publicado' }])).toBe(
      'Em julho: não publicado',
    )
    expect(
      fraseDaSerieSla([
        {
          mes: '2026-07',
          valor: null,
          n: null,
          texto:
            'Ainda não temos as 12 semanas completas deste mês: o histórico começa em 14/08/2026. Por isso não mostramos este número.',
          janelaIncompleta: '2026-08-14',
        },
      ]),
    ).toBe(
      'Em julho, ainda não temos as 12 semanas completas deste mês: o histórico começa em 14/08/2026. Por isso não mostramos este número.',
    )
    expect(fraseDaSerieSla([{ mes: '2026-07', valor: 0, n: null, texto: '0' }])).toBe(
      'Em julho: nenhuma prioridade avaliada.',
    )
    expect(serieSla(t)).toEqual([
      { mes: '2026-08', valor: 1, n: 2, texto: '1 de 2 prioridades' },
      {
        mes: '2026-09',
        valor: null,
        n: 0,
        motivo: 'sem prioridade avaliada',
        texto:
          'Nenhuma prioridade teve chamado resolvido neste mês, então não há número para mostrar.',
      },
    ])
    expect(serieVolume(t).map((p) => p.texto)).toEqual(['300 chamados', '1 chamado'])
  })
  it('SLA pela 11a: prioridade de amostra pequena entra em m e k, com o selo e a lista na frase (CA-1, CA-3, CA-8)', () => {
    const grande = (meta: string) => ({
      taxa: { status: 'ok', k: 20, n: 25, pct: 80 },
      statusMeta: meta,
    })
    const pequena = (n: number, valor: string) => ({
      taxa: { status: 'insuficiente', k: 1, n, minimo: 20, pct: 50 },
      statusMeta: 'sem-referencia',
      statusMetaAmostraPequena: { n, valor },
    })
    const vazia = {
      taxa: { status: 'insuficiente', k: 0, n: 0, minimo: 20 },
      statusMeta: 'sem-referencia',
    }
    const prioridades = [
      { prioridade: 'P1', primeiroAtendimento: grande('fora'), restauracao: grande('dentro') },
      {
        prioridade: 'P3',
        primeiroAtendimento: pequena(4, 'fora'),
        restauracao: pequena(4, 'fora'),
      },
      {
        prioridade: 'P4',
        primeiroAtendimento: pequena(12, 'dentro'),
        restauracao: pequena(12, 'dentro'),
      },
      { prioridade: 'P5', primeiroAtendimento: pequena(1, 'dentro'), restauracao: vazia },
      { prioridade: 'P2', primeiroAtendimento: vazia, restauracao: vazia },
    ]
    const t = {
      meses: [{ mes: '2026-09', fimDoMes: '2026-09-30', janela: J, prioridades, volume: 9 }],
    } as never
    const [ponto] = serieSla(t)
    expect(ponto).toMatchObject({
      valor: 2,
      n: 4,
      texto: '2 de 4 prioridades (amostra pequena em 3)',
      amostraPequena: [
        { prioridade: 'P3', n: 4 },
        { prioridade: 'P4', n: 12 },
        { prioridade: 'P5', n: 1 },
      ],
    })
    expect(fraseDaSerieSla([ponto!])).toBe(
      'Em setembro: 2 de 4 prioridades ficaram com menos de 90% dos chamados no prazo. Amostra pequena em 3 delas: P3 com 4 chamados, P4 com 12 chamados, P5 com 1 chamado. O número é calculado, mas com poucos chamados pode mudar muito de um mês para o outro.',
    )
    // o cartão S2 do Resumo conta igual à série (mesma função)
    const card = numeroS2({ prioridades, base: { n: 60 } } as never)
    expect(card.valor).toBe('2 de 4')
    expect(card.pequena).toBe(
      'Amostra pequena em 3 prioridades: P3 com 4 chamados, P4 com 12 chamados, P5 com 1 chamado. O número é calculado, mas com poucos chamados pode mudar muito de um mês para o outro.',
    )
    expect(JSON.stringify(serieSla(t))).not.toContain('20 chamados ou mais')
  })
  it('SLA pela 11a: uma prioridade só, de amostra pequena, diz "1 de 1 prioridade" no singular', () => {
    const pequena = {
      taxa: { status: 'insuficiente', k: 1, n: 3, minimo: 20, pct: 33 },
      statusMeta: 'sem-referencia',
      statusMetaAmostraPequena: { n: 3, valor: 'fora' },
    }
    const t = {
      meses: [
        {
          mes: '2026-09',
          fimDoMes: '2026-09-30',
          janela: J,
          prioridades: [{ prioridade: 'P2', primeiroAtendimento: pequena, restauracao: pequena }],
          volume: 3,
        },
      ],
    } as never
    expect(serieSla(t)[0]!.texto).toBe('1 de 1 prioridade (amostra pequena em 1)')
  })
  it('SLA: mês de janela incompleta sai sem valor e sem base, antes de qualquer outro motivo (CA-1, CA-4)', () => {
    const t = {
      meses: [
        {
          mes: '2026-08',
          janela: J,
          prioridades: [],
          volume: 7,
          janelaIncompleta: { historicoDesde: '2026-08-14' },
        },
      ],
    } as never
    expect(serieSla(t)).toEqual([
      {
        mes: '2026-08',
        valor: null,
        n: null,
        texto:
          'Ainda não temos as 12 semanas completas deste mês: o histórico começa em 14/08/2026. Por isso não mostramos este número.',
        janelaIncompleta: '2026-08-14',
      },
    ])
    expect(serieVolume(t)).toEqual([{ mes: '2026-08', valor: 7, n: 7, texto: '7 chamados' }])
  })
})

describe('frase de leitura e utilidades', () => {
  const p = (mes: string, valor: number | null, texto: string): PontoMensal => ({
    mes,
    valor,
    n: valor,
    texto,
  })
  it('compara com o mês anterior, sem adjetivos', () => {
    expect(
      fraseDaSerie([p('2026-08', 16, '16 dias úteis'), p('2026-09', 14, '14 dias úteis')], true),
    ).toBe('Em setembro: 14 dias úteis, 2 a menos que em agosto.')
    expect(fraseDaSerie([p('2026-08', 10, '10'), p('2026-09', 14, '14')], true)).toBe(
      'Em setembro: 14, 4 a mais que em agosto.',
    )
    // a diferença sai dos números como aparecem na tela: 14,4 -> 14 e 12,6 -> 13 dão "1 a menos"
    expect(fraseDaSerie([p('2026-08', 14.4, '14'), p('2026-09', 12.6, '13')], true)).toBe(
      'Em setembro: 13, 1 a menos que em agosto.',
    )
    expect(fraseDaSerie([p('2026-08', 14, '14'), p('2026-09', 14, '14')], true)).toBe(
      'Em setembro: 14, igual a agosto.',
    )
  })
  it('sem comparação: sem mês anterior, anterior sem valor, ou comparar desligado', () => {
    expect(fraseDaSerie([p('2026-09', 14, '14')], true)).toBe('Em setembro: 14.')
    expect(fraseDaSerie([p('2026-08', null, 'x'), p('2026-09', 14, '14')], true)).toBe(
      'Em setembro: 14.',
    )
    expect(fraseDaSerie([p('2026-08', 1, '1'), p('2026-09', 14, '14')], false)).toBe(
      'Em setembro: 14.',
    )
  })
  it('último mês sem valor diz que não foi publicado; série vazia, nada', () => {
    expect(fraseDaSerie([p('2026-09', null, 'poucos itens (n=14)')], true)).toBe(
      'Em setembro: poucos itens (n=14)',
    )
    expect(fraseDaSerie([], true)).toBe('')
  })
  it('mês por extenso e mudanças de critério sem repetição', () => {
    expect(mesPorExtenso('2026-03')).toBe('março')
    const m = { id: 'a', data: '2026-06-10', descricao: 'x' }
    expect(
      marcacoesUnicas({ serie: [m], janela: [m, { ...m, id: 'b' }] }).map((x) => x.id),
    ).toEqual(['a', 'b'])
  })
})

describe('L11 (11a): singular e plural da amostra pequena', () => {
  const pequena = (n: number, valor?: object) => ({
    tipo: 'Bug',
    n,
    estatistica: { status: 'insuficiente', n, minimo: 20, janela: J, ...(valor ? { valor } : {}) },
  })
  const V = { p50: 2, p85: 5, p95: 6 }
  it('P85 com 1 item e valor: o aviso diz "1 item"; com 2, "2 itens"', () => {
    expect(numeroP85(o3(pequena(1, V) as never)).pequena).toBe(
      'Amostra pequena: 1 item. Use com cuidado.',
    )
    expect(numeroP85(o3(pequena(2, V) as never)).pequena).toBe(
      'Amostra pequena: 2 itens. Use com cuidado.',
    )
  })
  it('P85 com 1 item e sem valor: "1 item entregue"; com 3, "3 itens entregues"', () => {
    expect(numeroP85(o3(pequena(1) as never)).insuficiente).toBe(
      'Amostra pequena: 1 item entregue, sem prazo calculado.',
    )
    expect(numeroP85(o3(pequena(3) as never)).insuficiente).toBe(
      'Amostra pequena: 3 itens entregues, sem prazo calculado.',
    )
  })
  it('S3: urgentes com percentual e poucos chamados dizem "chamado" (1) e "chamados" (5)', () => {
    const s3 = (n: number) =>
      ({
        base: { n, unidade: 'chamados abertos' },
        janela: { total: n, p1p2: { status: 'insuficiente', k: 1, n, minimo: 20, pct: 20 } },
      }) as never
    expect(numeroS3(s3(1)).secundario).toBe(
      'Urgentes, P1 (Crítico) e P2 (Alto): 20% (1 de 1 chamado, amostra pequena)',
    )
    expect(numeroS3(s3(5)).secundario).toBe(
      'Urgentes, P1 (Crítico) e P2 (Alto): 20% (1 de 5 chamados, amostra pequena)',
    )
  })
  it('série P85: mês sem valor com 1 item diz "1 item"; mês pequeno com valor, "1 item" e "2 itens"', () => {
    const mes = (m: string, c: object) => ({
      mes: m,
      fimDoMes: `${m}-28`,
      janelaPercentis: J,
      concluidos: 0,
      p85PorTipo: [c],
    })
    const t = {
      base: { n: 0, unidade: 'itens' },
      meses: [
        mes('2026-08', pequena(1)),
        mes('2026-09', pequena(2, V)),
        mes('2026-10', pequena(1, V)),
        mes('2026-11', {
          tipo: 'Bug',
          n: 30,
          estatistica: { status: 'ok', n: 30, valor: V, janela: J },
        }),
      ],
    } as never
    const s = serieP85(t, 'Bug')
    expect(s[0]?.texto).toBe('Amostra pequena: 1 item, sem valor calculado.')
    expect(s[1]?.texto).toBe('5 dias úteis (amostra pequena: 2 itens)')
    expect(s[2]?.texto).toBe('5 dias úteis (amostra pequena: 1 item)')
    expect(s[3]?.texto).toBe('5 dias úteis')
  })
})

describe('K-826: o aviso do Resumo usa a unidade da base', () => {
  it('P85 com valor e amostra pequena diz "card" e "cards", nunca "item"', () => {
    const pequena = (n: number) => ({
      tipo: 'Bug',
      n,
      estatistica: {
        status: 'insuficiente',
        n,
        minimo: 20,
        janela: J,
        valor: { p50: 2, p85: 5, p95: 6 },
      },
    })
    const o3Cards = (n: number) =>
      ({ classes: [pequena(n)], base: { n, unidade: 'cards' } }) as never
    expect(numeroP85(o3Cards(1)).pequena).toBe('Amostra pequena: 1 card. Use com cuidado.')
    expect(numeroP85(o3Cards(4)).pequena).toBe('Amostra pequena: 4 cards. Use com cuidado.')
  })
})
