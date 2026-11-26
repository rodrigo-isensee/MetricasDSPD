/**
 * QA do K-592 L6 (ADR 0039, resposta 11a): `statusMetaAmostraPequena` = {n, valor dentro|fora} só com n de 1 a 19; `statusMeta`
 * segue `sem-referencia` abaixo de 20. Fronteiras 0, 1, 19 e 20 em O1, T2, T4, E2, S1, S2, O6, S8 e nos indicadores da visão geral.
 * Oráculo: o veredito do irmão é o do `statusMeta` que a mesma conta daria com n >= 20 (limiares vêm de `metas.ts`, não do código sob teste).
 */
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo, FiltrosSustentacao } from '@metricas-dspd/contratos'
import {
  META_ADERENCIA_SLE_PCT,
  META_PREVISIBILIDADE_MAX,
  META_RAZAO_MAX,
  META_RAZAO_MIN,
  META_REABERTURA_MAX_PCT,
  statusMetaAmostraPequenaSchema,
} from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO, diaDeIso, instanteDeIso, isoDeDia } from './core/calendario'
import { statusMetaAmostraPequena } from './core/estatistica'
import { calcularE2, calcularO1, calcularO6, calcularT2, calcularT4 } from './businessmap/index'
import { criarContextoBM } from './businessmap/indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './businessmap/testing'
import {
  ALVOS_PADRAO,
  calcularS1,
  calcularS2,
  calcularS8,
  criarContextoAC,
  type BaseAC,
  type Chamado,
  type EtapaChamado,
} from './acelerato'
import { calcularVisaoGeral } from './visaoGeral'

const N_FRONTEIRA = [0, 1, 19, 20] as const
const veredito = (ok: boolean) => (ok ? 'dentro' : 'fora')

/** Contrato do irmão: ausente fora de 1..19; presente com o `n` de 1..19 e `statusMeta` sem-referencia; ausente com n >= 20. */
function confere(
  n: number,
  r: { statusMeta: string; statusMetaAmostraPequena?: { n: number; valor: string } | undefined },
  esperado: 'dentro' | 'fora' | null,
) {
  if (n >= 1 && n <= 19) {
    expect(r.statusMeta).toBe('sem-referencia')
    expect(r.statusMetaAmostraPequena).toEqual({ n, valor: esperado })
  } else {
    expect(r).not.toHaveProperty('statusMetaAmostraPequena')
    if (n >= 20) expect(r.statusMeta).toBe(esperado)
    else expect(r.statusMeta).toBe('sem-referencia')
  }
}

describe('L6: função statusMetaAmostraPequena', () => {
  const dentro = (v: number) => v >= 50
  it.each([
    [0, 90, {}],
    [1, 90, { statusMetaAmostraPequena: { n: 1, valor: 'dentro' } }],
    [19, 10, { statusMetaAmostraPequena: { n: 19, valor: 'fora' } }],
    [20, 90, {}],
    [100, 90, {}],
    [5, null, {}],
    [5, undefined, {}],
    [-1, 90, {}],
  ])('n=%s valor=%s', (n, valor, esperado) => {
    expect(statusMetaAmostraPequena(n, valor, dentro)).toEqual(esperado)
  })
  it('o valor 0 é valor (não vazio): 0 com n=5 sai fora, nunca omitido', () => {
    expect(statusMetaAmostraPequena(5, 0, dentro)).toEqual({
      statusMetaAmostraPequena: { n: 5, valor: 'fora' },
    })
  })
  it('schema: 1..19 com dentro|fora; recusa 0, 20, sem-referencia, n fracionário e sem valor', () => {
    const s = statusMetaAmostraPequenaSchema
    expect(s.safeParse({ n: 0, valor: 'dentro' }).success).toBe(false)
    expect(s.safeParse({ n: 1, valor: 'dentro' }).success).toBe(true)
    expect(s.safeParse({ n: 19, valor: 'fora' }).success).toBe(true)
    expect(s.safeParse({ n: 20, valor: 'fora' }).success).toBe(false)
    expect(s.safeParse({ n: 5, valor: 'sem-referencia' }).success).toBe(false)
    expect(s.safeParse({ n: 5.5, valor: 'dentro' }).success).toBe(false)
    expect(s.safeParse({ n: 5 }).success).toBe(false)
  })
})

/* ---------------------------------------------------------------- BusinessMap */

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const D0 = diaDeIso('2026-08-03') // segunda-feira
const util = (k: number) => isoDeDia(D0 + k + 2 * Math.floor(k / 5))
const em = (k: number, hora: string) => `${util(k)}T${hora}-03:00`
const ctxDe = (especs: EspecCard[]) =>
  criarContextoBM(umaBase(especs), HOJE_TESTE, CALENDARIO_PADRAO)
let seq = 0
/** `n` stories Média entregues; as primeiras `longos` levam `dLongo` dias úteis de ciclo, as outras 2. */
const entregues = (n: number, longos = 0, dLongo = 12): EspecCard[] =>
  Array.from({ length: n }, (_, i) => {
    const k0 = i % 8
    const d = i < longos ? dLongo : 2
    return {
      id: `Q${seq++}`,
      criado: em(k0, '08:00'),
      trilha: trilhaSimples(em(k0, '08:00'), em(k0, '09:00'), em(k0, '10:00'), em(k0 + d, '16:00')),
    }
  })

describe('L6 T2 (aderência ao SLE da Média; limiar META_ADERENCIA_SLE_PCT)', () => {
  const media = (xs: EspecCard[]) =>
    calcularT2(ctxDe(xs), F).classes.find((c) => c.classe === 'Média')!
  it.each(N_FRONTEIRA)('n=%s todos dentro do SLE', (n) => {
    const c = media(entregues(n))
    expect(c.n).toBe(n)
    confere(n, c, n === 0 ? null : 'dentro')
  })
  it.each(N_FRONTEIRA.filter((n) => n > 0))('n=%s todos fora do SLE', (n) => {
    confere(n, media(entregues(n, n)), 'fora')
  })
  it('limiar: 17 de 19 (89,5%) dentro e 16 de 19 (84,2%) fora; 17 de 20 (85%) dentro e 16 de 20 fora', () => {
    expect(META_ADERENCIA_SLE_PCT).toBe(85)
    confere(19, media(entregues(19, 2)), 'dentro')
    confere(19, media(entregues(19, 3)), 'fora')
    confere(20, media(entregues(20, 3)), 'dentro')
    confere(20, media(entregues(20, 4)), 'fora')
  })
  it('classe sem SLE publicado (Alta) com n=5 não ganha veredito (sem limiar, sem irmão)', () => {
    const xs = entregues(5).map((e) => ({ ...e, prioridade: 'Alta' as const }))
    const c = calcularT2(ctxDe(xs), F).classes.find((k) => k.classe === 'Alta')!
    expect(c.n).toBe(5)
    expect(c.statusMeta).toBe('sem-referencia')
    expect(c).not.toHaveProperty('statusMetaAmostraPequena')
  })
  it('schema do resultado aceita cada fronteira', () => {
    for (const n of N_FRONTEIRA) {
      expect(SCHEMAS_RESULTADO.T2.safeParse(calcularT2(ctxDe(entregues(n)), F)).success).toBe(true)
    }
  })
})

describe('L6 O6 (previsibilidade P85/P50 < META_PREVISIBILIDADE_MAX, por classe)', () => {
  const media = (xs: EspecCard[]) =>
    calcularO6(ctxDe(xs), F).classes.find((c) => c.classe === 'Média')
  const razaoDe = (c: NonNullable<ReturnType<typeof media>>) =>
    (c.estatistica as { valor?: { razao: number } }).valor!.razao
  it('n=0: a classe some (sem linha, sem irmão)', () => {
    expect(media([])).toBeUndefined()
  })
  it.each([1, 19, 20])('n=%s razão baixa (todos iguais): dentro', (n) => {
    const c = media(entregues(n))!
    expect(c.n).toBe(n)
    confere(n, c, 'dentro')
  })
  it.each([19, 20])(
    'n=%s razão alta (cauda longa): fora; veredito bate com a razão publicada',
    (n) => {
      const c = media(entregues(n, Math.ceil(n * 0.4), 14))!
      expect(razaoDe(c)).toBeGreaterThanOrEqual(META_PREVISIBILIDADE_MAX)
      confere(n, c, 'fora')
    },
  )
  it('o valor do irmão acompanha a razão em cada n de 1 a 20 (oráculo pelo valor publicado)', () => {
    for (let n = 1; n <= 20; n++) {
      for (const longos of [0, Math.ceil(n * 0.4)]) {
        const c = media(entregues(n, longos, 14))!
        confere(n, c, veredito(razaoDe(c) < META_PREVISIBILIDADE_MAX))
      }
    }
  })
  it('razão entre o limiar (2,5) e 5 com n=19: fora (um limiar maior que o da regra mudaria o veredito)', () => {
    const achados = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14]
      .map((d) => media(entregues(19, 7, d))!)
      .filter((c) => razaoDe(c) >= META_PREVISIBILIDADE_MAX && razaoDe(c) < 5)
    expect(achados.length).toBeGreaterThan(0)
    for (const c of achados) confere(19, c, 'fora')
  })
  it('schema', () => {
    expect(SCHEMAS_RESULTADO.O6.safeParse(calcularO6(ctxDe(entregues(19)), F)).success).toBe(true)
  })
})

describe('L6 T4 (razão chegada/saída entre META_RAZAO_MIN e META_RAZAO_MAX; n = chegadas + saídas)', () => {
  const chegada = (n: number): EspecCard[] =>
    Array.from({ length: n }, (_, i) => ({
      id: `C${seq++}`,
      criado: em(i % 8, '08:00'),
      trilha: [['Aguardando priorização', em(i % 8, '08:00')]] as [string, string][],
    }))
  /** só saída: criado antes da janela de 12 semanas, entregue dentro dela. */
  const saida = (n: number): EspecCard[] =>
    Array.from({ length: n }, (_, i) => ({
      id: `V${seq++}`,
      criado: '2026-04-06T08:00-03:00',
      trilha: trilhaSimples(
        '2026-04-06T08:00-03:00',
        '2026-04-06T09:00-03:00',
        '2026-04-06T10:00-03:00',
        em(i % 8, '16:00'),
      ),
    }))
  const media = (xs: EspecCard[]) =>
    calcularT4(ctxDe(xs), F).classes.find((c) => c.classe === 'Média')!
  const razaoDe = (c: ReturnType<typeof media>) =>
    (c.estatistica as { valor?: { razao: number | null } }).valor?.razao ?? null
  it('n=0 sem irmão', () => {
    const c = media([])
    expect(c.n).toBe(0)
    confere(0, c, null)
  })
  it('n=1 (uma chegada, nenhuma saída): razão nula, sem veredito, sem irmão', () => {
    const c = media(chegada(1))
    expect(c.n).toBe(1)
    expect(razaoDe(c)).toBeNull()
    expect(c.statusMeta).toBe('sem-referencia')
    expect(c).not.toHaveProperty('statusMetaAmostraPequena')
  })
  it('n=1 (uma só saída): razão 0 (abaixo do mínimo) fora', () => {
    const c = media(saida(1))
    expect(c.n).toBe(1)
    expect(razaoDe(c)).toBe(0)
    confere(1, c, 'fora')
  })
  it('n=18 e 20 (entregues e criados na janela): razão 1,0 dentro (limite superior inclusivo)', () => {
    expect(META_RAZAO_MAX).toBe(1)
    confere(18, media(entregues(9)), 'dentro')
    confere(20, media(entregues(10)), 'dentro')
  })
  it('n=19 com razão 10/9 > 1,0: fora; n=21 com 11/10: fora (mesmo limiar)', () => {
    const c19 = media([...entregues(9), ...chegada(1)])
    expect(c19.n).toBe(19)
    confere(19, c19, 'fora')
    const c21 = media([...entregues(10), ...chegada(1)])
    expect(c21.n).toBe(21)
    confere(21, c21, 'fora')
  })
  it('n=19 com razão 0,9 exata (9 de 10): limite inferior inclusivo = dentro; 8/11: fora', () => {
    expect(META_RAZAO_MIN).toBe(0.9)
    const c = media([...entregues(9), ...saida(1)])
    expect(c.n).toBe(19)
    expect(razaoDe(c)).toBe(0.9)
    confere(19, c, 'dentro')
    const d = media([...entregues(8), ...saida(3)])
    expect(d.n).toBe(19)
    confere(19, d, 'fora')
  })
  it('schema', () => {
    expect(SCHEMAS_RESULTADO.T4.safeParse(calcularT4(ctxDe(entregues(9)), F)).success).toBe(true)
  })
})

describe('L6 O1 (dias dentro do limite de WIP >= 90%; n = dias úteis do período)', () => {
  const D_INI = '2026-09-07'
  /** período custom com exatamente n dias úteis a partir de D_INI. */
  function periodoComN(n: number): FiltrosFluxo['periodo'] {
    const f = (ate: string): FiltrosFluxo['periodo'] => ({ tipo: 'custom', de: D_INI, ate })
    for (let d = diaDeIso(D_INI); d < diaDeIso(D_INI) + 40; d++) {
      const r = calcularO1(ctxDe([]), { ...F, periodo: f(isoDeDia(d)) })
      if (r.serie.length === n) return f(isoDeDia(d))
    }
    throw new Error(`período com ${n} dias úteis não achado`)
  }
  const wip = (qtd: number, inicio: string): EspecCard[] =>
    Array.from({ length: qtd }, () => ({
      id: `W${seq++}`,
      criado: '2026-08-03T08:00-03:00',
      trilha: trilhaSimples(
        '2026-08-03T08:00-03:00',
        '2026-08-03T09:00-03:00',
        inicio,
        '2027-01-01T10:00-03:00',
      ).slice(0, 3),
    }))
  const rodar = (n: number, acima: number) => {
    const periodo = periodoComN(n)
    const dias = calcularO1(ctxDe([]), { ...F, periodo }).serie.map((s) => s.data)
    // limite 5: cinco cards antes do período e um sexto que entra nos `acima` últimos dias
    const sexto = acima === 0 ? [] : wip(1, `${dias[n - acima]}T08:00-03:00`)
    return calcularO1(ctxDe([...wip(5, '2026-08-03T10:00-03:00'), ...sexto]), { ...F, periodo })
  }
  it.each(N_FRONTEIRA.filter((n) => n > 0))('n=%s sem dia acima do limite: dentro', (n) => {
    const r = rodar(n, 0)
    expect(r.diasDentroDoLimite.n).toBe(n)
    confere(n, r, 'dentro')
  })
  it.each(N_FRONTEIRA.filter((n) => n > 0))('n=%s todos os dias acima do limite: fora', (n) => {
    confere(n, rodar(n, n), 'fora')
  })
  it('limiar 90%: 19 dias com 1 acima (94,7%) dentro e com 2 acima (89,5%) fora; 20 dias com 2 acima (90%) dentro e 3 fora', () => {
    confere(19, rodar(19, 1), 'dentro')
    confere(19, rodar(19, 2), 'fora')
    confere(20, rodar(20, 2), 'dentro')
    confere(20, rodar(20, 3), 'fora')
  })
  it('limiar inclusivo com n < 20: 10 dias com 1 acima (90% exato) = dentro; com 2 acima (80%) = fora', () => {
    confere(10, rodar(10, 1), 'dentro')
    confere(10, rodar(10, 2), 'fora')
  })
  it('n=0 (período sem dia útil): sem irmão', () => {
    const r = calcularO1(ctxDe([]), {
      ...F,
      periodo: { tipo: 'custom', de: '2026-09-12', ate: '2026-09-13' },
    })
    expect(r.diasDentroDoLimite.n).toBe(0)
    confere(0, r, null)
  })
  it('sem limite de WIP (limite_wip_por_coluna sem limite): n=5 sem irmão e sem veredito', () => {
    const b = umaBase(wip(1, '2026-08-03T10:00-03:00'))
    b.config.limite_wip_por_coluna = true
    b.config.limite_wip_fluxo = {}
    const r = calcularO1(criarContextoBM(b, HOJE_TESTE, CALENDARIO_PADRAO), {
      ...F,
      periodo: periodoComN(5),
    })
    expect(r.diasDentroDoLimite.n).toBe(0)
    expect(r.statusMeta).toBe('sem-referencia')
    expect(r).not.toHaveProperty('statusMetaAmostraPequena')
  })
  it('schema', () => {
    expect(SCHEMAS_RESULTADO.O1.safeParse(rodar(7, 1)).success).toBe(true)
    expect(SCHEMAS_RESULTADO.O1.safeParse(rodar(20, 0)).success).toBe(true)
  })
})

describe('L6 E2 (evolução vinculada a objetivo >= 60%)', () => {
  /** `v` itens de Melhoria vinculados a um objetivo e `f` sem projeto (fora de objetivo), todos entregues no período. */
  function base(v: number, f: number) {
    const proj: EspecCard = {
      id: 'PR1',
      gran: 'projeto',
      tipo: 'Iniciativa',
      criado: '2026-07-01T08:00-03:00',
      trilha: [['Aguardando priorização', '2026-07-01T08:00-03:00']],
    }
    const filhos: EspecCard[] = Array.from({ length: v + f }, (_, i) => ({
      ...entregues(1)[0]!,
      id: `EV${seq++}`,
      tipo: 'Melhoria' as const,
      ...(i < v ? { pai: 'PR1' } : {}),
    }))
    const b = umaBase([proj, ...filhos])
    b.cards.find((c) => c.card_id === 'PR1')!.objetivo_estrategico = 'Objetivo A'
    b.config.objetivos = ['Objetivo A']
    return criarContextoBM(b, HOJE_TESTE, CALENDARIO_PADRAO)
  }
  const FE: FiltrosFluxo = { ...F, periodo: { tipo: '12m' } }
  const vinc = (v: number, f: number) => calcularE2(base(v, f), FE)
  it('n=0: sem irmão', () => {
    const r = vinc(0, 0)
    expect(r.evolucaoVinculada.n).toBe(0)
    confere(0, r, null)
  })
  it.each([1, 19, 20])('n=%s todos vinculados: dentro', (n) => {
    const r = vinc(n, 0)
    expect(r.evolucaoVinculada.n).toBe(n)
    confere(n, r, 'dentro')
  })
  it.each([1, 19, 20])('n=%s nenhum vinculado: fora', (n) => {
    confere(n, vinc(0, n), 'fora')
  })
  it('limiar 60%: 12 de 19 (63,2%) dentro, 11 de 19 (57,9%) fora; 12 de 20 (60%) dentro, 11 de 20 fora', () => {
    confere(19, vinc(12, 7), 'dentro')
    confere(19, vinc(11, 8), 'fora')
    confere(20, vinc(12, 8), 'dentro')
    confere(20, vinc(11, 9), 'fora')
  })
  it('limiar inclusivo com n < 20: 9 de 15 e 6 de 10 (60% exato) = dentro', () => {
    confere(15, vinc(9, 6), 'dentro')
    confere(10, vinc(6, 4), 'dentro')
    confere(15, vinc(8, 7), 'fora')
  })
  it('schema', () => {
    expect(SCHEMAS_RESULTADO.E2.safeParse(vinc(12, 7)).success).toBe(true)
  })
  it('visão geral: o indicador E2 do nível estratégico repassa o irmão (19 itens, 12 vinculados = dentro); com 20 não leva', () => {
    const ind = (v: number, f: number) =>
      calcularVisaoGeral(base(v, f), ctxAC(baseAC(0)))
        .niveis.find((x) => x.nivel === 'estrategico')
        ?.indicadores.find((i) => i.codigo === 'E2')
    expect(ind(12, 7)?.statusMetaAmostraPequena).toEqual({ n: 19, valor: 'dentro' })
    expect(ind(11, 8)?.statusMetaAmostraPequena).toEqual({ n: 19, valor: 'fora' })
    expect(ind(12, 8)).toBeDefined()
    expect(ind(12, 8)).not.toHaveProperty('statusMetaAmostraPequena')
  })
})

/* ---------------------------------------------------------------- Acelerato */

const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const HOJE_AC = '2026-10-09T18:00:00-03:00'
const FS: FiltrosSustentacao = { equipe: [], prioridade: [], periodo: { tipo: '12s' } }
const ACAO = '2026-09-14T09:00-03:00'

function chamadoAC(i: number, extra: Partial<Chamado> = {}): { c: Chamado; e: EtapaChamado[] } {
  const id = `A${i}`
  const c: Chamado = {
    chamado_id: id,
    organizacao: 'DSPD Sustentação',
    tipo_fila: 'DSPD - SSSC',
    equipe: 'SSSC TOTVS',
    natureza: 'incidente',
    categoria_sistema: 'Protheus - Financeiro',
    excluido: false,
    status: 'Concluído',
    impacto: 'Alto',
    urgencia: 'Baixa',
    prioridade: 'P3',
    prioridade_ajustada_manualmente: false,
    justificativa_ajuste: null,
    aberto_em: t(ACAO),
    primeiro_atendimento_em: t('2026-09-14T09:30-03:00'),
    restaurado_em: t('2026-09-14T11:00-03:00'),
    data_finalizado: t('2026-09-14T11:00-03:00'),
    status_sla_r: 'REALIZADO_NO_PRAZO',
    status_sla_pa: 'NO_PRAZO',
    motivo_escalacao: null,
    motivo_pendencia_atual: null,
    previsao_retorno: null,
    motivo_encerramento: 'Resolução definitiva',
    avaliacao_problema: null,
    excecao_sla_registro_posterior: false,
    incidente_critico_coordenado: false,
    nivel_resolucao: 'N1',
    ...extra,
  }
  const e = (etapa: EtapaChamado['etapa'], a: string, z: string | null): EtapaChamado => ({
    chamado_id: id,
    etapa,
    entrada: t(a),
    saida: z ? t(z) : null,
    motivo_pendencia: null,
  })
  return {
    c,
    e: [
      e('Novo', ACAO, '2026-09-14T09:30-03:00'),
      e('Em atendimento N1', '2026-09-14T09:30-03:00', '2026-09-14T11:00-03:00'),
      e('Encerrado', '2026-09-14T11:00-03:00', null),
    ],
  }
}
const baseAC = (n: number, ajuste: (i: number) => Partial<Chamado> = () => ({})): BaseAC => {
  const xs = Array.from({ length: n }, (_, i) => chamadoAC(i, ajuste(i)))
  return {
    chamados: xs.map((x) => x.c),
    etapas: xs.flatMap((x) => x.e),
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
}
const ctxAC = (b: BaseAC) => criarContextoAC(b, HOJE_AC, CALENDARIO_PADRAO)
const LENTO = {
  primeiro_atendimento_em: t('2026-09-21T09:30-03:00'),
  restaurado_em: t('2026-09-28T11:00-03:00'),
  data_finalizado: t('2026-09-28T11:00-03:00'),
}

describe('L6 S2 (aderência ao SLA de restauração >= 90%)', () => {
  const p3 = (b: BaseAC) => calcularS2(ctxAC(b), FS).prioridades.find((p) => p.prioridade === 'P3')!
  const fora = (k: number) => (i: number) =>
    i < k ? { status_sla_r: 'REALIZADO_APOS_VENCIMENTO' as const } : {}
  it.each(N_FRONTEIRA)('n=%s todos no prazo: dentro', (n) => {
    confere(n, p3(baseAC(n)).restauracao, n === 0 ? null : 'dentro')
  })
  it.each(N_FRONTEIRA.filter((n) => n > 0))('n=%s todos fora do prazo: fora', (n) => {
    confere(n, p3(baseAC(n, fora(n))).restauracao, 'fora')
  })
  it('limiar 90%: 18 de 19 (94,7%) dentro e 17 de 19 (89,5%) fora; 18 de 20 (90%) dentro e 17 de 20 fora', () => {
    confere(19, p3(baseAC(19, fora(1))).restauracao, 'dentro')
    confere(19, p3(baseAC(19, fora(2))).restauracao, 'fora')
    confere(20, p3(baseAC(20, fora(2))).restauracao, 'dentro')
    confere(20, p3(baseAC(20, fora(3))).restauracao, 'fora')
  })
  it('limiar inclusivo com n < 20: 9 de 10 (90% exato) = dentro; 8 de 10 = fora', () => {
    confere(10, p3(baseAC(10, fora(1))).restauracao, 'dentro')
    confere(10, p3(baseAC(10, fora(2))).restauracao, 'fora')
  })
  it('primeiro atendimento (mesma célula do S2) segue o contrato com n=19', () => {
    const pa = p3(baseAC(19)).primeiroAtendimento
    expect(pa.taxa.n).toBe(19)
    confere(19, pa, veredito((pa.taxa as { pct: number }).pct >= 90))
  })
  it('schema', () => {
    for (const n of N_FRONTEIRA)
      expect(SCHEMAS_RESULTADO.S2.safeParse(calcularS2(ctxAC(baseAC(n)), FS)).success).toBe(true)
  })
})

describe('L6 S1 (mediana de cada medida <= alvo em horas)', () => {
  const p3 = (b: BaseAC) => calcularS1(ctxAC(b), FS).prioridades.find((p) => p.prioridade === 'P3')!
  const medidas = ['primeiroAtendimento', 'restauracao'] as const
  it.each(N_FRONTEIRA)('n=%s rápidos: dentro, nas duas medidas', (n) => {
    const c = p3(baseAC(n))
    for (const m of medidas) {
      expect(c[m].n).toBe(n)
      confere(n, c[m], n === 0 ? null : 'dentro')
    }
  })
  it.each(N_FRONTEIRA.filter((n) => n > 0))('n=%s lentos: fora, nas duas medidas', (n) => {
    const c = p3(baseAC(n, () => LENTO))
    for (const m of medidas) confere(n, c[m], 'fora')
  })
  it('veredito bate com mediana <= alvo (oráculo pelo p50 publicado) em n de 1 a 20 com mistura', () => {
    for (let n = 1; n <= 20; n++) {
      const c = p3(baseAC(n, (i) => (i % 2 === 0 ? LENTO : {})))
      for (const m of medidas) {
        const e = c[m].estatistica as { valor?: { p50: number } }
        confere(n, c[m], veredito(e.valor!.p50 <= c[m].alvoHoras))
      }
    }
  })
  it('mediana exatamente no alvo (P1: 15 min e 4 h corridas) com n=5: dentro (limite inclusivo)', () => {
    const b = baseAC(5, () => ({
      prioridade: 'P1' as const,
      primeiro_atendimento_em: t('2026-09-14T09:15-03:00'),
      restaurado_em: t('2026-09-14T13:00-03:00'),
      data_finalizado: t('2026-09-14T13:00-03:00'),
    }))
    const c = calcularS1(ctxAC(b), FS).prioridades.find((p) => p.prioridade === 'P1')!
    for (const m of medidas) {
      expect((c[m].estatistica as { valor?: { p50: number } }).valor!.p50).toBe(c[m].alvoHoras)
      confere(5, c[m], 'dentro')
    }
  })
  it('schema', () => {
    for (const n of N_FRONTEIRA)
      expect(SCHEMAS_RESULTADO.S1.safeParse(calcularS1(ctxAC(baseAC(n)), FS)).success).toBe(true)
  })
})

describe('L6 S8 (reabertura < META_REABERTURA_MAX_PCT)', () => {
  const FS8: FiltrosSustentacao = { equipe: [], prioridade: [], periodo: { tipo: '6m' } }
  const s8 = (n: number, reabertos: number) => {
    const b = baseAC(n)
    const reabertoDe: Record<string, string> = {}
    b.chamados.slice(0, reabertos).forEach((c) => (reabertoDe[c.chamado_id] = 'ANT'))
    return calcularS8(ctxAC(b), FS8, { causasRaiz: {}, reabertoDe, reincidenteAusente: {} })
  }
  it.each(N_FRONTEIRA)('n=%s nenhum reaberto: dentro', (n) => {
    const r = s8(n, 0)
    expect(r.total.n).toBe(n)
    confere(n, r, n === 0 ? null : 'dentro')
  })
  it.each(N_FRONTEIRA.filter((n) => n > 0))('n=%s todos reabertos: fora', (n) => {
    confere(n, s8(n, n), 'fora')
  })
  it('limiar < 5%: 1 de 19 (5,3%) fora; 1 de 20 (5%) fora (estritamente menor); 1 de 21 (4,8%) dentro', () => {
    expect(META_REABERTURA_MAX_PCT).toBe(5)
    confere(19, s8(19, 1), 'fora')
    confere(20, s8(20, 1), 'fora')
    confere(21, s8(21, 1), 'dentro')
  })
  it('sem o campo (extensão ausente): sem irmão e sem veredito', () => {
    const r = calcularS8(ctxAC(baseAC(5)), FS8)
    expect(r.campoDisponivel).toBe(false)
    expect(r.statusMeta).toBe('sem-referencia')
    expect(r).not.toHaveProperty('statusMetaAmostraPequena')
  })
  it('sem resposta fica fora do denominador: o n do irmão é o dos informados, não o dos encerrados', () => {
    const b = baseAC(19)
    const ausente: Record<string, true> = {}
    b.chamados.slice(0, 4).forEach((c) => (ausente[c.chamado_id] = true))
    const r = calcularS8(ctxAC(b), FS8, {
      causasRaiz: {},
      reabertoDe: {},
      reincidenteAusente: ausente,
    })
    expect(r.total.n).toBe(15)
    expect(r.statusMetaAmostraPequena).toEqual({ n: 15, valor: 'dentro' })
  })
  it('schema', () => {
    for (const n of N_FRONTEIRA) expect(SCHEMAS_RESULTADO.S8.safeParse(s8(n, 1)).success).toBe(true)
  })
})

/* ---------------------------------------------------------------- Visão geral e mistura */

describe('L6 visão geral: indicador de um statusMeta só repassa o irmão; grupos não; domínios separados', () => {
  const vg = (nAC: number, ajuste?: (i: number) => Partial<Chamado>, bm: EspecCard[] = []) =>
    calcularVisaoGeral(ctxDe(bm), ctxAC(baseAC(nAC, ajuste)))
  const ind = (r: ReturnType<typeof vg>, nivel: string, codigo: string) =>
    r.niveis.find((x) => x.nivel === nivel)!.indicadores.find((i) => i.codigo === codigo)
  const p1 = () => ({ prioridade: 'P1' as const })
  it.each(N_FRONTEIRA)('S2_P1 com %s chamados P1', (n) => {
    const i = ind(vg(n, p1), 'sustentacao', 'S2_P1')!
    expect(i.base.n).toBe(n)
    if (n >= 1 && n <= 19) {
      expect(i.status).toBe('insuficiente')
      expect(i.statusMetaAmostraPequena).toEqual({ n, valor: 'dentro' })
    } else expect(i).not.toHaveProperty('statusMetaAmostraPequena')
  })
  it('S2_P1 com 19 chamados P1 fora do prazo: irmão fora, e o status do indicador segue insuficiente', () => {
    const r = vg(19, () => ({ ...p1(), status_sla_r: 'REALIZADO_APOS_VENCIMENTO' as const }))
    const i = ind(r, 'sustentacao', 'S2_P1')!
    expect(i.statusMetaAmostraPequena).toEqual({ n: 19, valor: 'fora' })
    expect(i.status).toBe('insuficiente')
  })
  it('indicadores de grupo (T2, T4, S2, S1, O2) nunca levam o irmão', () => {
    const r = vg(19)
    for (const n of r.niveis)
      for (const i of n.indicadores)
        if (['T2', 'T4', 'S2', 'S1', 'O2'].includes(i.codigo))
          expect(i).not.toHaveProperty('statusMetaAmostraPequena')
  })
  it('sem mistura: chamados do Acelerato não geram irmão nos níveis do BusinessMap, e itens BM não geram irmão na sustentação', () => {
    const a = vg(19, p1)
    for (const n of a.niveis.filter((x) => x.nivel !== 'sustentacao'))
      for (const i of n.indicadores) expect(i).not.toHaveProperty('statusMetaAmostraPequena')
    expect(ind(a, 'sustentacao', 'S2_P1')!.statusMetaAmostraPequena?.n).toBe(19)
    const b = vg(0, undefined, entregues(19))
    for (const i of b.niveis.find((x) => x.nivel === 'sustentacao')!.indicadores)
      expect(i).not.toHaveProperty('statusMetaAmostraPequena')
    expect(b.niveis.find((x) => x.nivel === 'sustentacao')!.fonte).toBe('Acelerato')
    expect(
      b.niveis.filter((x) => x.nivel !== 'sustentacao').every((x) => x.fonte === 'BusinessMap'),
    ).toBe(true)
  })
  it('schema da visão geral', () => {
    for (const n of N_FRONTEIRA)
      expect(SCHEMAS_RESULTADO.VISAO_GERAL.safeParse(vg(n, p1)).success).toBe(true)
  })
})
