import { beforeAll, describe, expect, it } from 'vitest'
import {
  FASE_DA_ETAPA,
  FASES_DETECCAO,
  MOTIVOS_BLOQUEIO,
  type EtapaDeteccao,
} from '@metricas-dspd/contratos'
import {
  acelerato,
  calcularMetrica,
  businessmap,
  diaLocal,
  ehDiaUtil,
  horasUteisEntre,
  CALENDARIO_PADRAO as cal,
} from '@metricas-dspd/metricas'
import { MATRIZ_PRIORIDADE } from '@metricas-dspd/metricas/acelerato'
import { gerarBaseMock, type BaseMock } from '.'
import { derivar, hashJson } from './prng'
import { sortearLatencia } from './latencia'

let base: BaseMock
let hoje: number
beforeAll(() => {
  base = gerarBaseMock()
  hoje = Date.parse(base.config.hoje)
})

describe('determinismo', () => {
  it('mesma semente gera a mesma base; semente diferente, outra', () => {
    const b = gerarBaseMock({ escala: 0.2 })
    expect(hashJson(gerarBaseMock({ escala: 0.2 }))).toBe(hashJson(b))
    expect(hashJson(gerarBaseMock({ escala: 0.2, semente: 7 }))).not.toBe(hashJson(b))
  })
  it('gera a base completa em menos de 1,5 s de CPU, calibrado (ADR 0003, D6)', () => {
    // Tempo de CPU (user+system), não relógio: máquina carregada não infla a medida. O limite sobe na
    // proporção da calibração contra o trabalho de referência (como em desempenho.test.ts), com teto 2x.
    const cpuMs = (): number => {
      const u = process.cpuUsage()
      return (u.user + u.system) / 1000
    }
    const referencia = (): void => {
      const m = new Map<number, number[]>()
      for (let i = 0; i < 60_000; i++) {
        const k = (i * 2654435761) % 5003
        const l = m.get(k) ?? []
        l.push(Math.sqrt(i) * 1.0001)
        m.set(k, l)
      }
      for (const l of m.values()) l.sort((a, b) => b - a)
    }
    const medir = (fn: () => void): number => {
      const t0 = cpuMs()
      fn()
      return cpuMs() - t0
    }
    referencia() // aquecimento do JIT
    const amostras = Array.from({ length: 7 }, () => medir(referencia)).sort((a, b) => a - b)
    const REF_OCIOSA_MS = 3.3
    const fator = Math.min(2, Math.max(1, (amostras[3] ?? 0) / REF_OCIOSA_MS))
    const ms = medir(() => void gerarBaseMock())
    console.info(
      `gerador: ${ms.toFixed(0)} ms de CPU (limite ${(1500 * fator).toFixed(0)} ms, fator ${fator.toFixed(2)})`,
    )
    expect(ms).toBeLessThan(1500 * fator)
  })

  it('hash da base padrão e da escala 0,2: regravado no B11a, no ajuste do O23 (originais: 924448d4 e b2bfd4c0), no D3 do 099 (unidade dos prazos em config.alvos; escala 0,2 era 824092e4) e no D3b do 099 (dia útil da Sustentação de 528 min no calendário e nos alvos do mock; escala 0,2 era 345c5682) e no K-314 do 099 (exibir_primeiro_atendimento e exibir_restauracao em config.alvos; base era dd6787b1 e escala 0,2 era 5f03955c) e no pedido 105 (Intangível deixou de ser classe: Dívida técnica passa a Prioritário e o SLE ganha a linha; base era 52378641 e escala 0,2 era bf154cb8) e no D6a do 105 (avaliacao_problema com o valor real "Não aplicável e com justificativa"; base era 61ce1180, escala 0,2 era f7437c34, Acelerato era 930570e9 e 692530cf) e no E7.100 do 105 (DimCard.prioridade nativa do BusinessMap e SLE por nível; base era b6a3c384 e escala 0,2 era 649ba93c; bug tem prioridade igual à severidade) e no O14 por Origem da demanda do 110 (origem_campo49 no mock; base era c2340ec0) e no K-298 do 110 (Marketing e Vendas fica com a 1ª de cada 3 stories; base era c2340ec0 e escala 0,2 era cd0baeed)', () => {
    expect(hashJson(base)).toBe('829a31b4')
    expect(hashJson(gerarBaseMock({ escala: 0.2 }))).toBe('bbd0ba1c')
  })

  it('as duas bases usam o mesmo "hoje" (padrão e personalizado), e o contexto também', () => {
    const custom = gerarBaseMock({ escala: 0.1, semente: 5, hoje: '2026-05-15T18:00:00-03:00' })
    for (const [b, esperado] of [
      [base, '2026-10-09'],
      [custom, '2026-05-15'],
    ] as const) {
      const bm = businessmap.criarContextoBM(b.bm, b.config.hoje, cal)
      const ac = acelerato.criarContextoAC(b.ac, b.config.hoje, cal)
      expect(bm.hojeIso).toBe(ac.hojeIso)
      expect(bm.hojeIso).toBe(esperado)
      expect(bm.hoje).toBe(ac.hoje)
    }
  })

  it('latência simulada: sorteio com semente, sempre entre 150 e 400 ms, reproduzível', () => {
    const sorteios = (semente: number) => {
      const rng = derivar(semente, 'latencia')
      return Array.from({ length: 200 }, () => sortearLatencia(rng))
    }
    const a = sorteios(1)
    expect(a).toEqual(sorteios(1))
    expect(a.every((ms) => ms >= 150 && ms <= 400)).toBe(true)
    expect(new Set(a).size).toBeGreaterThan(20)
  })
})

describe('invariantes do BusinessMap', () => {
  it('hierarquia: todo card_pai existe e tem granularidade imediatamente superior', () => {
    const ids = new Map(base.bm.cards.map((c) => [c.card_id, c]))
    const ordem = { story: 0, frente: 1, projeto: 2 } as const
    for (const c of base.bm.cards) {
      if (!c.card_pai) continue
      const pai = ids.get(c.card_pai)
      expect(pai, `pai de ${c.card_id}`).toBeDefined()
      expect(c.granularidade, 'granularidade do card gerado').not.toBeNull()
      expect(ordem[pai?.granularidade ?? 'story']).toBe(ordem[c.granularidade ?? 'story'] + 1)
    }
    expect(
      base.bm.cards.some(
        (c) => c.granularidade === 'story' && c.card_pai === null && c.tipo === 'Melhoria',
      ),
    ).toBe(true)
  })

  it('marcos em ordem, nada depois de hoje, e coerentes com as transições', () => {
    const idx = businessmap.indexarBM(base.bm, cal)
    for (const m of idx.marcos) {
      const c = m.card
      expect(c.criado_em).toBeLessThanOrEqual(hoje)
      const seq = [c.criado_em, c.comprometido_em, c.iniciado_em, c.concluido_em].filter(
        (x): x is number => x !== null,
      )
      expect(seq).toEqual([...seq].sort((a, b) => a - b))
      expect(seq.at(-1) ?? 0).toBeLessThanOrEqual(hoje)
      expect(m.entrega).toBe(c.concluido_em)
      const trs = idx.transicoesPorCard.get(c.card_id) ?? []
      expect(trs[0]?.coluna_origem ?? null).toBeNull()
      expect(trs.at(-1)?.coluna_destino ?? null).toBe(c.coluna_atual)
    }
  })

  it('colunas de fila começam por "Aguardando" ou "Pronto para" e transições têm tipo coerente', () => {
    for (const col of base.bm.colunas.filter((c) => c.tipo_coluna === 'fila')) {
      expect(col.coluna).toMatch(/^(Aguardando|Pronto para)/)
    }
    expect(base.bm.transicoes.every((t) => t.timestamp <= hoje)).toBe(true)
  })

  it('cards arquivados e excluídos permanecem na base; existem reaberturas, bloqueios e todos os motivos', () => {
    expect(base.bm.cards.some((c) => c.arquivado_em !== null && c.motivo_descarte)).toBe(true)
    expect(base.bm.cards.some((c) => c.excluido_em !== null)).toBe(true)
    expect(base.bm.transicoes.some((t) => t.direcao === 'retorno')).toBe(true)
    expect(new Set(base.bm.bloqueios.map((b) => b.motivo))).toEqual(new Set(MOTIVOS_BLOQUEIO))
    expect(base.bm.bloqueios.some((b) => b.fim === null)).toBe(true)
    expect(new Set(base.bm.cards.map((c) => c.fase_deteccao).filter(Boolean))).toEqual(
      new Set(FASES_DETECCAO),
    )
  })

  it('K-623b: todo bug com fase tem etapa da mesma fase; o bug de Produção só cai em etapa de Produção', () => {
    const comFase = base.bm.cards.filter((c) => c.fase_deteccao !== null)
    expect(comFase.length).toBeGreaterThan(0)
    for (const c of comFase) {
      expect(c.etapa_deteccao).not.toBeNull()
      expect(FASE_DA_ETAPA[c.etapa_deteccao as EtapaDeteccao]).toBe(c.fase_deteccao)
    }
    expect(
      base.bm.cards.filter((c) => c.fase_deteccao === null).every((c) => !c.etapa_deteccao),
    ).toBe(true)
  })

  it('há histórico de 12+ meses, 6 equipes, 5+ sistemas e 2+ mudanças de critério', () => {
    const primeiro = base.bm.cards.reduce((m, c) => Math.min(m, c.criado_em), Infinity)
    expect((hoje - primeiro) / 86_400_000).toBeGreaterThan(365)
    expect(new Set(base.bm.cards.map((c) => c.equipe)).size).toBeGreaterThanOrEqual(6)
    expect(new Set(base.bm.cards.map((c) => c.sistema)).size).toBeGreaterThanOrEqual(5)
    expect(base.bm.config.criterios.length).toBeGreaterThanOrEqual(2)
  })

  it('nenhum nome de pessoa: apenas pseudônimos "Pessoa NN"', () => {
    const nomes = new Set([
      ...base.bm.cards.flatMap((c) => c.responsaveis),
      ...base.bm.transicoes.map((t) => t.usuario),
    ])
    for (const n of nomes) expect(n).toMatch(/^Pessoa \d{2}$/)
    expect(base.bm.cards.some((c) => /Pessoa/.test(c.titulo))).toBe(false)
  })
})

describe('requisitos de UX da seção 9.2', () => {
  const f = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' as const } }
  const ctx = () => businessmap.criarContextoBM(base.bm, base.config.hoje, cal)

  it('há tipo, classe de serviço e sistema com menos de 20 itens, e outros com mais', () => {
    const o3 = businessmap.calcularO3(ctx(), f)
    expect(o3.classes.some((c) => c.estatistica.status === 'insuficiente' && c.n > 0)).toBe(true)
    expect(o3.classes.some((c) => c.estatistica.status === 'ok')).toBe(true)
    const t1 = businessmap.calcularT1(ctx(), f)
    expect(t1.classes.some((c) => c.estatistica.status === 'insuficiente' && c.n > 0)).toBe(true)
    expect(t1.classes.some((c) => c.estatistica.status === 'ok')).toBe(true)
    const t5 = businessmap.calcularT5(ctx(), f)
    expect(t5.porSistema.some((g) => g.estatistica.status === 'insuficiente')).toBe(true)
    expect(t5.porSistema.some((g) => g.estatistica.status === 'ok')).toBe(true)
  })

  it('há itens acima do P95, backlog > 180 dias, bloqueados agora, as 4 responsabilidades, escopo adicionado e iniciativas sem ficha', () => {
    const c = ctx()
    expect(businessmap.calcularO2(c, f).acimaP95).toBeGreaterThan(0)
    expect(businessmap.calcularO10(c, f).acimaDe180.time).toBeGreaterThan(0)
    expect(businessmap.calcularBloqueados(c, f).itens.length).toBeGreaterThan(0)
    const resp = businessmap.calcularO12(c, { ...f, periodo: { tipo: '12m' } }, true).totais
      .porResponsabilidade as NonNullable<
      ReturnType<typeof businessmap.calcularO12>['totais']['porResponsabilidade']
    >
    expect(Object.values(resp).every((n) => n > 0)).toBe(true)
    expect(businessmap.calcularT9(c, f).projetosComEscopoCrescido).toBeGreaterThan(0)
    expect(businessmap.calcularE3(c, f).semFicha).toBeGreaterThanOrEqual(2)
  })

  it('P1 tem menos de 20 chamados na janela e as demais prioridades têm mais', () => {
    const c = acelerato.criarContextoAC(base.ac, base.config.hoje, cal)
    const s1 = acelerato.calcularS1(c, { equipe: [], prioridade: [], periodo: { tipo: '6m' } })
    expect(s1.prioridades.find((p) => p.prioridade === 'P1')?.restauracao.estatistica.status).toBe(
      'insuficiente',
    )
    expect(s1.prioridades.find((p) => p.prioridade === 'P3')?.restauracao.estatistica.status).toBe(
      'ok',
    )
  })
})

describe('invariantes do Acelerato', () => {
  it('prioridade segue a matriz Impacto x Urgência, salvo ajuste manual', () => {
    for (const c of base.ac.chamados) {
      const matriz = MATRIZ_PRIORIDADE[c.impacto][c.urgencia]
      if (!c.prioridade_ajustada_manualmente) expect(c.prioridade).toBe(matriz)
      else expect(c.prioridade).not.toBe(matriz)
    }
  })
  it('status_sla_r só em concluídos; abertos sem data_finalizado; nada depois de hoje', () => {
    for (const c of base.ac.chamados) {
      if (c.status_sla_r !== null) expect(c.status).toBe('Concluído')
      if (c.status === 'Aberto') expect(c.data_finalizado).toBeNull()
      expect(c.aberto_em).toBeLessThanOrEqual(hoje)
      expect(c.data_finalizado ?? 0).toBeLessThanOrEqual(hoje)
    }
  })
  it('população DSPD-SSSC: só a organização, fila e equipes do briefing; P1 em todo crítico coordenado', () => {
    for (const c of base.ac.chamados) {
      expect(c.organizacao).toBe('DSPD Sustentação')
      expect(c.tipo_fila).toBe('DSPD - SSSC')
      expect(['SSSC TOTVS', 'SSSC SENIOR', 'SSSC FLUIG']).toContain(c.equipe)
      if (c.prioridade === 'P1') expect(c.incidente_critico_coordenado).toBe(true)
    }
  })
  it('etapas em ordem por chamado e a soma dos totalizadores é o tempo de vida (aberto → encerrado)', () => {
    const idx = acelerato.criarContextoAC(base.ac, base.config.hoje, cal).idx
    for (const x of idx.chamados.filter((y) => y.fechado).slice(0, 300)) {
      for (let i = 1; i < x.etapas.length; i++)
        expect(x.etapas[i]?.entrada).toBeGreaterThanOrEqual(x.etapas[i - 1]?.entrada ?? 0)
      const vida = horasUteisEntre(x.c.aberto_em, x.c.data_finalizado ?? 0, cal)
      expect(x.vidaHU).toBeCloseTo(vida, 6)
    }
  })
  it('dia da abertura cai em dia útil', () => {
    expect(
      base.ac.chamados.slice(0, 500).every((c) => ehDiaUtil(diaLocal(c.aberto_em, cal), cal)),
    ).toBe(true)
  })
})

describe('Visão geral: alerta O10_BACKLOG_180 (F3)', () => {
  it('é gerado se e somente se o backlog tem itens com mais de 180 dias', () => {
    const bm = businessmap.criarContextoBM(base.bm, base.config.hoje, cal)
    const ac = acelerato.criarContextoAC(base.ac, base.config.hoje, cal)
    const f = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' as const } }
    const acima = businessmap.calcularO10(bm, f).acimaDe180.time
    const g = calcularMetrica('VISAO_GERAL', {} as never, { bm, ac })
    expect(g.alertas.some((a) => a.codigo === 'O10_BACKLOG_180')).toBe(acima > 0)
  })
})

describe('O7: saldo acumulado (F4)', () => {
  it('é a soma semanal de chegadas menos saídas no período filtrado e ordena a tabela', () => {
    const bm = businessmap.criarContextoBM(base.bm, base.config.hoje, cal)
    const f = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' as const } }
    const r = businessmap.calcularO7(bm, f)
    const acum = r.porTipo.map((t) => t.saldoAcumulado)
    expect(acum).toEqual([...acum].sort((a, b) => b - a))
    // período de 12 semanas dentro da janela mínima de 6 meses: o acumulado cobre só o período filtrado
    for (const t of r.porTipo)
      expect(Math.abs(t.saldoAcumulado)).toBeLessThanOrEqual(t.entrou + t.saiu)
    expect(r.porTipo.some((t) => t.saldoAcumulado !== t.saldoPeriodo)).toBe(true)
  })
  it('K-872 L1: o mock traz metaMensal na base congelada, coerente com os meses do gráfico e com o contrato', () => {
    const bm = businessmap.criarContextoBM(base.bm, base.config.hoje, cal)
    const f = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' as const } }
    const r = businessmap.calcularO7(bm, f)
    const meta = r.metaMensal!
    expect(meta.meses.length).toBe(r.mesesExibidos)
    expect(meta.mesesFechados).toBe(meta.meses.filter((m) => !m.emAndamento).length)
    expect(meta.mesesCumpridos).toBe(meta.meses.filter((m) => m.cumprida === true).length)
    expect(meta.meses.filter((m) => m.emAndamento).every((m) => m.cumprida === null)).toBe(true)
  })
  it('borda: período de quarta a terça conta a semana parcial do início e nenhum dia após o fim', () => {
    const bm = businessmap.criarContextoBM(base.bm, base.config.hoje, cal)
    const iso = (d: Date) => d.toISOString().slice(0, 10)
    const ini = new Date('2026-03-04T12:00:00Z') // quarta-feira
    const dias = Array.from({ length: 14 }, (_, k) => iso(new Date(ini.getTime() + k * 86_400_000)))
    const total = (de: string, ate: string) => {
      const f = { equipe: [], tipo: [], sistema: [], periodo: { tipo: 'custom' as const, de, ate } }
      return businessmap.calcularO7(bm, f).porTipo.reduce((s, t) => s + t.saldoAcumulado, 0)
    }
    const somaDiaria = dias.reduce((s, d) => s + total(d, d), 0)
    expect(total(dias[0]!, dias[13]!)).toBe(somaDiaria)
    expect(total(dias[0]!, dias[6]!) + total(dias[7]!, dias[13]!)).toBe(somaDiaria)
  })

  it('prioridade do card: bug com severidade tem a prioridade igual à severidade (uma coluna só); os demais vêm da classe', () => {
    const comSeveridade = base.bm.cards.filter((c) => c.severidade !== null)
    expect(comSeveridade.length).toBeGreaterThan(0)
    expect(comSeveridade.every((c) => c.prioridade === c.severidade)).toBe(true)
    expect(base.bm.cards.some((c) => c.severidade === null && c.prioridade === null)).toBe(true)
  })
})
