import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO, instanteDeIso as t } from '../core/calendario'
import {
  ALVOS_PADRAO,
  calcularO17,
  calcularS12,
  criarContextoAC,
  type BaseAC,
  type Chamado,
} from './index'
import { VERSAO_CRITERIO_SISTEMA_INATIVO_JUNTO, VERSOES_DA_BIBLIOTECA } from '../core/criterios'

// K-712 (pedido 118, P-S3-2 = 2a): sistema "(inativo)" e a versão ativa do mesmo nome somam numa linha só, pelo nome
// sem o "(inativo)", no S12 e no O17. Os números abaixo são fixados à mão. Só Acelerato; nada do BusinessMap entra.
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

const ATIVO = 'SSSC-I-PROTHEUS-FAT-FATURAMENTO'

describe('sistema (inativo) soma com o ativo do mesmo nome (K-712)', () => {
  const lista = [
    chamado(1, ATIVO),
    chamado(2, ATIVO),
    chamado(3, ATIVO + ' (inativo)'),
    chamado(4, ATIVO + ' (INATIVO) '),
    chamado(5, 'Fluig - Portal'),
    chamado(6, 'Fluig - Portal (inativo)'),
    chamado(7, 'Fluig - Portal (inativo)'),
    chamado(8, 'Só inativo (inativo)'),
    chamado(9, '(inativo)'),
  ]

  it('O17: uma linha por sistema, o rótulo sem o (inativo) e o destaque no maior real', () => {
    const r = calcularO17(contexto(lista), F)
    expect(r.porSistema).toEqual([
      { sistema: ATIVO, n: 4 },
      { sistema: 'Fluig - Portal', n: 3 },
      { sistema: 'Só inativo', n: 1 },
    ])
    expect(r.semSistema).toBe(1)
    expect(r.porSistema.reduce((s, x) => s + x.n, 0) + (r.semSistema ?? 0)).toBe(r.base.n)
    expect(SCHEMAS_RESULTADO.O17.safeParse(r).success).toBe(true)
  })

  it('S12: volume e reincidência por sistema também somam, e o sistema só com (inativo) fica sem o sufixo', () => {
    const r = calcularS12(contexto(lista), F)
    const mes = r.meses.find((m) => m.total > 0)!
    expect(mes.porSistema).toEqual([
      { sistema: ATIVO, n: 4 },
      { sistema: 'Fluig - Portal', n: 3 },
      { sistema: 'Só inativo', n: 1 },
    ])
    expect(mes.semSistema).toBe(1)
    expect(r.reincidencia.map((x) => [x.sistema, x.chamados])).toEqual([
      [ATIVO, 4],
      ['Fluig - Portal', 3],
      ['Só inativo', 1],
    ])
    expect(r.semSistemaJanela?.chamados).toBe(1)
    expect(SCHEMAS_RESULTADO.S12.safeParse(r).success).toBe(true)
  })

  it('a versão de critério é datada, afeta só S12 e O17 (Acelerato) e marca a série que a cruza', () => {
    const v = VERSAO_CRITERIO_SISTEMA_INATIVO_JUNTO
    expect(v.data).toBe('2026-11-26')
    expect([...v.afeta].sort()).toEqual(['O17', 'S12'])
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
    const base: BaseAC = {
      chamados: lista,
      etapas: [],
      config: { alvos: ALVOS_PADRAO, criterios: [] },
    }
    const ctx = criarContextoAC(base, '2026-12-10T18:00:00-03:00', CALENDARIO_PADRAO)
    const r = calcularS12(ctx, F)
    expect(r.criterios.janela.map((x) => x.id)).toContain(v.id)
    expect(calcularO17(ctx, F).criterios.janela.map((x) => x.id)).toContain(v.id)
  })
})
