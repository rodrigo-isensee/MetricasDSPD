import { describe, expect, expectTypeOf, it } from 'vitest'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  ALVOS_PADRAO,
  calcularCapacidadeAC,
  calcularS1,
  calcularS8,
  criarContextoAC,
  type BaseAC,
  type Chamado,
  type ConfigAC,
  type EtapaChamado,
  type ExtensaoAC,
} from './index'

const HOJE = '2026-10-09T18:00:00-03:00'
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const F = { equipe: [], prioridade: [], periodo: { tipo: '12s' as const } }

function chamado(
  i: number,
  dia: string,
  prio: 'P2' | 'P3',
): {
  c: Chamado
  e: EtapaChamado[]
} {
  const id = `C${i}`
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
    prioridade: prio,
    prioridade_ajustada_manualmente: false,
    justificativa_ajuste: null,
    aberto_em: t(`${dia}T09:00-03:00`),
    primeiro_atendimento_em: t(`${dia}T09:30-03:00`),
    restaurado_em: t(`${dia}T17:00-03:00`),
    data_finalizado: t(`${dia}T17:00-03:00`),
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
      e('Novo', `${dia}T09:00-03:00`, `${dia}T09:30-03:00`),
      e('Em atendimento N1', `${dia}T09:30-03:00`, `${dia}T17:00-03:00`),
      e('Encerrado', `${dia}T17:00-03:00`, null),
    ],
  }
}

const base = (): BaseAC => {
  const xs = Array.from({ length: 30 }, (_, i) =>
    chamado(i, i < 20 ? '2026-09-14' : '2026-10-05', i % 2 ? 'P2' : 'P3'),
  )
  return {
    chamados: xs.map((x) => x.c),
    etapas: xs.flatMap((x) => x.e),
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
}
const EXT: ExtensaoAC = {
  causasRaiz: {},
  reabertoDe: { C1: 'C0', C21: 'C20' },
  reincidenteAusente: { C2: true },
}

describe('bloco Acelerato da aba Capacidade (L7, K-903)', () => {
  const ctx = criarContextoAC(base(), HOJE, CALENDARIO_PADRAO)

  it('MTTR e reincidência são iguais aos da S1 e da S8 para o mesmo filtro', () => {
    const r = calcularCapacidadeAC(ctx, F, EXT)
    const s1 = calcularS1(ctx, F)
    const s8 = calcularS8(ctx, F, EXT)
    expect(r.mttr.prioridades).toEqual(
      s1.prioridades.map((p) => ({ prioridade: p.prioridade, restauracao: p.restauracao })),
    )
    expect(r.mttr.base).toEqual(s1.base)
    expect(r.reincidencia.cobertura).toEqual(s8.cobertura)
    expect(r.reincidencia.total).toEqual(s8.total)
    expect(r.reincidencia.semResposta).toBe(s8.semResposta)
  })

  it('S8 (K-940): meses[].abertos conta os incidentes abertos no mes e encerrados (obsoleto) tem o mesmo valor', () => {
    const meses = calcularS8(ctx, F, EXT).meses
    const doMes = (m: string) => meses.find((x) => x.mes === m)
    expect(doMes('2026-09')?.abertos).toBe(20)
    expect(doMes('2026-10')?.abertos).toBe(10)
    expect(meses.reduce((t, m) => t + m.abertos, 0)).toBe(30)
    for (const m of meses) expect(m.encerrados).toBe(m.abertos)
  })

  it('MTTR fica por prioridade, sem agregado', () => {
    const r = calcularCapacidadeAC(ctx, F, EXT)
    expect(r.mttr.prioridades.length).toBeGreaterThan(1)
    expect(Object.keys(r.mttr)).not.toContain('agregado')
  })

  it('incidentes do mês = abertos no último mês do período (linha da S8)', () => {
    const r = calcularCapacidadeAC(ctx, F, EXT)
    const ultimo = calcularS8(ctx, F, EXT).meses.at(-1)
    expect(r.incidentesDoMes).toEqual({
      mes: ultimo?.mes,
      emAndamento: ultimo?.emAndamento,
      n: 10,
    })
  })

  it('cobertura "n de N": o ausente não vira "não reincidente"', () => {
    const r = calcularCapacidadeAC(ctx, F, EXT)
    expect(r.reincidencia.cobertura).toEqual({ n: 29, total: 30 })
    expect(r.reincidencia.semResposta).toBe(1)
  })

  it('sem extensão: campo indisponível, nunca 0%', () => {
    const r = calcularCapacidadeAC(ctx, F)
    expect(r.reincidencia.campoDisponivel).toBe(false)
    expect(r.reincidencia.total.status).not.toBe('ok')
  })

  // O import do BusinessMap é barrado pelo no-restricted-imports do eslint.config.js (pasta acelerato).
  it('sem campo de pessoa: nem no tipo da base nem no resultado', () => {
    type Pessoa = 'nome' | 'email' | 'usuarioKey' | 'titulo' | 'descricao'
    expectTypeOf<
      Extract<keyof Chamado | keyof EtapaChamado | keyof ConfigAC | keyof ExtensaoAC, Pessoa>
    >().toEqualTypeOf<never>()
    const chaves = new Set<string>()
    JSON.stringify(calcularCapacidadeAC(ctx, F, EXT), (k, v: unknown) => {
      chaves.add(k)
      return v
    })
    for (const campo of ['nome', 'email', 'usuarioKey', 'titulo', 'descricao']) {
      expect(chaves.has(campo)).toBe(false)
    }
  })

  const baseCom = (nP2: number, nP3: number, dia = '2026-09-14'): BaseAC => {
    const xs = [
      ...Array.from({ length: nP2 }, (_, i) => chamado(i, dia, 'P2')),
      ...Array.from({ length: nP3 }, (_, i) => chamado(100 + i, dia, 'P3')),
    ]
    return {
      chamados: xs.map((x) => x.c),
      etapas: xs.flatMap((x) => x.e),
      config: { alvos: ALVOS_PADRAO, criterios: [] },
    }
  }
  const mttrDe = (r: ReturnType<typeof calcularCapacidadeAC>, p: 'P2' | 'P3') =>
    r.mttr.prioridades.find((x) => x.prioridade === p)?.restauracao

  it('fronteira 19/20: 19 itens nao publica estatistica (insuficiente), 20 publica', () => {
    const c19 = criarContextoAC(baseCom(19, 20), HOJE, CALENDARIO_PADRAO)
    const r = calcularCapacidadeAC(c19, F, EXT)
    expect(mttrDe(r, 'P2')?.estatistica.status).toBe('insuficiente')
    expect(mttrDe(r, 'P2')?.n).toBe(19)
    expect(mttrDe(r, 'P3')?.estatistica.status).toBe('ok')
    expect(mttrDe(r, 'P3')?.n).toBe(20)
    expect(mttrDe(r, 'P2')?.razaoP85).toBeNull()
    expect(mttrDe(r, 'P2')?.statusMeta).not.toBe('dentro')
    const c20 = criarContextoAC(baseCom(20, 20), HOJE, CALENDARIO_PADRAO)
    expect(mttrDe(calcularCapacidadeAC(c20, F, EXT), 'P2')?.estatistica.status).toBe('ok')
  })

  it('a fronteira vale por prioridade: nunca junta P2 e P3 para chegar a 20', () => {
    const c = criarContextoAC(baseCom(10, 10), HOJE, CALENDARIO_PADRAO)
    const r = calcularCapacidadeAC(c, F, EXT)
    expect(mttrDe(r, 'P2')?.estatistica.status).toBe('insuficiente')
    expect(mttrDe(r, 'P3')?.estatistica.status).toBe('insuficiente')
    expect(r.mttr.base.n).toBe(20)
  })

  it('mes sem incidentes: n = 0 no mes corrente, sem erro e sem estatistica', () => {
    const c = criarContextoAC(baseCom(5, 5, '2026-09-14'), HOJE, CALENDARIO_PADRAO)
    const r = calcularCapacidadeAC(c, F, EXT)
    expect(r.incidentesDoMes).toEqual({ mes: expect.any(String), emAndamento: true, n: 0 })
    expect(mttrDe(r, 'P2')?.estatistica.status).toBe('insuficiente')
  })

  it('base vazia: incidentes do mes 0, MTTR e reincidencia sem numero publicado', () => {
    const c = criarContextoAC(baseCom(0, 0), HOJE, CALENDARIO_PADRAO)
    const r = calcularCapacidadeAC(c, F, EXT)
    expect(r.incidentesDoMes).toEqual({ mes: expect.any(String), emAndamento: true, n: 0 })
    expect(r.reincidencia.cobertura).toEqual({ n: 0, total: 0 })
    expect(r.reincidencia.total.status).not.toBe('ok')
    for (const p of r.mttr.prioridades) expect(p.restauracao.estatistica.status).not.toBe('ok')
  })
})
