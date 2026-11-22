import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO, instanteDeIso as t } from '../core/calendario'
import { ALVOS_PADRAO, calcularO17, criarContextoAC, type BaseAC, type Chamado } from './index'

// K-563: incidente sem sistema (vazio ou só espaços) nunca vira linha por sistema no O17; é contado em `semSistema`,
// só contagem, ausente quando zero. Os números abaixo são fixados à mão; soma(porSistema) + semSistema = base.n.
const HOJE = '2026-10-09T18:00:00-03:00'
const F = { equipe: [], prioridade: [], periodo: { tipo: '12s' as const } }
const iso = (s: string) => t(s, CALENDARIO_PADRAO)

function chamado(i: number, sistema: string, extra: Partial<Chamado> = {}): Chamado {
  return {
    chamado_id: `K${i}`,
    organizacao: 'DSPD Sustentação',
    tipo_fila: 'DSPD - SSSC',
    equipe: 'SSSC TOTVS',
    natureza: 'incidente',
    categoria_sistema: sistema,
    excluido: false,
    status: 'Concluído',
    impacto: 'Alto',
    urgencia: 'Baixa',
    prioridade: 'P3',
    prioridade_ajustada_manualmente: false,
    justificativa_ajuste: null,
    aberto_em: iso('2026-09-14T09:00-03:00'),
    primeiro_atendimento_em: iso('2026-09-14T10:00-03:00'),
    restaurado_em: iso('2026-09-15T10:00-03:00'),
    data_finalizado: iso('2026-09-15T10:00-03:00'),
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
}

function contexto(chamados: Chamado[]) {
  const base: BaseAC = { chamados, etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } }
  return criarContextoAC(base, HOJE, CALENDARIO_PADRAO)
}

const soma = (r: { porSistema: { n: number }[] }) => r.porSistema.reduce((s, x) => s + x.n, 0)

describe('O17 com e sem incidentes sem sistema (K-563)', () => {
  it('com incidentes sem sistema: conta vazio e só espaços à parte e a soma fecha com a base', () => {
    const r = calcularO17(
      contexto([
        chamado(1, 'Protheus - Compras'),
        chamado(2, 'Protheus - Compras'),
        chamado(3, 'Fluig - Portal'),
        chamado(4, ''),
        chamado(5, '   '),
        chamado(6, ' '),
      ]),
      F,
    )
    expect(r.porSistema).toEqual([
      { sistema: 'Protheus - Compras', n: 2 },
      { sistema: 'Fluig - Portal', n: 1 },
    ])
    expect(r.semSistema).toBe(3)
    expect(r.base.n).toBe(6)
    expect(soma(r) + (r.semSistema ?? 0)).toBe(r.base.n)
    expect(SCHEMAS_RESULTADO.O17.safeParse(r).success).toBe(true)
  })

  it('sem incidentes sem sistema: semSistema ausente e a soma por sistema já fecha com a base', () => {
    const r = calcularO17(
      contexto([chamado(1, 'Protheus - Compras'), chamado(2, 'Fluig - Portal')]),
      F,
    )
    expect('semSistema' in r).toBe(false)
    expect(soma(r)).toBe(r.base.n)
    expect(SCHEMAS_RESULTADO.O17.safeParse(r).success).toBe(true)
  })

  it('só incidentes sem sistema: porSistema vazio, semSistema igual à base', () => {
    const r = calcularO17(contexto([chamado(1, ''), chamado(2, '  ')]), F)
    expect(r.porSistema).toEqual([])
    expect(r.semSistema).toBe(2)
    expect(r.base.n).toBe(2)
    expect(SCHEMAS_RESULTADO.O17.safeParse(r).success).toBe(true)
  })

  it('o chamado sem sistema segue na causa raiz e só incidente encerrado entra na conta', () => {
    const r = calcularO17(
      contexto([
        chamado(1, 'Fluig - Portal'),
        chamado(2, ''),
        chamado(3, '', { natureza: 'requisicao' }),
        chamado(4, '', { excluido: true }),
      ]),
      F,
      { causasRaiz: {}, reabertoDe: {} },
    )
    expect(r.semSistema).toBe(1)
    expect(r.porCausa?.reduce((s, x) => s + x.n, 0)).toBe(2)
    expect(soma(r) + (r.semSistema ?? 0)).toBe(r.base.n)
  })
})
