import { describe, expect, it } from 'vitest'
import {
  ETAPAS_DETECCAO,
  FASE_DA_ETAPA,
  FASES_DETECCAO,
  TIPO_DA_ETAPA,
  resultadoO15,
  type EtapaDeteccao,
  type FiltrosFluxo,
} from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { VERSOES_DA_BIBLIOTECA, VERSAO_CRITERIO_O15_ETAPA_COLUNA } from '../core/criterios'
import { calcularO15 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, umaBase, type EspecCard } from './testing'

// Pedido 113, K-623b L1: o O15 conta a etapa com as mesmas funções das fases, sem mudar fases, contenção, escape nem série mensal.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (e: EspecCard[]) => criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO)
const bugs = (n: number, etapa: EtapaDeteccao | null, prefixo = 'G'): EspecCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${prefixo}${i}`,
    tipo: 'Bug interno' as const,
    fase: etapa ? FASE_DA_ETAPA[etapa] : ('Desenvolvimento' as const),
    etapa,
    criado: '2026-09-10T09:00-03:00',
    trilha: [['Aguardando priorização', '2026-09-10T09:00-03:00']] as [string, string][],
  }))

describe('K-623b: tabelas do contrato', () => {
  it('são 22 etapas, cada uma com fase e tipo, e toda fase tem etapa', () => {
    expect(ETAPAS_DETECCAO).toHaveLength(22)
    expect(new Set(ETAPAS_DETECCAO).size).toBe(22)
    for (const e of ETAPAS_DETECCAO) {
      expect(FASES_DETECCAO).toContain(FASE_DA_ETAPA[e])
      expect(['atividade', 'espera']).toContain(TIPO_DA_ETAPA[e])
    }
    for (const f of FASES_DETECCAO)
      expect(ETAPAS_DETECCAO.some((e) => FASE_DA_ETAPA[e] === f)).toBe(true)
  })
  it('a ordem do processo não volta de fase', () => {
    const idx = ETAPAS_DETECCAO.map((e) => FASES_DETECCAO.indexOf(FASE_DA_ETAPA[e]))
    expect(idx).toEqual([...idx].sort((a, b) => a - b))
  })
  it('espera tem nome de espera: "Aguardando", "pronto/pronta"', () => {
    for (const e of ETAPAS_DETECCAO.filter((x) => TIPO_DA_ETAPA[x] === 'espera'))
      expect(e).toMatch(/^Aguardando |pronta$|pronto$/)
  })
})

describe('K-623b: O15 por etapa', () => {
  it('sem etapa gravada em nenhum bug: sem o campo (resultado de antes)', () => {
    const r = calcularO15(ctxDe(bugs(25, null)), F)
    expect(r).not.toHaveProperty('etapas')
    expect(r).not.toHaveProperty('bugsComFaseSemEtapa')
  })
  it('22 linhas na ordem do enum, com a fase da etapa; 20 publica, 1 a 19 sai no irmão', () => {
    const cards = [...bugs(20, 'Revisão de código', 'A'), ...bugs(19, 'Aguardando revisão', 'B')]
    const r = calcularO15(ctxDe(cards), F)
    expect(r.etapas?.map((l) => l.etapa)).toEqual([...ETAPAS_DETECCAO])
    const rev = r.etapas?.find((l) => l.etapa === 'Revisão de código')
    expect(rev).toMatchObject({ fase: 'Revisão de código', contagem: 20 })
    expect(rev).not.toHaveProperty('contagemAmostraPequena')
    const fila = r.etapas?.find((l) => l.etapa === 'Aguardando revisão')
    expect(fila?.contagem).toBeNull()
    expect(fila?.contagemAmostraPequena).toEqual({ n: 19, valor: 19 })
    const vazia = r.etapas?.find((l) => l.etapa === 'Em produção')
    expect(vazia).toEqual({ etapa: 'Em produção', fase: 'Produção', contagem: null })
    expect(resultadoO15.safeParse(r).success).toBe(true)
  })
  it('soma das etapas (contadas e pequenas) = base.n menos bugsComFaseSemEtapa', () => {
    const cards = [
      ...bugs(21, 'Desenvolvimento', 'A'),
      ...bugs(7, 'Teste pronto', 'B'),
      ...bugs(4, null, 'C'),
    ]
    const r = calcularO15(ctxDe(cards), F)
    const soma = (r.etapas ?? []).reduce(
      (s, l) => s + (l.contagem ?? l.contagemAmostraPequena?.n ?? 0),
      0,
    )
    expect(r.bugsComFaseSemEtapa).toBe(4)
    expect(soma).toBe(r.base.n - 4)
    expect(soma).toBe(28)
  })
  it('regressão: com e sem etapa, fases, contenção, escape e série mensal são idênticos', () => {
    const com = calcularO15(ctxDe(bugs(30, 'Revisão pronta')), F)
    const sem = calcularO15(ctxDe(bugs(30, null)), F)
    // o molde sem etapa põe fase Desenvolvimento; compara com a mesma fase nos dois
    const semMesmaFase = calcularO15(
      ctxDe(bugs(30, null).map((c) => ({ ...c, fase: 'Revisão de código' as const }))),
      F,
    )
    expect(sem.fases).not.toEqual(com.fases)
    for (const k of ['fases', 'contencao', 'escape', 'serieMensal', 'bugsSemFase'] as const)
      expect(com[k]).toEqual(semMesmaFase[k])
  })
})

describe('K-623b: versão de critério (T2.6)', () => {
  it('é da biblioteca, marca só o O15 e não repete id', () => {
    expect(VERSAO_CRITERIO_O15_ETAPA_COLUNA.afeta).toEqual(['O15'])
    const ids = VERSOES_DA_BIBLIOTECA.map((v) => v.id)
    expect(ids).toContain('criterio-2026-11-27-o15-etapa-coluna')
    expect(new Set(ids).size).toBe(ids.length)
  })
})
