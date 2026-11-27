import { describe, expect, it, vi } from 'vitest'
import {
  fonteDaMetrica,
  MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL,
  MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL,
  ORIGENS_DEMANDA_CAMPO49,
  type FiltrosFluxo,
  type FiltrosSustentacao,
} from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { gerarBaseMock, gerarExtensoesMock } from '@metricas-dspd/mock'
import { acelerato, businessmap, calcularMetrica, type ContextosMetricas } from '.'
import { CALENDARIO_PADRAO } from './core/calendario'
import {
  marcacoesNoPeriodo,
  VERSAO_CRITERIO_O17_POR_SISTEMA_DADO_REAL,
  VERSAO_CRITERIO_O8_TEMPO_REAL,
} from './core/criterios'
import type { FatoBloqueio } from './businessmap/modelo'
import { HOJE_TESTE, umaBase, type EspecCard } from './businessmap/testing'
import { EXTENSAO_AC_VAZIA } from './acelerato/extensao'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const FS: FiltrosSustentacao = { equipe: [], prioridade: [], periodo: { tipo: '12m' } }
const base = gerarBaseMock({ escala: 0.5 })
const ext = gerarExtensoesMock(base)
const ctxMock: ContextosMetricas = {
  bm: businessmap.criarContextoBM(base.bm, base.config.hoje, CALENDARIO_PADRAO),
  ac: acelerato.criarContextoAC(base.ac, base.config.hoje, CALENDARIO_PADRAO),
  ext,
}
const ctxSemExt: ContextosMetricas = { bm: ctxMock.bm, ac: ctxMock.ac }
const bmDe = (e: EspecCard[], bl: FatoBloqueio[] = []) =>
  businessmap.criarContextoBM(umaBase(e, bl), HOJE_TESTE, CALENDARIO_PADRAO)

/** n cards 'Padrão' entregues em setembro; `longos` deles levam ~3 semanas. */
const cards = (n: number, longos: number, extra: Partial<EspecCard> = {}): EspecCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `C${i}`,
    criado: '2026-09-01T09:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-09-01T09:00-03:00'],
      ['Pronto para desenvolver', '2026-09-01T10:00-03:00'],
      ['Em desenvolvimento', '2026-09-02T08:00-03:00'],
      ['Aguardando revisão', '2026-09-02T13:00-03:00'],
      ['Em revisão', '2026-09-03T08:00-03:00'],
      ['Entregue', i < longos ? '2026-09-25T12:00-03:00' : '2026-09-03T12:00-03:00'],
    ],
    ...extra,
  }))

describe('métricas complementares: contratos e regras comuns', () => {
  it('todas as 17 respeitam o schema com e sem extensão (sem ext: vazio ou insuficiente, nunca erro)', () => {
    const ids = [
      'O5',
      'O6',
      'O8',
      'O11',
      'O13',
      'O14',
      'O16',
      'O17',
      'T6',
      'T8',
      'E4',
      'E5',
      'S8',
      'S9',
      'S10',
      'S11',
      'S12',
    ] as const
    for (const id of ids)
      for (const ctx of [ctxMock, ctxSemExt]) {
        const f = fonteDaMetrica(id) === 'acelerato' ? FS : F
        const r = calcularMetrica(id, f as never, ctx)
        expect(SCHEMAS_RESULTADO[id].safeParse(r).success, id).toBe(true)
      }
  })

  it('sem extensão: nada é publicado como 0% (S8 e S12 insuficientes; conversão do S11 nula com o motivo; O17 e E4 sem partes)', () => {
    const t8 = calcularMetrica('T8', F, ctxSemExt)
    expect(t8.sprints).toEqual([])
    const o17 = calcularMetrica('O17', FS, ctxSemExt)
    expect(o17.campoDisponivel).toBe(false)
    expect(o17.porCausa).toBeNull()
    expect(o17.motivoCausaRaiz).toBe(MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL)
    expect(o17.motivoCausaRaiz).toContain('texto livre')
    // Pedido 099 (E3.20, B' da Q-099-7): a parte por sistema é dado real mesmo sem a extensão.
    expect(o17.base.n).toBeGreaterThan(0)
    expect(o17.porSistema.reduce((t, x) => t + x.n, 0)).toBe(o17.base.n)
    // Pedido 110 (L5): o E4 deriva a natureza das fatias do T3 das filhas; não depende da extensão e é dado real.
    const e4 = calcularMetrica('E4', F, ctxSemExt)
    expect(e4.campoDisponivel).toBe(true)
    expect(e4.trimestres.every((t) => t.iniciadosPorNatureza.length === 2)).toBe(true)
    const s8 = calcularMetrica('S8', FS, ctxSemExt)
    expect(s8.campoDisponivel).toBe(false)
    expect(s8.total.status).toBe('insuficiente')
    expect(s8.statusMeta).toBe('sem-referencia')
    expect(s8.meses.every((m) => m.reabertos === 0 && m.taxa.status === 'insuficiente')).toBe(true)
    expect(s8.cobertura.n).toBe(0)
    expect(s8.semResposta).toBe(0)
    const s11 = calcularMetrica('S11', FS, ctxSemExt)
    expect(s11.campoDisponivel).toBe(true) // pedido 105 (D6a): a avaliação é dado real
    expect(s11.conversao).not.toBeNull() // E7.101: a conversão sai do campo, com ou sem extensão
    expect(s11.motivoConversao).toBeNull()
    expect(calcularMetrica('S11', FS, ctxMock).motivoConversao).toBeNull()
    const s12 = calcularMetrica('S12', FS, ctxSemExt)
    expect(s12.campoDisponivel).toBe(false)
    expect(s12.reincidencia.every((x) => x.proporcao.status === 'insuficiente')).toBe(true)
    expect(s12.excecaoSla).toBeNull() // pedido 099 (D9): sem fonte, nunca 0%
    expect(calcularMetrica('S12', FS, ctxMock).excecaoSla).not.toBeNull()
  })

  it('com extensão: campoDisponivel é true e a causa raiz vem do domínio fechado', () => {
    for (const id of ['S8', 'S11', 'S12', 'O17'] as const)
      expect(calcularMetrica(id, FS, ctxMock).campoDisponivel, id).toBe(true)
    expect(calcularMetrica('E4', F, ctxMock).campoDisponivel).toBe(true)
  })

  it('O17 (Sustentação): incidentes encerrados por causa raiz e por sistema', () => {
    const o17 = calcularMetrica('O17', FS, ctxMock)
    expect((o17.porCausa ?? []).some((c) => c.causa === 'Código')).toBe(true)
    expect(o17.porSistema.reduce((t, x) => t + x.n, 0)).toBe(o17.base.n)
    const total = (o17.porCausa ?? []).reduce((t, x) => t + x.n, 0)
    expect(total).toBe(o17.base.n)
    expect(o17.motivoCausaRaiz).toBeNull()
    const semCausa = calcularMetrica('O17', FS, {
      ...ctxMock,
      ext: { ...ext, ac: { ...ext.ac, causasRaiz: {} } },
    })
    expect((semCausa.porCausa ?? []).filter((c) => c.n > 0)).toEqual([
      { causa: 'Não informada', n: o17.base.n },
    ])
  })

  it('com extensão: os sprints trazem carry-over', () => {
    const t8 = calcularMetrica('T8', { ...F, periodo: { tipo: '6m' } }, ctxMock)
    expect(t8.sprints.length).toBeGreaterThan(5)
    for (const s of t8.sprints)
      expect(s.carryOver).toBe(s.comprometidos - s.entreguesDoComprometido)
    expect(t8.agregado.entreguePct.status).toBe('ok')
  })

  it('T8: filho ligado depois do início é entrada não planejada, separada do comprometido', () => {
    const pai = ext.bm.sprints.find((x) => x.sprint_id === 'SPR-20')
    expect(pai?.nome).toBe('Sprint 20')
    const t8 = calcularMetrica('T8', { ...F, periodo: { tipo: '6m' } }, ctxMock)
    for (const x of t8.sprints) expect(x.itens).toBe(x.comprometidos + x.entradaNaoPlanejada)
    expect(t8.sprints.some((x) => x.entradaNaoPlanejada > 0)).toBe(true)
  })

  it('T6 e E5: previsão determinística e ordenada p50 <= p85 <= p95', () => {
    const a = calcularMetrica('T6', F, ctxMock)
    expect(calcularMetrica('T6', F, ctxMock)).toEqual(a)
    for (const c of a.classes)
      for (const t of c.termino)
        if (t.previsao.status === 'ok') {
          const p = t.previsao.valor.periodos
          expect(p.p50).toBeLessThanOrEqual(p.p85)
          expect(p.p85).toBeLessThanOrEqual(p.p95)
        }
    expect(a.entradas.itens.length).toBeGreaterThan(0)
    const e5 = calcularMetrica('E5', F, ctxMock)
    // K-741: sem data por projeto; só o portfólio, ordenado p50 <= p85 <= p95.
    expect(e5.projetos).toEqual([])
    expect(e5.portfolio?.frentesRestantes).toBeGreaterThan(0)
    const prev = e5.portfolio?.previsao
    if (prev?.status === 'ok') {
      expect(prev.valor.periodos.p50).toBeLessThanOrEqual(prev.valor.periodos.p85)
      expect(prev.valor.periodos.p85).toBeLessThanOrEqual(prev.valor.periodos.p95)
    }
    expect(calcularMetrica('E5', F, ctxMock)).toEqual(e5)
  })
})

describe('O5 eficiência de fluxo', () => {
  it('separa execução, fila e bloqueio: a soma das horas é o ciclo', () => {
    const bloqueios: FatoBloqueio[] = Array.from({ length: 25 }, (_, i) => ({
      card_id: `C${i}`,
      motivo: 'Dependência Externa',
      coluna_em_que_bloqueou: 'Em revisão',
      fornecedor: null,
      inicio: Date.parse('2026-09-03T08:00-03:00'),
      fim: Date.parse('2026-09-03T10:00-03:00'),
      duracao_horas_uteis: 2,
    }))
    const ctx = bmDe(cards(25, 0), bloqueios)
    const r = calcularMetrica('O5', F, { bm: ctx, ac: ctxMock.ac })
    const melhoria = r.tipos.find((t) => t.tipo === 'Melhoria')
    expect(melhoria?.estatistica.status).toBe('ok')
    if (melhoria?.estatistica.status !== 'ok') return
    const v = melhoria.estatistica.valor
    const ciclo = ctx.idx.marcosPorId.get('C0')?.cicloHU as number
    const horasBloqueio = v.horasBloqueio
    expect(v.horasExecucao + v.horasFila + horasBloqueio).toBeCloseTo(ciclo * 25, 0)
    expect(horasBloqueio).toBeGreaterThan(0)
    expect(v.horasFila).toBeGreaterThan(0)
    expect(v.agregadaPct).toBeLessThan(100)
  })

  it('abaixo de 20 itens não publica', () => {
    const r = calcularMetrica('O5', F, { bm: bmDe(cards(19, 0)), ac: ctxMock.ac })
    expect(r.tipos[0]?.estatistica.status).toBe('insuficiente')
  })
})

describe('O6 previsibilidade e O8 tamanho', () => {
  it('razão P85 ÷ P50 acima do alvo fica "fora"; curta fica "dentro"', () => {
    const longa = calcularMetrica('O6', F, { bm: bmDe(cards(25, 5)), ac: ctxMock.ac })
    expect(longa.classes[0]?.statusMeta).toBe('fora')
    const curta = calcularMetrica('O6', F, { bm: bmDe(cards(25, 0)), ac: ctxMock.ac })
    expect(curta.classes[0]?.statusMeta).toBe('dentro')
    const pouca = calcularMetrica('O6', F, { bm: bmDe(cards(5, 0)), ac: ctxMock.ac })
    expect(pouca.classes[0]?.statusMeta).toBe('sem-referencia')
  })

  it('O8: sem nenhum tamanho declarado, o tempo é real e a divisão por tamanho sai nula com o motivo; nunca média isolada', () => {
    const r = calcularMetrica('O8', F, { bm: bmDe(cards(25, 0)), ac: ctxMock.ac })
    const t = r.tipos[0]
    expect(t?.estatistica.status).toBe('ok')
    expect(t?.porTamanho).toBeNull()
    expect(r.motivoPorTamanho).toBe(MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL)
    const peq = calcularMetrica('O8', F, { bm: bmDe(cards(5, 0)), ac: ctxMock.ac })
    expect(peq.tipos[0]?.estatistica.status).toBe('insuficiente')
    expect(peq.tipos[0]?.porTamanho).toBeNull()
  })

  it('O8: o contrato fecha o par (porTamanho nulo exige o motivo); o estado incoerente é recusado', () => {
    const r = calcularMetrica('O8', F, { bm: bmDe(cards(25, 0)), ac: ctxMock.ac })
    expect(SCHEMAS_RESULTADO.O8.safeParse(r).success).toBe(true)
    expect(SCHEMAS_RESULTADO.O8.safeParse({ ...r, motivoPorTamanho: null }).success).toBe(false)
  })

  it('O8: com tamanho declarado em algum card, a divisão publica e o motivo é nulo; cai em "Sem tamanho" quem não declarou', () => {
    const base = umaBase(cards(25, 0), [])
    const com = businessmap.criarContextoBM(
      {
        ...base,
        cards: base.cards.map((c, i) => (i < 20 ? { ...c, tamanho_declarado: 'M' as const } : c)),
      },
      HOJE_TESTE,
      CALENDARIO_PADRAO,
    )
    const r = calcularMetrica('O8', F, { bm: com, ac: ctxMock.ac })
    expect(r.motivoPorTamanho).toBeNull()
    const t = r.tipos[0]
    // 105 (E7.102): as seis faixas sempre, depois "Sem tamanho" (aqui com entregas)
    expect(t?.porTamanho?.map((x) => x.tamanho)).toEqual([
      'PP',
      'P',
      'M',
      'G',
      'GG',
      'XG',
      'Sem tamanho',
    ])
    expect(t?.porTamanho?.find((x) => x.tamanho === 'M')?.mediana).not.toBeNull()
    expect(t?.porTamanho?.find((x) => x.tamanho === 'Sem tamanho')?.mediana).toBeNull()
  })

  it('O8: a versão de 2026-11-14 é anterior ao marco zero (2026-11-19): com o marco real não marca; sem marco, marca só o O8 no período que a cruza', async () => {
    // O setup dos testes (testes-marco-zero.setup.ts) põe o marco no começo dos tempos; a regra do marco zero é provada
    // com o módulo real (vi.importActual), como em criterios.marco-zero.test.ts. Versão anterior ao marco não marca.
    const real = await vi.importActual<typeof import('./core/criterios')>('./core/criterios')
    const id = VERSAO_CRITERIO_O8_TEMPO_REAL.id
    const periodo = { inicio: '2026-11-01', fim: '2026-11-30' }
    expect(VERSAO_CRITERIO_O8_TEMPO_REAL.data.slice(0, 10) < real.MARCO_ZERO_CRITERIO).toBe(true)
    expect(real.marcacoesNoPeriodo('O8', periodo, []).some((m) => m.id === id)).toBe(false)
    // Cruzamento da data (sem o marco): marca o O8 no período que cruza 11-14, não marca fora dele nem em outro cartão.
    const SEM_MARCO = '0000-01-01'
    expect(marcacoesNoPeriodo('O8', periodo, [], SEM_MARCO).map((m) => m.id)).toContain(id)
    expect(
      marcacoesNoPeriodo('O8', { inicio: '2026-09-01', fim: '2026-10-31' }, [], SEM_MARCO).some(
        (m) => m.id === id,
      ),
    ).toBe(false)
    expect(marcacoesNoPeriodo('O3', periodo, [], SEM_MARCO).some((m) => m.id === id)).toBe(false)
  })
})

describe('O11, O14 e O16', () => {
  it('O11: período que termina no meio do mês tem um retrato parcial no fim do período (K-656)', () => {
    const r = calcularMetrica(
      'O11',
      { ...F, periodo: { tipo: 'custom', de: '2026-10-02', ate: '2026-10-05' } },
      { bm: bmDe(cards(3, 0)), ac: ctxMock.ac },
    )
    expect(r.meses.map((m) => [m.mes, m.emAndamento])).toEqual([['2026-10', true]])
    expect(r.base.n).toBe((r.meses[0]?.definicao ?? -1) + (r.meses[0]?.prontos ?? -1))
  })

  it('O11: card sem transição ainda não está em definição nem pronto', () => {
    const r = calcularMetrica(
      'O11',
      { ...F, periodo: { tipo: '12s' } },
      { bm: bmDe([{ id: 'X', criado: '2026-09-01T09:00-03:00', trilha: [] }]), ac: ctxMock.ac },
    )
    expect(r.meses.every((m) => m.definicao === 0 && m.prontos === 0)).toBe(true)
  })

  const ORIG = ORIGENS_DEMANDA_CAMPO49
  const origens = (n: number, f: (i: number) => (typeof ORIG)[number]['codigo'] | null) =>
    Array.from({ length: n }, (_, i) => ({
      ...(cards(1, 0)[0] as EspecCard),
      id: `A${i}`,
      origemCampo49: f(i),
    }))

  it('O14: agrupa pela origem da demanda (campo 49) com o rótulo do domínio, as 6 opções, sem pessoa', () => {
    const r = calcularMetrica('O14', F, {
      bm: bmDe(origens(24, (i) => ORIG[i % 6]!.codigo)),
      ac: ctxMock.ac,
    })
    expect(r.porOrigem.itens.map((l) => l.nome).sort()).toEqual(ORIG.map((o) => o.rotulo).sort())
    expect(r.porOrigem.itens.every((l) => l.entregues === 4)).toBe(true)
    expect(r.porOrigem.semCampo).toBe(0)
    expect('porArea' in r || 'porSistema' in r).toBe(false)
  })

  it('O14: abaixo de 20 entregues não publica o ranking (briefing 7.2)', () => {
    const r = calcularMetrica('O14', F, {
      bm: bmDe(origens(12, (i) => ORIG[i % 6]!.codigo)),
      ac: ctxMock.ac,
    })
    expect(r.porOrigem.itens).toEqual([])
  })

  it('O14: card sem origem fica contado como sem origem informada, fora do ranking e nunca inferido', () => {
    const r = calcularMetrica('O14', F, {
      bm: bmDe(origens(24, (i) => (i < 4 ? null : ORIG[5].codigo))),
      ac: ctxMock.ac,
    })
    expect(r.porOrigem.semCampo).toBe(4)
    expect(r.porOrigem.itens.map((l) => l.nome)).toEqual(['6. Demanda nova'])
    expect(r.porOrigem.itens[0]?.entregues).toBe(20)
  })

  it('O16: bug sem severidade vai para "Sem severidade" e a idade usa só o id do card', () => {
    const bugs = Array.from({ length: 2 }, (_, i) => ({
      id: `B${i}`,
      tipo: 'Bug interno' as const,
      criado: '2026-09-01T09:00-03:00',
      trilha: [['Aguardando priorização', '2026-09-01T09:00-03:00']] as [string, string][],
    }))
    const r = calcularMetrica('O16', F, { bm: bmDe(bugs), ac: ctxMock.ac })
    expect(r.abertosPorSeveridade.find((s) => s.severidade === 'Sem severidade')?.n).toBe(2)
    expect(r.maisAntigos.map((m) => m.cardId)).toEqual(['B0', 'B1'])
    expect(r.maisAntigos[0]?.idadeDiasUteis).toBeGreaterThan(0)
    expect(JSON.stringify(r)).not.toContain('Pessoa')
  })
})

describe('Sustentação: S8 e S9', () => {
  it('S8: taxa acima da meta fica "fora"; reincidente preenchido conta sem intervalo de dias', () => {
    const porCat = new Map<string, string>()
    const reabertoDe: Record<string, string> = {}
    const incidentes = [...base.ac.chamados]
      .filter((c) => c.natureza === 'incidente')
      .sort((a, b) => a.aberto_em - b.aberto_em)
    for (const c of incidentes) {
      const ant = porCat.get(c.categoria_sistema)
      if (ant) reabertoDe[c.chamado_id] = ant
      porCat.set(c.categoria_sistema, c.chamado_id)
    }
    const alta = calcularMetrica('S8', FS, {
      ...ctxMock,
      ext: { ...ext, ac: { ...ext.ac, reabertoDe } },
    })
    expect(alta.total.status).toBe('ok')
    expect(alta.statusMeta).toBe('fora')
    const normal = calcularMetrica('S8', FS, ctxMock)
    expect(normal.statusMeta).toBe('dentro')
    const nada = acelerato.calcularS8(ctxMock.ac, {
      ...FS,
      equipe: ['sssc-fluig'],
      periodo: { tipo: '4s' },
    })
    expect(nada.statusMeta).toBe('sem-referencia')
  })

  it('S8: conta o chamado reincidente no mês de abertura e expõe a cobertura "n de N"', () => {
    const incidentes = base.ac.chamados.filter((c) => c.natureza === 'incidente' && !c.excluido)
    const reabertoDe: Record<string, string> = {}
    const ausente: Record<string, true> = {}
    incidentes.forEach((c, i) => {
      if (i % 4 === 0) reabertoDe[c.chamado_id] = incidentes[0]!.chamado_id
      else if (i % 4 === 1) ausente[c.chamado_id] = true
    })
    const r = acelerato.calcularS8(ctxMock.ac, FS, {
      ...ext.ac,
      reabertoDe,
      reincidenteAusente: ausente,
    })
    const somaMeses = r.meses.reduce((t, m) => t + m.reabertos, 0)
    expect(r.campoDisponivel).toBe(true)
    expect(r.cobertura.total).toBe(r.meses.reduce((t, m) => t + m.encerrados, 0))
    expect(r.cobertura.n).toBeLessThan(r.cobertura.total)
    expect(r.cobertura.n).toBeGreaterThan(0)
    expect(somaMeses).toBeGreaterThan(0)
    expect(r.meses.every((m) => m.reabertos <= m.encerrados)).toBe(true)
    const cheia = acelerato.calcularS8(ctxMock.ac, FS, { ...ext.ac, reabertoDe: {} })
    expect(cheia.cobertura.n).toBe(cheia.cobertura.total)
    // Denominador = incidentes com o campo informado (ausente não é "não reincidente").
    expect(r.total.n).toBe(r.cobertura.n)
    expect(r.total.k).toBe(somaMeses)
    for (const m of r.meses) {
      expect(m.informados).toBeLessThanOrEqual(m.encerrados)
      expect(m.taxa.n).toBe(m.informados)
    }
    expect(r.meses.some((m) => m.informados < m.encerrados)).toBe(true)
  })

  describe('S8: só incidentes com resposta (pedido 105, E7.237, decisão A do dono)', () => {
    const incidentes = base.ac.chamados.filter((c) => c.natureza === 'incidente' && !c.excluido)
    /** Deixa exatamente `alvo` incidentes do período com resposta (os demais sem resposta); o primeiro respondido é "sim". */
    function comRespondidos(alvo: number) {
      const respondidosIds = new Set<string>()
      const reabertoDe: Record<string, string> = {}
      const calcular = (ids: ReadonlySet<string>) => {
        const ausente: Record<string, true> = {}
        for (const c of incidentes) if (!ids.has(c.chamado_id)) ausente[c.chamado_id] = true
        return acelerato.calcularS8(ctxMock.ac, FS, {
          ...ext.ac,
          reabertoDe,
          reincidenteAusente: ausente,
        })
      }
      let respondidos = 0
      for (const c of incidentes) {
        if (respondidos === alvo) break
        const tentativa = new Set(respondidosIds).add(c.chamado_id)
        const n = calcular(tentativa).cobertura.n
        if (n > respondidos) {
          if (respondidos === 0) reabertoDe[c.chamado_id] = c.chamado_id
          respondidosIds.add(c.chamado_id)
          respondidos = n
        }
      }
      expect(respondidos).toBe(alvo)
      return calcular(respondidosIds)
    }

    it('sem resposta sai do denominador e vem contado em semResposta (total menos n)', () => {
      const r = comRespondidos(25)
      expect(r.cobertura.n).toBe(25)
      expect(r.total.n).toBe(25)
      expect(r.total.k).toBe(1)
      expect(r.semResposta).toBe(r.cobertura.total - 25)
      expect(r.semResposta).toBeGreaterThan(0)
    })

    it('borda: 19 respondidos não publica; 20 publica', () => {
      const r19 = comRespondidos(19)
      expect(r19.total.status).toBe('insuficiente')
      expect(r19.statusMeta).toBe('sem-referencia')
      expect(r19.semResposta).toBe(r19.cobertura.total - 19)
      const r20 = comRespondidos(20)
      expect(r20.total.status).toBe('ok')
      expect(r20.total.n).toBe(20)
    })

    it('ninguém respondido: nunca 0% e semResposta é o total; sem extensão semResposta é 0', () => {
      const r0 = comRespondidos(0)
      expect(r0.total.status).toBe('insuficiente')
      expect(r0.semResposta).toBe(r0.cobertura.total)
      expect(acelerato.calcularS8(ctxMock.ac, FS, undefined).semResposta).toBe(0)
    })
  })

  it('S9: pendência sem motivo informado vira "Não classificado"', () => {
    const ac = {
      ...base.ac,
      etapas: base.ac.etapas.map((e) =>
        e.etapa === 'Pendente' ? { ...e, motivo_pendencia: null } : e,
      ),
    }
    const ctx = acelerato.criarContextoAC(ac, base.config.hoje, CALENDARIO_PADRAO)
    const r = acelerato.calcularS9(ctx, FS)
    expect(r.porMotivo.map((m) => m.motivo)).toEqual(['Não classificado'])
  })

  it('S9: cumprimento da previsão conta retornos até a data prevista', () => {
    const saidaPor = new Map<string, number>()
    for (const e of base.ac.etapas)
      if (e.etapa === 'Pendente' && e.saida !== null) saidaPor.set(e.chamado_id, e.saida)
    let i = 0
    const chamados = base.ac.chamados.map((c) => {
      const saida = saidaPor.get(c.chamado_id)
      if (saida === undefined) return c
      i++
      return { ...c, previsao_retorno: i % 2 === 0 ? saida + 1 : saida - 1 }
    })
    const ctx = acelerato.criarContextoAC(
      { ...base.ac, chamados },
      base.config.hoje,
      CALENDARIO_PADRAO,
    )
    const r = acelerato.calcularS9(ctx, FS)
    expect(r.cumprimentoPrevisao.n).toBeGreaterThan(20)
    expect(r.cumprimentoPrevisao.k).toBeGreaterThan(0)
    expect(r.cumprimentoPrevisao.k).toBeLessThan(r.cumprimentoPrevisao.n)
  })

  it('S12: sem reincidentes a contagem por sistema é zero; com eles a proporção aparece', () => {
    const vazia = acelerato.calcularS12(ctxMock.ac, FS, EXTENSAO_AC_VAZIA)
    expect(vazia.reincidencia.length).toBeGreaterThan(0)
    expect(vazia.reincidencia.every((x) => x.reincidentes === 0)).toBe(true)
    const todos = Object.fromEntries(base.ac.chamados.map((c) => [c.chamado_id, 'X']))
    const cheia = acelerato.calcularS12(ctxMock.ac, FS, { ...ext.ac, reabertoDe: todos })
    expect(cheia.parametros).toEqual({ janelaSemanas: 12 })
    for (const x of cheia.reincidencia) expect(x.reincidentes).toBe(x.chamados)
    expect(cheia.reincidencia.some((x) => x.proporcao.status === 'ok')).toBe(true)
    expect(cheia.cobertura.n).toBe(cheia.cobertura.total)
  })

  it('S12: cobertura "n de N"; ausente fica fora do denominador; sem extensão a reincidência e a exceção de SLA somem (nulas)', () => {
    const ids = base.ac.chamados.map((c) => c.chamado_id)
    const ausente: Record<string, true> = {}
    ids.forEach((id, i) => {
      if (i % 2 === 0) ausente[id] = true
    })
    const r = acelerato.calcularS12(ctxMock.ac, FS, {
      ...ext.ac,
      reabertoDe: {},
      reincidenteAusente: ausente,
    })
    expect(r.cobertura.total).toBe(r.reincidencia.reduce((t, x) => t + x.chamados, 0))
    expect(r.cobertura.n).toBe(r.reincidencia.reduce((t, x) => t + x.informados, 0))
    expect(r.cobertura.n).toBeGreaterThan(0)
    expect(r.cobertura.n).toBeLessThan(r.cobertura.total)
    for (const x of r.reincidencia) {
      expect(x.informados).toBeLessThanOrEqual(x.chamados)
      expect(x.proporcao.n).toBe(x.informados)
    }
    const sem = acelerato.calcularS12(ctxMock.ac, FS)
    expect(sem.campoDisponivel).toBe(false)
    expect(sem.cobertura).toEqual({ n: 0, total: r.cobertura.total })
    expect(sem.meses.some((m) => m.total > 0)).toBe(true)
    expect(sem.excecaoSla).toBeNull()
    expect(r.excecaoSla).not.toBeNull()
  })
})

describe('O17: versão de critério do pedido 099 (E3.20)', () => {
  it('O17: a versão de 2026-11-12 é anterior ao marco zero e não marca; só a de 2026-11-26 (K-712) marca com o marco real', async () => {
    // O setup dos testes põe o marco no começo dos tempos; a regra do marco zero é provada com o módulo real.
    // Com o marco real (2026-11-19), em novembro o O17 marca apenas a versão de 2026-11-26 (sistema inativo junto).
    const real = await vi.importActual<typeof import('./core/criterios')>('./core/criterios')
    const periodo = { inicio: '2026-11-01', fim: '2026-11-30' }
    const SEM_MARCO = '0000-01-01'
    expect(
      VERSAO_CRITERIO_O17_POR_SISTEMA_DADO_REAL.data.slice(0, 10) < real.MARCO_ZERO_CRITERIO,
    ).toBe(true)
    expect(real.marcacoesNoPeriodo('O17', periodo, []).map((m) => m.id)).toEqual([
      'criterio-2026-11-26-sistema-inativo-junto',
    ])
    // Cruzamento da data (sem o marco): marca as duas versões, a de 11-12 e a de 11-26.
    expect(marcacoesNoPeriodo('O17', periodo, [], SEM_MARCO).map((m) => m.id)).toEqual([
      VERSAO_CRITERIO_O17_POR_SISTEMA_DADO_REAL.id,
      'criterio-2026-11-26-sistema-inativo-junto',
    ])
    expect(
      marcacoesNoPeriodo('O17', { inicio: '2026-09-01', fim: '2026-10-31' }, [], SEM_MARCO),
    ).toEqual([])
    expect(
      marcacoesNoPeriodo('S2', periodo, [], SEM_MARCO).some(
        (m) => m.id === VERSAO_CRITERIO_O17_POR_SISTEMA_DADO_REAL.id,
      ),
    ).toBe(false)
  })
})
