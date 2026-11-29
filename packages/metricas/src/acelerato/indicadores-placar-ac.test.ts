import { describe, expect, it } from 'vitest'
import { blocoAceleratoSchema } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  ALVOS_PADRAO,
  calcularCapacidadeAC,
  criarContextoAC,
  type BaseAC,
  type Chamado,
  type EtapaChamado,
  type ExtensaoAC,
} from './index'
import { indicadoresPlacarAC } from './indicadores-placar-ac'

const HOJE = '2026-10-09T18:00:00-03:00'
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const F = { equipe: [], prioridade: [], periodo: { tipo: '12s' as const } }

function chamado(
  i: number,
  dia: string,
  prio: 'P1' | 'P2' | 'P3',
): { c: Chamado; e: EtapaChamado[] } {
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

/** `n` chamados de cada prioridade no mês de `dia`. */
const baseCom = (n: Partial<Record<'P1' | 'P2' | 'P3', number>>, dia: string): BaseAC => {
  const xs = (['P1', 'P2', 'P3'] as const).flatMap((p, k) =>
    Array.from({ length: n[p] ?? 0 }, (_, i) => chamado(k * 100 + i, dia, p)),
  )
  return {
    chamados: xs.map((x) => x.c),
    etapas: xs.flatMap((x) => x.e),
    config: { alvos: ALVOS_PADRAO, criterios: [] },
  }
}
const EXT: ExtensaoAC = { causasRaiz: {}, reabertoDe: {}, reincidenteAusente: {} }

const indicadores = (base: BaseAC, ext?: ExtensaoAC) =>
  indicadoresPlacarAC(calcularCapacidadeAC(criarContextoAC(base, HOJE, CALENDARIO_PADRAO), F, ext))
const por = (lista: ReturnType<typeof indicadores>, id: string) => {
  const i = lista.find((x) => x.id === id)
  if (i === undefined) throw new Error(`indicador ${id} ausente`)
  return i
}

describe('indicadores do Acelerato do Placar (L7b, O6)', () => {
  const lista = indicadores(baseCom({ P2: 25, P3: 25 }, '2026-10-05'), EXT)
  const schema = blocoAceleratoSchema.shape.indicadores.element

  it('traz os ids e a linha do Placar de cada um (O6)', () => {
    const linhas = Object.fromEntries(lista.map((i) => [i.id, i.linhaPlacar]))
    expect(linhas).toEqual({
      'incidentes-mes': 'saude-tecnologica',
      'incidentes-contexto': 'sustentacao',
      'mttr-p1': 'sustentacao',
      'mttr-p2': 'sustentacao',
      'mttr-p3': 'sustentacao',
      'mttr-p4': 'sustentacao',
      'mttr-p5': 'sustentacao',
      reincidencia: 'sustentacao',
    })
    expect(new Set(lista.map((i) => i.origem as string))).toEqual(new Set(['acelerato']))
  })

  it('todo indicador passa no schema do contrato', () => {
    for (const i of lista) expect(() => schema.parse(i)).not.toThrow()
  })

  it('incidentes do mês e o de contexto têm o mesmo número; o de contexto nunca julga', () => {
    const mes = por(lista, 'incidentes-mes')
    const ctx = por(lista, 'incidentes-contexto')
    expect(mes).toMatchObject({
      semDado: false,
      atual: 50,
      unidade: 'numero',
      situacao: 'sem-base',
    })
    expect(ctx).toMatchObject({ semDado: false, atual: 50, situacao: 'contexto' })
    expect(mes.base).toBeNull()
  })

  it('MTTR sai um por prioridade, em horas, com a mediana da restauração e sem agregado', () => {
    const ids = lista.map((i) => i.id).filter((id) => id.startsWith('mttr-'))
    expect(ids).toEqual(['mttr-p1', 'mttr-p2', 'mttr-p3', 'mttr-p4', 'mttr-p5'])
    expect(ids).not.toContain('mttr')
    const p2 = por(lista, 'mttr-p2')
    const cap = calcularCapacidadeAC(
      criarContextoAC(baseCom({ P2: 25, P3: 25 }, '2026-10-05'), HOJE, CALENDARIO_PADRAO),
      F,
      EXT,
    )
    const est = cap.mttr.prioridades.find((p) => p.prioridade === 'P2')?.restauracao.estatistica
    expect(est?.status).toBe('ok')
    expect(p2).toMatchObject({
      unidade: 'horas',
      semDado: false,
      atual: est?.valor?.p50,
      amostraPequena: false,
      aviso: null,
    })
  })

  it('MTTR é o P50, não o P85: chamados de durações diferentes separam os dois percentis', () => {
    const base = baseCom({ P2: 25 }, '2026-10-05')
    // 10 dos 25 chamados restauram só no dia seguinte: P50 fica no grupo rápido e P85 no lento
    const lentos = new Set(base.chamados.slice(0, 10).map((c) => c.chamado_id))
    const chamados = base.chamados.map((c) =>
      lentos.has(c.chamado_id) ? { ...c, restaurado_em: t('2026-10-06T17:00-03:00') } : c,
    )
    const cap = calcularCapacidadeAC(
      criarContextoAC({ ...base, chamados }, HOJE, CALENDARIO_PADRAO),
      F,
      EXT,
    )
    const est = cap.mttr.prioridades.find((p) => p.prioridade === 'P2')?.restauracao.estatistica
    expect(est?.status).toBe('ok')
    expect(est?.valor?.p50).toBeLessThan(est?.valor?.p85 ?? 0)
    const p2 = por(indicadoresPlacarAC(cap), 'mttr-p2')
    expect(p2.atual).toBe(est?.valor?.p50)
    expect(p2.atual).not.toBe(est?.valor?.p85)
  })

  it('prioridade sem chamado sai semDado, sem valor nem situação', () => {
    expect(por(lista, 'mttr-p1')).toMatchObject({
      semDado: true,
      atual: null,
      base: null,
      situacao: null,
      amostraPequena: false,
      aviso: null,
    })
  })

  it('fronteira 19/20 por prioridade: 19 chamados marca amostra pequena, 20 não', () => {
    const l = indicadores(baseCom({ P2: 19, P3: 20 }, '2026-10-05'), EXT)
    expect(por(l, 'mttr-p2')).toMatchObject({
      semDado: false,
      amostraPequena: true,
      aviso: 'Amostra pequena: 19 chamados (menos de 20)',
    })
    expect(por(l, 'mttr-p3')).toMatchObject({ amostraPequena: false, aviso: null })
    // 19 + 20 = 39 no mês: o contador do mês não é amostra pequena, o MTTR por prioridade é
    expect(por(l, 'incidentes-mes')).toMatchObject({ atual: 39, amostraPequena: false })
    for (const i of l) expect(() => schema.parse(i)).not.toThrow()
  })

  it('incidentes do mês com 1 a 19 chamados marcam amostra pequena', () => {
    const l = indicadores(baseCom({ P2: 5 }, '2026-10-05'), EXT)
    expect(por(l, 'incidentes-mes')).toMatchObject({
      atual: 5,
      amostraPequena: true,
      aviso: 'Amostra pequena: 5 chamados (menos de 20)',
    })
    expect(por(l, 'incidentes-contexto')).toMatchObject({
      amostraPequena: true,
      situacao: 'contexto',
    })
  })

  it('mês presente com 0 incidentes publica 0, sem aviso e sem semDado; sem mês, semDado', () => {
    const l = indicadores(baseCom({ P2: 5 }, '2026-09-14'), EXT)
    expect(por(l, 'incidentes-mes')).toMatchObject({
      semDado: false,
      atual: 0,
      amostraPequena: false,
      aviso: null,
      situacao: 'sem-base',
    })
    expect(por(l, 'incidentes-contexto')).toMatchObject({
      semDado: false,
      atual: 0,
      aviso: null,
      situacao: 'contexto',
    })
    const cap = calcularCapacidadeAC(
      criarContextoAC(baseCom({}, '2026-10-05'), HOJE, CALENDARIO_PADRAO),
      F,
      EXT,
    )
    const semMes = indicadoresPlacarAC({ ...cap, incidentesDoMes: null })
    expect(por(semMes, 'incidentes-mes')).toMatchObject({ semDado: true, atual: null })
  })

  it('o rótulo do MTTR leva o relógio da S1 (horas corridas ou úteis)', () => {
    const rotulos = lista.filter((i) => i.id.startsWith('mttr-')).map((i) => i.rotulo)
    expect(rotulos.every((r) => /\((horas úteis|horas corridas)\)$/.test(r))).toBe(true)
  })

  it('reincidência: pct da S8 com a amostra; sem a extensão, semDado e nunca 0%', () => {
    const base = baseCom({ P2: 25 }, '2026-10-05')
    const com = por(
      indicadores(base, { ...EXT, reabertoDe: { C101: 'C100', C102: 'C100' } }),
      'reincidencia',
    )
    expect(com).toMatchObject({ unidade: 'pct', semDado: false, atual: 8, amostraPequena: false })
    const sem = por(indicadores(base), 'reincidencia')
    expect(sem).toMatchObject({ semDado: true, atual: null })
  })

  it('só reformata: nenhum campo de pessoa na saída', () => {
    const chaves = new Set<string>()
    JSON.stringify(lista, (k, v: unknown) => {
      chaves.add(k)
      return v
    })
    for (const campo of ['nome', 'email', 'usuarioKey', 'titulo', 'descricao'])
      expect(chaves.has(campo)).toBe(false)
  })
})
