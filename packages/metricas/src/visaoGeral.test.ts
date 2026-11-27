import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO, instanteDeIso } from './core/calendario'
import {
  ALVOS_PADRAO,
  criarContextoAC,
  type BaseAC,
  type Chamado,
  type EtapaChamado,
} from './acelerato'
import { criarContextoBM } from './businessmap'
import { HOJE_TESTE, umaBase } from './businessmap/testing'
import { calcularVisaoGeral } from './visaoGeral'

const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)

/** Chamado P1 fechado: abre 14/09 09:00, restaura 15/09 17:00 (15 h úteis, alvo de 4 h). */
function chamadoP1(i: number): { c: Chamado; e: EtapaChamado[] } {
  const id = `P${i}`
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
    urgencia: 'Alta',
    prioridade: 'P1',
    prioridade_ajustada_manualmente: false,
    justificativa_ajuste: null,
    aberto_em: t('2026-09-14T09:00-03:00'),
    primeiro_atendimento_em: t('2026-09-14T10:00-03:00'),
    restaurado_em: t('2026-09-15T17:00-03:00'),
    data_finalizado: t('2026-09-15T17:00-03:00'),
    status_sla_r: 'REALIZADO_APOS_VENCIMENTO',
    status_sla_pa: 'NO_PRAZO',
    motivo_escalacao: null,
    motivo_pendencia_atual: null,
    previsao_retorno: null,
    motivo_encerramento: 'Resolução definitiva',
    avaliacao_problema: null,
    excecao_sla_registro_posterior: false,
    incidente_critico_coordenado: false,
    nivel_resolucao: 'N1',
  }
  const etapa = (nome: EtapaChamado['etapa'], a: string, z: string | null): EtapaChamado => ({
    chamado_id: id,
    etapa: nome,
    entrada: t(a),
    saida: z ? t(z) : null,
    motivo_pendencia: null,
  })
  return {
    c,
    e: [
      etapa('Em atendimento N1', '2026-09-14T09:00-03:00', '2026-09-15T17:00-03:00'),
      etapa('Encerrado', '2026-09-15T17:00-03:00', null),
    ],
  }
}

describe('visão geral: alertas dos dois domínios, em blocos separados', () => {
  const xs = Array.from({ length: 25 }, (_, i) => chamadoP1(i))
  const baseAC: BaseAC = {
    chamados: xs.map((x) => x.c),
    etapas: xs.flatMap((x) => x.e),
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
  const baseBM = umaBase(
    Array.from({ length: 3 }, (_, i) => ({
      id: `W${i}`,
      criado: '2026-07-20T08:00-03:00',
      trilha: [
        ['Aguardando priorização', '2026-07-20T08:00-03:00'],
        ['Em desenvolvimento', '2026-07-20T09:00-03:00'],
      ] as [string, string][],
    })),
  )
  baseBM.config.limite_wip_fluxo = { 'Equipe A': 1 }
  const r = calcularVisaoGeral(
    criarContextoBM(baseBM, HOJE_TESTE, CALENDARIO_PADRAO),
    criarContextoAC(baseAC, HOJE_TESTE, CALENDARIO_PADRAO),
  )

  it('WIP acima do limite em quase todos os dias gera o alerta do O1 com o k de n', () => {
    const a = r.alertas.find((x) => x.codigo === 'O1_WIP_ACIMA_LIMITE')
    expect(a).toBeDefined()
    expect(a?.de).toBeGreaterThanOrEqual(20)
    expect(a?.valor).toBeLessThan(a?.de as number)
  })

  it('099: sem o campo de responsabilidade do atraso o alerta de vencidos internos não é gerado (nulo, nunca 0)', () => {
    expect(r.alertas.find((x) => x.codigo === 'O12_VENCIDOS_INTERNOS')).toBeUndefined()
  })

  it('mediana de restauração acima do alvo gera o alerta do S1', () => {
    const a = r.alertas.find((x) => x.codigo === 'S1_MEDIANA_ACIMA_ALVO')
    expect(a).toMatchObject({ nivel: 'sustentacao', valor: 1, de: 1 })
  })

  it('com 20 chamados P1 ou mais, o indicador de P1 publica o percentual', () => {
    const sust = r.niveis.find((n) => n.nivel === 'sustentacao')
    const p1 = sust?.indicadores.find((i) => i.codigo === 'S2_P1')
    expect(p1?.base.n).toBe(25)
    expect(p1?.valor).not.toBeNull()
    expect(p1?.amostra).toBeNull()
  })

  it('os recortes declaram a janela de cada domínio', () => {
    expect(r.recortes.fluxo.fim).toBe('2026-10-09')
    expect(r.recortes.sustentacao.fim).toBe('2026-10-09')
    expect(r.recortes.estrategico.fim).toBe('2026-10-09')
  })
})

describe('K-493: o status do nível é calculado só sobre os indicadores, sem o que está em semDadoReal', () => {
  /** 25 chamados P1 dentro do SLA (S2 e S2_P1 dentro); `restauracaoFim` decide a mediana do S1 (alvo de 4 h corridas). */
  const contexto = (restauracaoFim: string) => {
    const xs = Array.from({ length: 25 }, (_, i) => chamadoP1(i)).map((x) => ({
      c: {
        ...x.c,
        status_sla_r: 'REALIZADO_NO_PRAZO' as const,
        status_sla_pa: 'NO_PRAZO' as const,
        restaurado_em: t(restauracaoFim),
        data_finalizado: t(restauracaoFim),
      },
      e: x.e,
    }))
    const baseAC: BaseAC = {
      chamados: xs.map((x) => x.c),
      etapas: xs.flatMap((x) => x.e),
      config: { alvos: ALVOS_PADRAO, criterios: [] },
    }
    return {
      bm: criarContextoBM(umaBase([]), HOJE_TESTE, CALENDARIO_PADRAO),
      ac: criarContextoAC(baseAC, HOJE_TESTE, CALENDARIO_PADRAO),
    }
  }
  const nivelSust = (r: ReturnType<typeof calcularVisaoGeral>) =>
    r.niveis.find((n) => n.nivel === 'sustentacao')

  it('com o S1 fora por falta de escala, o status não muda se o valor do S1 muda', () => {
    const foraDoAlvo = contexto('2026-09-15T17:00-03:00') // mediana de 32 h corridas: S1 fora
    const dentroDoAlvo = contexto('2026-09-14T11:00-03:00') // mediana de 2 h corridas: S1 dentro

    // sem o S1 omitido, o valor do S1 decide o status (a prova de que ele teria peso)
    const s1Fora = calcularVisaoGeral(foraDoAlvo.bm, foraDoAlvo.ac, true)
    const s1Dentro = calcularVisaoGeral(dentroDoAlvo.bm, dentroDoAlvo.ac, true)
    expect(nivelSust(s1Fora)?.indicadores.find((i) => i.codigo === 'S1')?.status).toBe('fora')
    expect(nivelSust(s1Dentro)?.indicadores.find((i) => i.codigo === 'S1')?.status).toBe('dentro')
    expect(nivelSust(s1Fora)?.status).toBe('atencao')
    expect(nivelSust(s1Dentro)?.status).toBe('dentro')

    // com o S1 em semDadoReal, os dois valores dão o mesmo status, o de S2 e S2_P1
    const a = calcularVisaoGeral(foraDoAlvo.bm, foraDoAlvo.ac, true, 'sem escala')
    const b = calcularVisaoGeral(dentroDoAlvo.bm, dentroDoAlvo.ac, true, 'sem escala')
    for (const r of [a, b]) {
      expect(nivelSust(r)?.indicadores.map((i) => i.codigo)).toEqual(['S2', 'S2_P1'])
      expect(nivelSust(r)?.indicadores.every((i) => i.status === 'dentro')).toBe(true)
      expect(nivelSust(r)?.status).toBe('dentro')
      expect(r.semDadoReal).toContainEqual({ parte: 'S1', motivo: 'sem escala' })
      expect(r.alertas.some((x) => x.codigo === 'S1_MEDIANA_ACIMA_ALVO')).toBe(false)
    }
  })
})

describe('visão geral só com dado real (110 E2.321)', () => {
  const baseAC: BaseAC = {
    chamados: [],
    etapas: [],
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
  const bm = criarContextoBM(umaBase([]), HOJE_TESTE, CALENDARIO_PADRAO)
  const ac = criarContextoAC(baseAC, HOJE_TESTE, CALENDARIO_PADRAO)

  it('Estratégico só com os quatro de dado real, informativos (K-734); E2 e E3 seguem listados com o motivo', () => {
    const r = calcularVisaoGeral(bm, ac, true)
    expect(r.niveis.map((n) => n.nivel)).toEqual([
      'operacional',
      'tatico',
      'estrategico',
      'sustentacao',
    ])
    expect(
      r.niveis.find((n) => n.nivel === 'estrategico')?.indicadores.map((i) => i.codigo),
    ).toEqual(['E4', 'E9', 'E5', 'E1'])
    expect(r.esperaInvisivel.map((e) => e.nivel)).toEqual(['FL1', 'FL2', 'FL3', 'SUST'])
    expect(r.semDadoReal?.map((x) => x.parte)).toEqual(['estrategico'])
    expect(r.recortes.estrategico.fim).toBe('2026-10-09')
  })

  it('110 E2.330: com s1SemEscala o S1 sai da Sustentação e dos alertas e a parte S1 leva o motivo; sem ele o S1 segue', () => {
    const r = calcularVisaoGeral(bm, ac, true, 'sem escala')
    const sust = r.niveis.find((n) => n.nivel === 'sustentacao')
    expect(sust?.indicadores.map((i) => i.codigo)).toEqual(['S2', 'S2_P1'])
    expect(r.alertas.some((a) => a.codigo === 'S1_MEDIANA_ACIMA_ALVO')).toBe(false)
    expect(r.semDadoReal).toContainEqual({ parte: 'S1', motivo: 'sem escala' })
    const ok = calcularVisaoGeral(bm, ac, true)
    expect(
      ok.niveis.find((n) => n.nivel === 'sustentacao')?.indicadores.map((i) => i.codigo),
    ).toEqual(['S2', 'S1', 'S2_P1'])
    expect(ok.semDadoReal?.some((x) => x.parte === 'S1')).toBe(false)
  })

  it('sem a opção (mock) mantém os quatro níveis e as quatro esperas', () => {
    const r = calcularVisaoGeral(bm, ac)
    expect(r.niveis).toHaveLength(4)
    expect(r.esperaInvisivel).toHaveLength(4)
    expect(r.semDadoReal).toBeUndefined()
  })

  it('O1 sem limite de WIP no recorte sai sem-meta, sem vazar sem-referencia, e não gera alerta', () => {
    const b = umaBase(
      [0, 1].map((i) => ({
        id: `W${i}`,
        criado: '2026-07-20T08:00-03:00',
        trilha: [
          ['Aguardando priorização', '2026-07-20T08:00-03:00'],
          ['Em desenvolvimento', '2026-07-20T09:00-03:00'],
        ] as [string, string][],
      })),
    )
    b.config.limite_wip_fluxo = {}
    b.config.limite_wip_por_coluna = true
    const r = calcularVisaoGeral(criarContextoBM(b, HOJE_TESTE, CALENDARIO_PADRAO), ac)
    const o1 = r.niveis[0]?.indicadores.find((i) => i.codigo === 'O1')
    expect(o1?.status).toBe('sem-meta')
    expect(o1?.valor).toBeNull()
    expect(r.alertas.some((a) => a.codigo === 'O1_WIP_ACIMA_LIMITE')).toBe(false)
  })
})
