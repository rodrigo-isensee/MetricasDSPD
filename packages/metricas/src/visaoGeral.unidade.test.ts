import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, instanteDeIso } from './core/calendario'
import {
  ALVOS_PADRAO,
  criarContextoAC,
  type BaseAC,
  type Chamado,
  type EtapaChamado,
} from './acelerato'
import { criarContextoBM } from './businessmap'
import { calcularO2, calcularE3 } from './businessmap'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './businessmap/testing'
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

/** 118 E6.653 (D2 da UX): `unidade` no alerta e em `amostra` do indicador, a base.unidade da métrica de origem. */
describe('visão geral: unidade nos alertas e na amostra dos indicadores (D2)', () => {
  const calcular = (nChamados: number) => {
    const xs = Array.from({ length: nChamados }, (_, i) => chamadoP1(i))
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
    return calcularVisaoGeral(
      criarContextoBM(baseBM, HOJE_TESTE, CALENDARIO_PADRAO),
      criarContextoAC(baseAC, HOJE_TESTE, CALENDARIO_PADRAO),
    )
  }

  it('o alerta do O1 traz a unidade da base do O1 (dias úteis)', () => {
    const a = calcular(25).alertas.find((x) => x.codigo === 'O1_WIP_ACIMA_LIMITE')
    expect(a?.unidade).toBe('dias úteis')
  })

  it('o alerta do O10 traz a unidade da base do O10', () => {
    const base = umaBase([
      {
        id: 'B1',
        criado: '2025-01-10T08:00-03:00',
        trilha: [['Aguardando priorização', '2025-01-10T08:00-03:00']] as [string, string][],
      },
    ])
    const r = calcularVisaoGeral(
      criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO),
      criarContextoAC(
        { chamados: [], etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } },
        HOJE_TESTE,
        CALENDARIO_PADRAO,
      ),
    )
    const a = r.alertas.find((x) => x.codigo === 'O10_BACKLOG_180')
    expect(a).toBeDefined()
    expect(a?.unidade).toBe('itens não iniciados')
  })

  it('alerta que conta classes ou prioridades (S1, S2) não leva unidade', () => {
    const r = calcular(19)
    const contaOutraCoisa = ['S1_MEDIANA_ACIMA_ALVO', 'S2_ABAIXO_90']
    for (const cod of contaOutraCoisa) {
      const a = r.alertas.find((x) => x.codigo === cod)
      expect(a).toBeDefined()
      expect(a).not.toHaveProperty('unidade')
    }
  })

  it('amostra insuficiente do indicador traz a unidade da base do próprio indicador', () => {
    const sust = calcular(19).niveis.find((n) => n.nivel === 'sustentacao')
    const p1 = sust?.indicadores.find((i) => i.codigo === 'S2_P1')
    expect(p1?.amostra).toEqual({ n: 19, minimo: 20, unidade: 'chamados P1' })
  })

  const acVazio = () =>
    criarContextoAC(
      { chamados: [], etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } },
      HOJE_TESTE,
      CALENDARIO_PADRAO,
    )
  const F12S: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
  const F12M: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12m' } }

  it('o alerta do O2 traz a unidade da base do O2 (a mesma da métrica)', () => {
    const concluidos: EspecCard[] = Array.from({ length: 20 }, (_, i) => ({
      id: `C${i}`,
      criado: '2026-08-03T08:00-03:00',
      trilha: trilhaSimples(
        '2026-08-03T08:00-03:00',
        '2026-08-03T09:00-03:00',
        '2026-08-04T09:00-03:00',
        '2026-08-05T09:00-03:00',
      ),
    }))
    const aberto: EspecCard = {
      id: 'A1',
      criado: '2026-07-20T08:00-03:00',
      trilha: [
        ['Aguardando priorização', '2026-07-20T08:00-03:00'],
        ['Em desenvolvimento', '2026-07-20T09:00-03:00'],
      ],
    }
    const bm = criarContextoBM(umaBase([...concluidos, aberto]), HOJE_TESTE, CALENDARIO_PADRAO)
    const o2 = calcularO2(bm, F12S)
    expect(o2.acimaP95).toBeGreaterThan(0)
    const a = calcularVisaoGeral(bm, acVazio()).alertas.find((x) => x.codigo === 'O2_ACIMA_P95')
    expect(a?.unidade).toBe('itens abertos')
    expect(a?.unidade).toBe(o2.base.unidade)
  })

  it('o alerta do E3 traz a unidade da base do E3 (iniciativas)', () => {
    const bm = criarContextoBM(
      umaBase([
        {
          id: 'I1',
          tipo: 'Iniciativa',
          gran: 'projeto',
          criado: '2026-07-01T08:00-03:00',
          trilha: [['Aguardando priorização', '2026-07-01T08:00-03:00']],
        },
      ]),
      HOJE_TESTE,
      CALENDARIO_PADRAO,
    )
    const e3 = calcularE3(bm, F12M)
    expect(e3.semFicha).toBeGreaterThan(0)
    const a = calcularVisaoGeral(bm, acVazio()).alertas.find((x) => x.codigo === 'E3_SEM_RESULTADO')
    expect(a?.unidade).toBe('iniciativas')
    expect(a?.unidade).toBe(e3.base.unidade)
  })

  it('a amostra insuficiente do E2 traz a unidade da evolução vinculada', () => {
    const bm = criarContextoBM(umaBase([]), HOJE_TESTE, CALENDARIO_PADRAO)
    const est = calcularVisaoGeral(bm, acVazio()).niveis.find((n) => n.nivel === 'estrategico')
    const e2 = est?.indicadores.find((i) => i.codigo === 'E2')
    expect(e2?.amostra).toEqual({ n: 0, minimo: 20, unidade: 'itens de evolução' })
    expect(e2?.amostra?.unidade).toBe(e2?.base.unidade)
  })

  it('amostra nula segue nula', () => {
    const sust = calcular(25).niveis.find((n) => n.nivel === 'sustentacao')
    expect(sust?.indicadores.find((i) => i.codigo === 'S2_P1')?.amostra).toBeNull()
  })
})
