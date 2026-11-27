import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { instanteDeIso } from '../core/calendario'
import {
  calcularEIAcelerato,
  calcularS1,
  calcularS2,
  calcularS4,
  calcularS5,
  calcularS9,
  calcularS7,
  criarContextoAC,
  ALVOS_PADRAO,
  CALENDARIO_SUSTENTACAO_PADRAO,
  TURNOS_SUSTENTACAO,
  type BaseAC,
  type Chamado,
  type EtapaChamado,
} from './index'
import { justificativaInformada } from './modelo'
import { noIntervalo } from './comum'
import { motivoDaPendencia, pausaOSla, totalizadorDaEtapa } from './totalizadores'

const HOJE = '2026-10-09T18:00:00-03:00'
const t = instanteDeIso
const F = { equipe: [], prioridade: [], periodo: { tipo: '12s' as const } }

function chamado(i: number, extra: Partial<Chamado> = {}): { c: Chamado; e: EtapaChamado[] } {
  const id = `T${i}`
  const aberto = t('2026-09-14T09:00-03:00', CALENDARIO_PADRAO)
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
    aberto_em: aberto,
    primeiro_atendimento_em: t('2026-09-14T09:30-03:00', CALENDARIO_PADRAO),
    restaurado_em: t('2026-09-15T17:00-03:00', CALENDARIO_PADRAO),
    data_finalizado: t('2026-09-15T17:00-03:00', CALENDARIO_PADRAO),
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
  const e = (
    etapa: EtapaChamado['etapa'],
    a: string,
    z: string | null,
    motivo: EtapaChamado['motivo_pendencia'] = null,
  ): EtapaChamado => ({
    chamado_id: id,
    etapa,
    entrada: t(a, CALENDARIO_PADRAO),
    saida: z ? t(z, CALENDARIO_PADRAO) : null,
    motivo_pendencia: motivo,
  })
  return {
    c,
    e: [
      e('Novo', '2026-09-14T09:00-03:00', '2026-09-14T09:30-03:00'),
      e('Em atendimento N1', '2026-09-14T09:30-03:00', '2026-09-14T12:00-03:00'),
      e('Pendente', '2026-09-14T12:00-03:00', '2026-09-15T09:00-03:00', 'Aguardando solicitante'),
      e('Em atendimento N1', '2026-09-15T09:00-03:00', '2026-09-15T16:00-03:00'),
      e('Aguardando validação', '2026-09-15T16:00-03:00', '2026-09-15T17:00-03:00'),
      e('Encerrado', '2026-09-15T17:00-03:00', null),
    ],
  }
}
const baseDe = (n: number, ajuste?: (i: number) => Partial<Chamado>): BaseAC => {
  const xs = Array.from({ length: n }, (_, i) => chamado(i, ajuste?.(i)))
  return {
    chamados: xs.map((x) => x.c),
    etapas: xs.flatMap((x) => x.e),
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
}

describe('S1 só na escala P1 a P5 (pedido 105, E7.238)', () => {
  const base = (): BaseAC => {
    const b = baseDe(60, (i) => ({ escala_p: !(i >= 25 && i < 45) }))
    for (const c of b.chamados.slice(52)) delete c.prioridade
    return b
  }

  it('mede só a escala P; conta as outras escalas e os sem prazo, sem entrar na estatística', () => {
    const r = calcularS1(criarContextoAC(base(), HOJE, CALENDARIO_PADRAO), F)
    expect(r.foraDaMatriz).toEqual({ outrasEscalas: 20, semPrazo: 8 })
    expect(r.base.n).toBe(32)
    const p3 = r.prioridades.find((p) => p.prioridade === 'P3')!
    expect(p3.primeiroAtendimento.n).toBe(32)
    expect(p3.restauracao.n).toBe(32)
  })

  it('as exceções de registro posterior contam só dentro da escala P (as de outras escalas já estão fora)', () => {
    const b = baseDe(30, (i) => ({ escala_p: i >= 10, excecao_sla_registro_posterior: i < 14 }))
    const r = calcularS1(criarContextoAC(b, HOJE, CALENDARIO_PADRAO), F)
    expect(r.excecoesForaDaApuracao).toBe(4)
    expect(r.foraDaMatriz?.outrasEscalas).toBe(10)
  })

  it('sem a marca da escala (mock e base semeada) vale a escala P: nada fica fora além do sem prioridade', () => {
    const r = calcularS1(criarContextoAC(baseDe(25), HOJE, CALENDARIO_PADRAO), F)
    expect(r.foraDaMatriz).toEqual({ outrasEscalas: 0, semPrazo: 0 })
    expect(r.base.n).toBe(25)
  })

  it('a contagem de fora não depende do filtro de prioridade', () => {
    const r = calcularS1(criarContextoAC(base(), HOJE, CALENDARIO_PADRAO), {
      ...F,
      prioridade: ['P1'],
    })
    expect(r.foraDaMatriz).toEqual({ outrasEscalas: 20, semPrazo: 8 })
  })

  it('abaixo de 20 chamados da escala P a estatística não é publicada, mesmo com muitos fora', () => {
    const r = calcularS1(
      criarContextoAC(
        baseDe(60, (i) => ({ escala_p: i < 10 })),
        HOJE,
        CALENDARIO_PADRAO,
      ),
      F,
    )
    expect(r.foraDaMatriz?.outrasEscalas).toBe(50)
    expect(
      r.prioridades.find((p) => p.prioridade === 'P3')!.primeiroAtendimento.estatistica.status,
    ).toBe('insuficiente')
  })
})

describe('Acelerato', () => {
  it('S5 (F2): a base é todo chamado escalado e o sem motivo vira "Não informado"', () => {
    const ctx = criarContextoAC(
      baseDe(24, (i) => ({
        nivel_resolucao: i < 20 ? 'N2' : i < 22 ? 'Fornecedor' : 'N1',
        motivo_escalacao: i < 18 ? 'Sem conhecimento técnico no N1' : null,
      })),
      HOJE,
      CALENDARIO_PADRAO,
    )
    const r = calcularS5(ctx, F)
    expect(r.base.n).toBe(22)
    expect(r.naoInformado).toBe(4)
    expect(r.motivos.reduce((a, m) => a + m.n, 0)).toBe(18)
  })

  it('S1 desconta as pendências do relógio de resolução e mede em horas úteis', () => {
    const ctx = criarContextoAC(baseDe(25), HOJE, CALENDARIO_PADRAO)
    const r = calcularS1(ctx, F)
    const p3 = r.prioridades.find((p) => p.prioridade === 'P3')
    expect(p3?.restauracao.estatistica.status).toBe('ok')
    // 14/09 09:00 -> 15/09 17:00 = 15 h úteis; pausas: 5 h (pendente) + 1 h (validação); relógio = 9 h
    if (p3?.restauracao.estatistica.status === 'ok')
      expect(p3.restauracao.estatistica.valor.p50).toBeCloseTo(9, 6)
    if (p3?.primeiroAtendimento.estatistica.status === 'ok')
      expect(p3.primeiroAtendimento.estatistica.valor.p50).toBeCloseTo(0.5, 6)
  })

  it('D3b (Decisão 13): o dia útil da Sustentação tem 528 min (08:00-12:00 e 13:00-17:48), o BusinessMap segue com 480, e os alvos em dias são dias x 8,8 h', () => {
    expect(TURNOS_SUSTENTACAO).toEqual([
      { inicioMin: 480, fimMin: 720 },
      { inicioMin: 780, fimMin: 1068 },
    ])
    expect(CALENDARIO_SUSTENTACAO_PADRAO.horasPorDia).toBe(8.8)
    expect(CALENDARIO_PADRAO.horasPorDia).toBe(8)
    const restauracao = (p: string) =>
      ALVOS_PADRAO.find((a) => a.prioridade === p)!.restauracao_horas
    expect([restauracao('P3'), restauracao('P4'), restauracao('P5')]).toEqual([17.6, 44, 88])
    expect(ALVOS_PADRAO.find((a) => a.prioridade === 'P5')!.primeiro_atendimento_horas).toBe(8.8)
    // prazos escritos em horas no PROC não mudam
    expect(ALVOS_PADRAO.map((a) => a.primeiro_atendimento_horas).slice(0, 4)).toEqual([
      0.25, 0.5, 2, 4,
    ])
    expect(restauracao('P1')).toBe(4)
    expect(restauracao('P2')).toBe(8)
  })

  it('S1 informa as horas do dia útil do calendário usado, para a web converter horas em dias (8,8 na Sustentação, 8 no calendário padrão)', () => {
    expect(
      calcularS1(criarContextoAC(baseDe(25), HOJE, CALENDARIO_SUSTENTACAO_PADRAO), F)
        .horasPorDiaUtil,
    ).toBe(8.8)
    expect(
      calcularS1(criarContextoAC(baseDe(25), HOJE, CALENDARIO_PADRAO), F).horasPorDiaUtil,
    ).toBe(8)
  })

  it('S1 escolhe a medida pela unidade do alvo da célula: P1 e P2 (primeiro atendimento) em tempo corrido, os demais em útil (Q-099-11)', () => {
    const ctx = criarContextoAC(
      baseDe(25, (i) => ({ prioridade: i < 5 ? 'P1' : i < 10 ? 'P2' : 'P3' })),
      HOJE,
      CALENDARIO_PADRAO,
    )
    const r = calcularS1(ctx, F)
    const ps = (pr: string) => r.prioridades.find((p) => p.prioridade === pr)!
    expect(ps('P1').primeiroAtendimento.unidade).toBe('corrido')
    expect(ps('P1').restauracao.unidade).toBe('corrido')
    expect(ps('P2').primeiroAtendimento.unidade).toBe('corrido')
    expect(ps('P2').restauracao.unidade).toBe('util')
    expect(ps('P3').restauracao.unidade).toBe('util')
    expect(
      ALVOS_PADRAO.filter((a) => a.unidade_primeiro_atendimento === 'corrido').map(
        (a) => a.prioridade,
      ),
    ).toEqual(['P1', 'P2'])
    expect(
      ALVOS_PADRAO.filter((a) => a.unidade_restauracao === 'corrido').map((a) => a.prioridade),
    ).toEqual(['P1'])
  })

  it('S1: a mesma amostra dá 10 h corridas (32 h menos 22 h de pausa no relógio corrido) ou 9 h úteis, conforme a unidade do alvo', () => {
    const med = (unidade: 'corrido' | 'util') => {
      const base = baseDe(25)
      const alvos = ALVOS_PADRAO.map((a) =>
        a.prioridade === 'P3'
          ? { ...a, unidade_primeiro_atendimento: unidade, unidade_restauracao: unidade }
          : a,
      )
      const p3 = calcularS1(
        criarContextoAC({ ...base, config: { ...base.config, alvos } }, HOJE, CALENDARIO_PADRAO),
        F,
      ).prioridades.find((p) => p.prioridade === 'P3')!
      const v = (x: typeof p3.restauracao) =>
        x.estatistica.status === 'ok' ? x.estatistica.valor.p50 : NaN
      return { r: v(p3.restauracao), pa: v(p3.primeiroAtendimento), u: p3.restauracao.unidade }
    }
    expect(med('corrido')).toEqual({ r: 10, pa: 0.5, u: 'corrido' })
    const util = med('util')
    expect(util.r).toBeCloseTo(9, 6)
    expect(util.pa).toBeCloseTo(0.5, 6)
    expect(util.u).toBe('util')
  })

  it('S1 repassa a unidade de exibição do PROC (K-314) sem usá-la em conta: números idênticos com qualquer unidade, inclusive nula', () => {
    // 25 chamados de P3 (acima de 20): estatística e razão saem e são comparadas
    const base = baseDe(25)
    const com = (exibir: (a: (typeof ALVOS_PADRAO)[number]) => (typeof ALVOS_PADRAO)[number]) =>
      calcularS1(
        criarContextoAC(
          { ...base, config: { ...base.config, alvos: ALVOS_PADRAO.map(exibir) } },
          HOJE,
          CALENDARIO_PADRAO,
        ),
        F,
      )
    const padrao = com((a) => a)
    const celulas = (r: typeof padrao) =>
      r.prioridades.map((p) => [
        p.prioridade,
        p.primeiroAtendimento.exibirEm,
        p.restauracao.exibirEm,
      ])
    expect(celulas(padrao)).toEqual([
      ['P1', 'min', 'h'],
      ['P2', 'min', 'h'],
      ['P3', 'h', 'dia'],
      ['P4', 'h', 'dia'],
      ['P5', 'dia', 'dia'],
    ])
    const nulas = com((a) => ({
      ...a,
      exibir_primeiro_atendimento: null,
      exibir_restauracao: null,
    }))
    expect(celulas(nulas).map((c) => [c[1], c[2]])).toEqual(Array(5).fill([null, null]))
    const trocadas = com((a) => ({
      ...a,
      exibir_primeiro_atendimento: 'dia',
      exibir_restauracao: 'min',
    }))
    const semExibir = (r: typeof padrao) =>
      JSON.parse(
        JSON.stringify(r, (k, v: unknown) => (k === 'exibirEm' ? undefined : v)),
      ) as unknown
    const p3 = padrao.prioridades.find((p) => p.prioridade === 'P3')!
    expect(p3.restauracao.razaoMediana).toBe(0.51)
    expect(p3.restauracao.estatistica.status).toBe('ok')
    expect(semExibir(nulas)).toEqual(semExibir(padrao))
    expect(semExibir(trocadas)).toEqual(semExibir(padrao))
  })

  it('exceções de registro posterior ficam fora e a prioridade com menos de 20 chamados é insuficiente (nunca agregada)', () => {
    const ctx = criarContextoAC(
      baseDe(25, (i) => ({ excecao_sla_registro_posterior: i < 6 })),
      HOJE,
      CALENDARIO_PADRAO,
    )
    const r = calcularS1(ctx, F)
    expect(r.excecoesForaDaApuracao).toBe(6)
    const p3 = r.prioridades.find((p) => p.prioridade === 'P3')
    expect(p3?.restauracao.n).toBe(19)
    expect(p3?.restauracao.estatistica.status).toBe('insuficiente')
    expect(r.prioridades.map((p) => p.prioridade)).toEqual(['P1', 'P2', 'P3', 'P4', 'P5'])
  })

  it('S2 separa primeiro atendimento de restauração e mostra k de n abaixo de 20', () => {
    const ctx = criarContextoAC(
      baseDe(22, (i) => ({
        status_sla_r: i < 4 ? 'REALIZADO_APOS_VENCIMENTO' : 'REALIZADO_NO_PRAZO',
      })),
      HOJE,
      CALENDARIO_PADRAO,
    )
    const p3 = calcularS2(ctx, F).prioridades.find((p) => p.prioridade === 'P3')
    expect(p3?.restauracao.taxa).toMatchObject({ status: 'ok', k: 18, n: 22 })
    expect(p3?.restauracao.statusMeta).toBe('fora') // 81,8% < 90%
    expect(p3?.primeiroAtendimento.taxa).toMatchObject({ k: 22, n: 22 })
    expect(
      calcularS2(ctx, F).prioridades.find((p) => p.prioridade === 'P1')?.restauracao.taxa.status,
    ).toBe('insuficiente')
  })

  it('S2 com 19 chamados: statusMeta sem-referencia e o veredito no irmão com n (ADR 0039, L6); com 20 sem irmão', () => {
    const de = (n: number) =>
      criarContextoAC(
        baseDe(n, (i) => ({
          status_sla_r: i < 4 ? 'REALIZADO_APOS_VENCIMENTO' : 'REALIZADO_NO_PRAZO',
        })),
        HOJE,
        CALENDARIO_PADRAO,
      )
    const r = (n: number) =>
      calcularS2(de(n), F).prioridades.find((p) => p.prioridade === 'P3')?.restauracao
    expect(r(19)?.statusMeta).toBe('sem-referencia')
    expect(r(19)?.statusMetaAmostraPequena).toEqual({ n: 19, valor: 'fora' })
    expect(r(20)?.statusMeta).toBe('fora')
    expect(r(20)).not.toHaveProperty('statusMetaAmostraPequena')
  })

  it('S7 mantém ajuste de prioridade e reclassificação de tipo em blocos separados', () => {
    const ctx = criarContextoAC(
      baseDe(22, (i) => ({
        prioridade_ajustada_manualmente: i < 3,
        justificativa_ajuste: i < 2 ? 'x' : null,
        motivo_encerramento: i >= 20 ? 'Reclassificado, não é incidente' : 'Resolução definitiva',
      })),
      HOJE,
      CALENDARIO_PADRAO,
    )
    const r = calcularS7(ctx, F)
    expect(r.ajusteDePrioridade.totais.ocorrencias).toBe(3)
    expect(r.ajusteDePrioridade.justificados).toEqual({ k: 2, n: 3 })
    expect(r.reclassificacaoDeTipo.totais.ocorrencias).toBe(2)
  })

  it('S7 conta o indicador justificativa_informada quando o texto não está presente, sem mudar o resultado com o texto', () => {
    const base = (f: (i: number) => Partial<Chamado>) =>
      calcularS7(
        criarContextoAC(
          baseDe(22, (i) => ({ prioridade_ajustada_manualmente: i < 3, ...f(i) })),
          HOJE,
          CALENDARIO_PADRAO,
        ),
        F,
      )
    const comTexto = base((i) => ({ justificativa_ajuste: i < 2 ? 'x' : null }))
    const comIndicador = base((i) => ({
      justificativa_ajuste: null,
      justificativa_informada: i < 2,
    }))
    expect(comIndicador.ajusteDePrioridade.justificados).toEqual({ k: 2, n: 3 })
    expect(comIndicador).toEqual(comTexto)
    expect(
      base(() => ({ justificativa_ajuste: null, justificativa_informada: false }))
        .ajusteDePrioridade.justificados.k,
    ).toBe(0)
  })

  it('R6: justificativa só com espaços ou vazia NÃO conta; texto não vazio conta', () => {
    expect(justificativaInformada(null)).toBe(false)
    expect(justificativaInformada('')).toBe(false)
    expect(justificativaInformada('  \t\n ')).toBe(false)
    expect(justificativaInformada(' x ')).toBe(true)
    const r = calcularS7(
      criarContextoAC(
        baseDe(22, (i) => ({
          prioridade_ajustada_manualmente: i < 3,
          justificativa_ajuste: i === 0 ? 'motivo' : i === 1 ? '   ' : i === 2 ? '' : null,
        })),
        HOJE,
        CALENDARIO_PADRAO,
      ),
      F,
    )
    expect(r.ajusteDePrioridade.justificados).toEqual({ k: 1, n: 3 })
  })

  it('espera invisível da sustentação (E7.243): cliente = tempo das etapas sem as finais; time = cliente menos esperas e fila inicial', () => {
    const ctx = criarContextoAC(baseDe(25), HOJE, CALENDARIO_PADRAO)
    const r = calcularEIAcelerato(ctx, F)
    expect(r.fonte).toBe('Acelerato')
    expect(r.segmentoPor).toBe('prioridade')
    expect(r.segmentos.map((x) => x.rotulo)).toEqual(['P1', 'P2', 'P3', 'P4', 'P5'])
    const p3 = r.segmentos.find((x) => x.chave === 'p3')?.estatistica
    expect(p3?.status).toBe('ok')
    if (p3?.status === 'ok') {
      expect(p3.valor.cliente).toBeCloseTo(15, 6)
      expect(p3.valor.time).toBeCloseTo(2.5 + 6, 6)
    }
  })

  it('espera invisível da sustentação é segmentada por prioridade: cada uma com a sua mediana e a regra de 20', () => {
    const feitos = [
      ...Array.from({ length: 20 }, (_, i) => chamado(i)),
      ...Array.from({ length: 12 }, (_, i) =>
        chamado(100 + i, { prioridade: 'P2', impacto: 'Alto', urgencia: 'Alta' }),
      ),
    ]
    const base = baseDe(0)
    const ctx = criarContextoAC(
      { ...base, chamados: feitos.map((x) => x.c), etapas: feitos.flatMap((x) => x.e) },
      HOJE,
      CALENDARIO_PADRAO,
    )
    const r = calcularEIAcelerato(ctx, F)
    const st = Object.fromEntries(r.segmentos.map((x) => [x.chave, x.estatistica.status]))
    expect(st['p3']).toBe('ok')
    expect(st['p2']).toBe('insuficiente')
    expect(r.segmentos.find((x) => x.chave === 'p3')?.n).toBe(20)
  })

  it('S4 é por prioridade e, dentro dela, por nível; célula ou prioridade com menos de 20 não publica (nunca agregada)', () => {
    const feitos = [
      ...Array.from({ length: 20 }, (_, i) => chamado(i)),
      ...Array.from({ length: 12 }, (_, i) =>
        chamado(100 + i, { prioridade: 'P2', impacto: 'Alto', urgencia: 'Alta' }),
      ),
    ]
    const base = baseDe(0)
    const ctx = criarContextoAC(
      { ...base, chamados: feitos.map((x) => x.c), etapas: feitos.flatMap((x) => x.e) },
      HOJE,
      CALENDARIO_PADRAO,
    )
    const r = calcularS4(ctx, F)
    expect(r.prioridades.map((p) => p.prioridade)).toEqual(['P1', 'P2', 'P3', 'P4', 'P5'])
    const p3 = r.prioridades.find((p) => p.prioridade === 'P3')
    const p2 = r.prioridades.find((p) => p.prioridade === 'P2')
    expect([p3?.n, p2?.n]).toEqual([20, 12])
    const n1p3 = p3?.niveis.find((x) => x.nivel === 'N1')
    expect(n1p3?.pct).toBe(100)
    expect(n1p3?.tempoEtapa?.status).toBe('ok')
    const n1p2 = p2?.niveis.find((x) => x.nivel === 'N1')
    expect(n1p2?.n).toBe(12)
    expect(n1p2?.pct).toBeNull()
    expect(n1p2?.tempoEtapa?.status).toBe('insuficiente')
  })

  it('mapeia etapas e motivos de pendência aos cinco totalizadores', () => {
    expect(totalizadorDaEtapa('Novo', null)).toBe('sem-atendimento')
    expect(totalizadorDaEtapa('Em atendimento N3', null)).toBe('em-atendimento')
    expect(totalizadorDaEtapa('Pendente', 'Aguardando janela de mudança')).toBe('espera-combinada')
    expect(totalizadorDaEtapa('Pendente', 'Aguardando fornecedor')).toBe('espera-outros-times')
    expect(totalizadorDaEtapa('Aguardando validação', null)).toBe('espera-solicitante')
    expect(totalizadorDaEtapa('Encerrado', null)).toBeNull()
  })

  it('S1 marca "fora" quando a mediana passa do alvo e devolve só as prioridades filtradas', () => {
    const ctx = criarContextoAC(
      baseDe(25, () => ({ prioridade: 'P1' })),
      HOJE,
      CALENDARIO_PADRAO,
    )
    const r = calcularS1(ctx, { ...F, prioridade: ['P1'] })
    expect(r.prioridades.map((p) => p.prioridade)).toEqual(['P1'])
    // restauração de 9 h úteis contra o alvo de 4 h do P1
    expect(r.prioridades[0]?.restauracao.statusMeta).toBe('fora')
    expect(r.prioridades[0]?.primeiroAtendimento.statusMeta).toBe('fora')
  })

  it('D5a: de-para das esperas decididas; Equipe Interna, Aprovação, Mudança e Data Acordada ficam fora', () => {
    expect(motivoDaPendencia('Aguardando Solicitante', null)).toBe('Aguardando solicitante')
    expect(motivoDaPendencia('Aguardando Suporte Terceiros', null)).toBe('Aguardando fornecedor')
    expect(motivoDaPendencia('Aguardando Fornecedor', null)).toBe('Aguardando fornecedor')
    expect(motivoDaPendencia(' aguardando janela de mudança (Deploy Produção) ', null)).toBe(
      'Aguardando janela de mudança',
    )
    expect(motivoDaPendencia('Aguardando Janela de Mudança', null)).toBe(
      'Aguardando janela de mudança',
    )
    expect(motivoDaPendencia('Pendente', null)).toBe('Não classificado')
    expect(motivoDaPendencia('Pendente', 'Aguardando área vinculada')).toBe(
      'Aguardando área vinculada',
    )
    for (const fora of [
      'Aguardando Equipe Interna',
      'Aguardando Aprovação',
      'Aguardando Mudança',
      'Data Acordada',
      'Aguardando validação',
      'Em atendimento N1',
    ]) {
      expect(motivoDaPendencia(fora, null)).toBeNull()
    }
    expect(pausaOSla('Aguardando Suporte Terceiros')).toBe(true)
    expect(pausaOSla('Pendente')).toBe(true)
    expect(pausaOSla('pendente')).toBe(true)
    expect(pausaOSla(' Pendente ')).toBe(true)
    expect(pausaOSla('Aguardando validação')).toBe(true)
    expect(pausaOSla('Aguardando Validação')).toBe(true)
    expect(pausaOSla('AGUARDANDO VALIDACAO')).toBe(true)
    expect(pausaOSla('Aguardando Equipe Interna')).toBe(false)
    expect(pausaOSla('Aguardando Aprovação')).toBe(false)
  })

  it('D5a: S9 e S1 leem as esperas reais; Equipe Interna não conta na S9 nem desconta da S1', () => {
    const base = baseDe(25)
    const esperas = (etapa: string): EtapaChamado[] =>
      base.chamados.map((c) => ({
        chamado_id: c.chamado_id,
        etapa: etapa as EtapaChamado['etapa'],
        entrada: t('2026-09-14T09:00-03:00', CALENDARIO_PADRAO),
        saida: t('2026-09-14T11:00-03:00', CALENDARIO_PADRAO),
        motivo_pendencia: null,
      }))
    const sem = baseDe(25)
    const comEspera = criarContextoAC(
      { ...base, etapas: [...sem.etapas, ...esperas('Aguardando Suporte Terceiros')] },
      HOJE,
      CALENDARIO_PADRAO,
    )
    const s9 = calcularS9(comEspera, F)
    const forn = s9.porMotivo.find((m) => m.motivo === 'Aguardando fornecedor')
    expect(forn?.n).toBe(25)
    if (forn?.estatistica.status === 'ok') expect(forn.estatistica.valor.p50).toBeCloseTo(2, 6)
    else throw new Error('S9 sem estatística')
    // 9 h do relógio menos as 2 h de espera
    const p3 = calcularS1(comEspera, F).prioridades.find((p) => p.prioridade === 'P3')
    if (p3?.restauracao.estatistica.status === 'ok')
      expect(p3.restauracao.estatistica.valor.p50).toBeCloseTo(7, 6)
    else throw new Error('S1 sem estatística')
    const interna = criarContextoAC(
      { ...base, etapas: [...sem.etapas, ...esperas('Aguardando Equipe Interna')] },
      HOJE,
      CALENDARIO_PADRAO,
    )
    expect(calcularS9(interna, F).porMotivo.some((m) => m.motivo.includes('Equipe'))).toBe(false)
    const p3i = calcularS1(interna, F).prioridades.find((p) => p.prioridade === 'P3')
    if (p3i?.restauracao.estatistica.status === 'ok')
      expect(p3i.restauracao.estatistica.valor.p50).toBeCloseTo(9, 6)
    else throw new Error('S1 sem estatística')
  })

  it('pausa depois da restauração não entra no relógio de restauração (S1)', () => {
    const base = baseDe(25)
    const extras: EtapaChamado[] = base.chamados.map((c) => ({
      chamado_id: c.chamado_id,
      etapa: 'Pendente',
      entrada: t('2026-09-16T09:00-03:00', CALENDARIO_PADRAO),
      saida: t('2026-09-16T12:00-03:00', CALENDARIO_PADRAO),
      motivo_pendencia: 'Aguardando solicitante',
    }))
    const ctx = criarContextoAC(
      { ...base, etapas: [...base.etapas, ...extras] },
      HOJE,
      CALENDARIO_PADRAO,
    )
    const p3 = calcularS1(ctx, F).prioridades.find((p) => p.prioridade === 'P3')
    expect(p3?.restauracao.estatistica.status).toBe('ok')
    if (p3?.restauracao.estatistica.status === 'ok')
      expect(p3.restauracao.estatistica.valor.p50).toBeCloseTo(9, 6)
  })

  it('chamado sem etapas registradas entra com tempo zero em cada etapa (S4)', () => {
    const base = baseDe(22, () => ({ nivel_resolucao: 'N2' }))
    const ctx = criarContextoAC({ ...base, etapas: [] }, HOJE, CALENDARIO_PADRAO)
    const p3 = calcularS4(ctx, F).prioridades.find((p) => p.prioridade === 'P3')
    const n2 = p3?.niveis.find((x) => x.nivel === 'N2')
    expect(n2?.tempoEtapa?.status).toBe('ok')
    if (n2?.tempoEtapa?.status === 'ok') expect(n2.tempoEtapa.valor.p50).toBe(0)
  })

  it('noIntervalo: instante nulo está fora; datas na borda estão dentro', () => {
    const ctx = criarContextoAC(baseDe(1), HOJE, CALENDARIO_PADRAO)
    const j = { inicio: '2026-09-14', fim: '2026-09-15' }
    expect(noIntervalo(ctx, null, j)).toBe(false)
    expect(noIntervalo(ctx, t('2026-09-15T23:00-03:00', CALENDARIO_PADRAO), j)).toBe(true)
    expect(noIntervalo(ctx, t('2026-09-16T00:30-03:00', CALENDARIO_PADRAO), j)).toBe(false)
  })
})

describe('S4: linha Sem nível (K-706, pedido 118, P-S3-1 = 1a)', () => {
  it('N1 + N2 + N3 + Fornecedor + Sem nível fecha com os fechados da prioridade, sem mudar os níveis', () => {
    const feitos = [
      ...Array.from({ length: 12 }, (_, i) => chamado(i, { nivel_resolucao: 'N1' })),
      ...Array.from({ length: 3 }, (_, i) => chamado(20 + i, { nivel_resolucao: 'N3' })),
      ...Array.from({ length: 10 }, (_, i) => chamado(40 + i, { nivel_resolucao: null })),
    ]
    const base = baseDe(0)
    const ctx = criarContextoAC(
      { ...base, chamados: feitos.map((x) => x.c), etapas: feitos.flatMap((x) => x.e) },
      HOJE,
      CALENDARIO_PADRAO,
    )
    const p3 = calcularS4(ctx, F).prioridades.find((p) => p.prioridade === 'P3')!
    expect(p3.n).toBe(25)
    expect(p3.niveis.map((x) => [x.nivel, x.n])).toEqual([
      ['N1', 12],
      ['N2', 0],
      ['N3', 3],
      ['Fornecedor', 0],
    ])
    expect(p3.semNivel?.n).toBe(10)
    expect(p3.semNivel?.pct).toBe(40)
    expect(p3.niveis.reduce((a, x) => a + x.n, 0) + (p3.semNivel?.n ?? 0)).toBe(p3.n)
  })

  it('com Fornecedor maior que zero junto de Sem nível, a soma dos cinco ainda fecha com n', () => {
    const feitos = [
      ...Array.from({ length: 8 }, (_, i) => chamado(i, { nivel_resolucao: 'N1' })),
      ...Array.from({ length: 6 }, (_, i) => chamado(20 + i, { nivel_resolucao: 'Fornecedor' })),
      ...Array.from({ length: 9 }, (_, i) => chamado(40 + i, { nivel_resolucao: null })),
    ]
    const ctx = criarContextoAC(
      { ...baseDe(0), chamados: feitos.map((x) => x.c), etapas: feitos.flatMap((x) => x.e) },
      HOJE,
      CALENDARIO_PADRAO,
    )
    const p3 = calcularS4(ctx, F).prioridades.find((p) => p.prioridade === 'P3')!
    expect(p3.n).toBe(23)
    expect(p3.niveis.find((x) => x.nivel === 'Fornecedor')?.n).toBe(6)
    expect(p3.semNivel?.n).toBe(9)
    expect(p3.niveis.reduce((a, x) => a + x.n, 0) + (p3.semNivel?.n ?? 0)).toBe(p3.n)
  })

  it('abaixo de 20 chamados na prioridade o percentual vai no envelope de amostra pequena', () => {
    const feitos = [
      ...Array.from({ length: 4 }, (_, i) => chamado(i, { nivel_resolucao: 'N1' })),
      ...Array.from({ length: 2 }, (_, i) => chamado(20 + i, { nivel_resolucao: null })),
    ]
    const ctx = criarContextoAC(
      { ...baseDe(0), chamados: feitos.map((x) => x.c), etapas: feitos.flatMap((x) => x.e) },
      HOJE,
      CALENDARIO_PADRAO,
    )
    const p3 = calcularS4(ctx, F).prioridades.find((p) => p.prioridade === 'P3')!
    expect(p3.semNivel?.n).toBe(2)
    expect(p3.semNivel?.pct).toBeNull()
    expect(p3.semNivel?.pctAmostraPequena).toEqual({ n: 6, valor: 33.33 })
  })

  it('prioridade sem chamado fechado devolve Sem nível zerado e sem percentual', () => {
    const ctx = criarContextoAC(baseDe(0), HOJE, CALENDARIO_PADRAO)
    const p1 = calcularS4(ctx, F).prioridades.find((p) => p.prioridade === 'P1')!
    expect(p1.semNivel).toEqual({ n: 0, pct: null })
  })
})
