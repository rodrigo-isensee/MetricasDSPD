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
import type { ExtensaoAC } from './extensao'

// K-460: chamado sem sistema (categoria nula, vazia ou só espaços) nunca vira linha por sistema no S12; é contado à parte,
// só com contagem. Os números abaixo são fixados à mão: o total, a base e a cobertura seguem iguais aos de antes.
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

describe('S12 com chamados sem sistema (K-460)', () => {
  const lista: Chamado[] = []
  let i = 0
  const mais = (n: number, sistema: string) => {
    for (let k = 0; k < n; k++) lista.push(chamado(i++, sistema))
  }
  mais(5, 'Protheus - Compras')
  mais(3, 'Fluig - Portal')
  mais(2, '') // vazio
  mais(1, '   ') // só espaços
  // reincidência: dois do Protheus, um sem sistema e um dos sem sistema ausente
  const ext: ExtensaoAC = {
    causasRaiz: {},
    reabertoDe: { K0: 'X1', K1: 'X2', K8: 'X3' },
    reincidenteAusente: { K9: true },
  }
  const r = calcularS12(contexto(lista), F, ext)
  const mesesComChamado = r.meses.filter((m) => m.total > 0)

  it('o total, a base e a cobertura seguem iguais: o chamado sem sistema continua contado', () => {
    expect(r.base.n).toBe(11)
    expect(r.meses.reduce((s, m) => s + m.total, 0)).toBe(11)
    expect(r.cobertura).toEqual({ n: 10, total: 11 })
  })

  it('nenhuma linha por sistema sai vazia; a contagem à parte fecha com o total do mês', () => {
    for (const m of r.meses) {
      expect(m.porSistema.every((x) => /\S/.test(x.sistema))).toBe(true)
      expect(m.porSistema.reduce((s, x) => s + x.n, 0) + (m.semSistema ?? 0)).toBe(m.total)
    }
    expect(mesesComChamado).toHaveLength(1)
    expect(mesesComChamado[0]?.porSistema).toEqual([
      { sistema: 'Protheus - Compras', n: 5 },
      { sistema: 'Fluig - Portal', n: 3 },
    ])
    expect(mesesComChamado[0]?.semSistema).toBe(3)
  })

  it('a reincidência por sistema não tem linha vazia; a janela sem sistema fecha com a cobertura', () => {
    expect(r.reincidencia.every((x) => /\S/.test(x.sistema))).toBe(true)
    expect(r.reincidencia.map((x) => x.sistema)).toEqual(['Protheus - Compras', 'Fluig - Portal'])
    expect(r.semSistemaJanela).toEqual({ chamados: 3, informados: 2, reincidentes: 1 })
    expect(
      r.reincidencia.reduce((s, x) => s + x.chamados, 0) + (r.semSistemaJanela?.chamados ?? 0),
    ).toBe(r.cobertura.total)
    expect(
      r.reincidencia.reduce((s, x) => s + x.informados, 0) + (r.semSistemaJanela?.informados ?? 0),
    ).toBe(r.cobertura.n)
  })

  it('o schema do contrato aceita o resultado e recusa sistema vazio ou só espaços (mutante: não filtrar o vazio)', () => {
    const schema = SCHEMAS_RESULTADO.S12
    expect(schema.safeParse(r).success).toBe(true)
    for (const vazio of ['', '   ']) {
      const nosMeses = {
        ...r,
        meses: r.meses.map((m) => ({
          ...m,
          porSistema: [...m.porSistema, { sistema: vazio, n: 1 }],
        })),
      }
      expect(schema.safeParse(nosMeses).success, `meses '${vazio}'`).toBe(false)
      const naReincidencia = {
        ...r,
        reincidencia: [
          ...r.reincidencia,
          {
            sistema: vazio,
            chamados: 1,
            informados: 1,
            reincidentes: 0,
            proporcao: r.reincidencia[0]?.proporcao,
          },
        ],
      }
      expect(schema.safeParse(naReincidencia).success, `reincidencia '${vazio}'`).toBe(false)
    }
  })

  it('sem chamado sem sistema, os campos à parte nem aparecem', () => {
    const limpo = calcularS12(contexto(lista.slice(0, 8)), F, ext)
    expect(limpo.semSistemaJanela).toBeUndefined()
    expect(limpo.meses.every((m) => m.semSistema === undefined)).toBe(true)
  })

  it('sem extensão (base real sem o campo): o sem sistema também sai das listas, e a proporção não é publicada', () => {
    const sem = calcularS12(contexto(lista), F)
    expect(sem.meses.flatMap((m) => m.porSistema).every((x) => /\S/.test(x.sistema))).toBe(true)
    expect(sem.semSistemaJanela).toEqual({ chamados: 3, informados: 0, reincidentes: 0 })
    expect(SCHEMAS_RESULTADO.S12.safeParse(sem).success).toBe(true)
  })
})

describe('O17 e sistema vazio (K-460)', () => {
  it('o schema recusa sistema vazio e só espaços em porSistema; a natureza vem do prefixo da categoria, sem campo à parte', () => {
    const r = calcularO17(contexto([chamado(1, 'Protheus - Compras')]), F)
    const schema = SCHEMAS_RESULTADO.O17
    expect(schema.safeParse(r).success).toBe(true)
    for (const vazio of ['', '   ']) {
      expect(
        schema.safeParse({ ...r, porSistema: [...r.porSistema, { sistema: vazio, n: 1 }] }).success,
        `'${vazio}'`,
      ).toBe(false)
    }
  })

  it('o cálculo não emite sistema vazio nem só espaços: o incidente sai da lista, segue na base, é contado em semSistema e o resultado passa no schema', () => {
    const r = calcularO17(
      contexto([
        chamado(1, 'Protheus - Compras'),
        chamado(2, 'Protheus - Compras'),
        chamado(3, 'Fluig - Portal'),
        chamado(4, ''),
        chamado(5, '   '),
      ]),
      F,
    )
    expect(r.porSistema).toEqual([
      { sistema: 'Protheus - Compras', n: 2 },
      { sistema: 'Fluig - Portal', n: 1 },
    ])
    expect(r.base.n).toBe(5)
    expect(r.semSistema).toBe(2) // K-563: os dois sem sistema são contados à parte
    expect(SCHEMAS_RESULTADO.O17.safeParse(r).success).toBe(true)
  })
})
