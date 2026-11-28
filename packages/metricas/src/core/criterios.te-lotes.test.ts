import { origemDaMetrica } from '@metricas-dspd/contratos'
import { describe, expect, it } from 'vitest'
import {
  VERSAO_CRITERIO_E1_E9_SEGMENTO_UNICO,
  VERSAO_CRITERIO_E4_NATUREZA_PELAS_FATIAS_T3,
  VERSAO_CRITERIO_E5_DADO_REAL,
  VERSAO_CRITERIO_FRENTE_SEM_EQUIPE,
  VERSAO_CRITERIO_E6_COMPROMISSO_COLUNA_COMPROMETIDO,
  VERSAO_CRITERIO_E6_PRAZO_QUE_SOME_E_VOLTA,
  VERSAO_CRITERIO_E6_REPLANEJAMENTO_ULTIMA_DATA,
  VERSAO_CRITERIO_O21_ENTREGA_PARA_ENTREGA,
  VERSAO_CRITERIO_S11_CONVERSAO_SO_NO_ESCOPO,
  VERSAO_CRITERIO_T12_DADO_REAL,
  VERSAO_CRITERIO_E5_PORTFOLIO,
  VERSAO_CRITERIO_T12_RETORNO_ANTES_DO_COMPROMISSO,
  VERSAO_CRITERIO_T13_VINCULO_ANTERIOR_CONTA,
  VERSAO_CRITERIO_T7_DADO_REAL,
  VERSAO_CRITERIO_O1_LIMITE_DE_TODOS_OS_TIMES,
  VERSAO_CRITERIO_T7_SEM_PROJETO_NAO_CONTA,
  VERSAO_CRITERIO_PROJETO_TIPO_PROJETO_QUADRO_GERENTE,
  VERSAO_CRITERIO_S12_REINCIDENCIA,
  marcacoesNoPeriodo,
  VERSOES_DA_BIBLIOTECA,
} from './criterios'

const MARCO_ZERO = '2026-11-19'

describe('versões de critério dos lotes L1 e L2 (pedido 110)', () => {
  it('L1: T7 e EI_FL2 entram no mapa real e na biblioteca, depois do marco zero', () => {
    expect([...VERSAO_CRITERIO_T7_DADO_REAL.afeta]).toEqual(['T7', 'EI_FL2'])
    expect(VERSAO_CRITERIO_T7_DADO_REAL.id).toBe('criterio-2026-11-20-t7-dado-real')
    expect(VERSAO_CRITERIO_T7_DADO_REAL.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(VERSAO_CRITERIO_T7_DADO_REAL)
    for (const id of ['T7', 'EI_FL2'] as const) expect(origemDaMetrica(id)).toBe('real')
  })

  it('L2: E5 entra no mapa real e na biblioteca, afetando só ela', () => {
    expect([...VERSAO_CRITERIO_E5_DADO_REAL.afeta]).toEqual(['E5'])
    expect(VERSAO_CRITERIO_E5_DADO_REAL.id).toBe('criterio-2026-11-20-e5-dado-real')
    expect(VERSAO_CRITERIO_E5_DADO_REAL.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(VERSAO_CRITERIO_E5_DADO_REAL)
    expect(origemDaMetrica('E5')).toBe('real')
  })

  it('L3: E1, E9 e EI_FL3 entram no mapa real e na biblioteca, com segmento único', () => {
    expect([...VERSAO_CRITERIO_E1_E9_SEGMENTO_UNICO.afeta]).toEqual(['E1', 'E9', 'EI_FL3'])
    expect(VERSAO_CRITERIO_E1_E9_SEGMENTO_UNICO.id).toBe('criterio-2026-11-20-e1-e9-segmento-unico')
    expect(VERSAO_CRITERIO_E1_E9_SEGMENTO_UNICO.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(VERSAO_CRITERIO_E1_E9_SEGMENTO_UNICO)
    for (const id of ['E1', 'E9', 'EI_FL3'] as const) expect(origemDaMetrica(id)).toBe('real')
  })

  it('L4: T12 registra a mudança de critério de 2026-11-21, afetando só ela (entrou no mapa real em E18.138)', () => {
    const v = VERSAO_CRITERIO_T12_RETORNO_ANTES_DO_COMPROMISSO
    expect([...v.afeta]).toEqual(['T12'])
    expect(v.id).toBe('criterio-2026-11-21-t12-retorno-antes-do-compromisso')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
    expect(origemDaMetrica('T12')).toBe('real')
  })

  it('L5: E4 registra a natureza pelas fatias do T3 (2026-11-21), afetando só ela, e entra no mapa real (K-494, E4.64)', () => {
    const v = VERSAO_CRITERIO_E4_NATUREZA_PELAS_FATIAS_T3
    expect([...v.afeta]).toEqual(['E4'])
    expect(v.id).toBe('criterio-2026-11-21-e4-natureza-pelas-fatias-t3')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
    expect(origemDaMetrica('E4')).toBe('real') // K-494 (E4.64): no mapa real
  })

  it('L6: E6 registra a mudança de critério de 2026-11-21, afetando só ela', () => {
    const v = VERSAO_CRITERIO_E6_COMPROMISSO_COLUNA_COMPROMETIDO
    expect([...v.afeta]).toEqual(['E6'])
    expect(v.id).toBe('criterio-2026-11-21-e6-compromisso-coluna-comprometido')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('K-758 (Q-18, pedido 118, E6.70): E6 registra a versão de 2026-11-26, afetando só ela', () => {
    const v = VERSAO_CRITERIO_E6_PRAZO_QUE_SOME_E_VOLTA
    expect([...v.afeta]).toEqual(['E6'])
    expect(v.id).toBe('criterio-2026-11-26-e6-prazo-que-some-e-volta')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
    expect(origemDaMetrica('E6')).toBe('real') // K-471 (E6.70): no mapa real
  })

  it('K-758 (decisão de 2026-11-27): E6 registra a versão da última data conhecida, afetando só ela', () => {
    const v = VERSAO_CRITERIO_E6_REPLANEJAMENTO_ULTIMA_DATA
    expect([...v.afeta]).toEqual(['E6'])
    expect(v.id).toBe('criterio-2026-11-27-e6-replanejamento-ultima-data-conhecida')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('O21 (34a): registra a mudança de critério de 2026-11-24, afetando só o O21', () => {
    const v = VERSAO_CRITERIO_O21_ENTREGA_PARA_ENTREGA
    expect([...v.afeta]).toEqual(['O21'])
    expect(v.data).toBe('2026-11-24')
    expect(v.id).toBe('criterio-2026-11-24-o21-entrega-para-entrega')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('K-713 (P-BD-2 = 1a): registra a mudança de critério de 2026-11-26, afetando só o S11', () => {
    const v = VERSAO_CRITERIO_S11_CONVERSAO_SO_NO_ESCOPO
    expect([...v.afeta]).toEqual(['S11'])
    expect(v.data).toBe('2026-11-26')
    expect(v.id).toBe('criterio-2026-11-26-s11-conversao-so-no-escopo')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('L7: T13 registra a mudança de critério de 2026-11-21 (Q-12), afetando só ela', () => {
    const v = VERSAO_CRITERIO_T13_VINCULO_ANTERIOR_CONTA
    expect([...v.afeta]).toEqual(['T13'])
    expect(v.id).toBe('criterio-2026-11-21-t13-vinculo-anterior-conta')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('E18.138: T12 entra no mapa real e na biblioteca, depois do marco zero, afetando só ele', () => {
    expect([...VERSAO_CRITERIO_T12_DADO_REAL.afeta]).toEqual(['T12'])
    expect(VERSAO_CRITERIO_T12_DADO_REAL.id).toBe('criterio-2026-11-25-t12-dado-real')
    expect(VERSAO_CRITERIO_T12_DADO_REAL.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(VERSAO_CRITERIO_T12_DADO_REAL)
    expect(origemDaMetrica('T12')).toBe('real')
  })

  it('K-741: E5 do portfólio registra a mudança de 2026-11-27 (P-118-D), afetando só ele', () => {
    const v = VERSAO_CRITERIO_E5_PORTFOLIO
    expect([...v.afeta]).toEqual(['E5'])
    expect(v.id).toBe('criterio-2026-11-27-e5-portfolio')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('K-671: T7, T9 e EI_FL2 sem equipe e setor registra a mudança de 2026-11-27 (P-K671-1), afetando só eles', () => {
    const v = VERSAO_CRITERIO_FRENTE_SEM_EQUIPE
    expect([...v.afeta]).toEqual(['T7', 'T9', 'EI_FL2'])
    expect(v.id).toBe('criterio-2026-11-27-frente-sem-equipe')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('ids de versão são únicos na biblioteca', () => {
    const ids = VERSOES_DA_BIBLIOTECA.map((v) => v.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('T7: registra que Sem projeto deixou de contar como projeto (2026-11-26), afetando só o T7', () => {
    const v = VERSAO_CRITERIO_T7_SEM_PROJETO_NAO_CONTA
    expect([...v.afeta]).toEqual(['T7'])
    expect(v.id).toBe('criterio-2026-11-26-t7-sem-projeto-nao-conta')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('O1: registra a mudança do limite de todos os times (2026-11-24), afetando só o O1', () => {
    const v = VERSAO_CRITERIO_O1_LIMITE_DE_TODOS_OS_TIMES
    expect([...v.afeta]).toEqual(['O1'])
    expect(v.id).toBe('criterio-2026-11-24-o1-limite-de-todos-os-times')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('S12 (K-711): registra a reincidência de 2026-11-26, afetando só o S12, e marca o gráfico no período que a cruza', () => {
    const v = VERSAO_CRITERIO_S12_REINCIDENCIA
    expect([...v.afeta]).toEqual(['S12'])
    expect(v.id).toBe('criterio-2026-11-26-s12-reincidencia')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
    const periodo = { inicio: '2026-11-20T00:00:00.000Z', fim: '2026-12-03T00:00:00.000Z' }
    expect(marcacoesNoPeriodo('S12', periodo, []).map((m) => m.id)).toContain(v.id)
    expect(marcacoesNoPeriodo('S8', periodo, []).map((m) => m.id)).not.toContain(v.id)
  })

  it('K-731: projeto = tipo Projeto no quadro do Gerente, datada na implantação (2026-11-27), afetando as métricas que agrupam por projeto e marcando só elas', () => {
    const v = VERSAO_CRITERIO_PROJETO_TIPO_PROJETO_QUADRO_GERENTE
    expect(v.id).toBe('criterio-2026-11-27-projeto-tipo-projeto-quadro-gerente')
    expect(v.data).toBe('2026-11-27')
    expect(v.data > MARCO_ZERO).toBe(true)
    expect([...v.afeta]).toEqual([
      'E1',
      'E2',
      'E3',
      'E4',
      'E5',
      'E6',
      'E7',
      'E9',
      'EI_FL3',
      'T7',
      'T9',
      'T14',
      'VISAO_GERAL',
    ])
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
    const periodo = { inicio: '2026-11-20T00:00:00.000Z', fim: '2026-12-03T00:00:00.000Z' }
    for (const m of ['E1', 'E9', 'T7', 'T9', 'T14', 'EI_FL3'] as const)
      expect(marcacoesNoPeriodo(m, periodo, []).map((x) => x.id)).toContain(v.id)
    expect(marcacoesNoPeriodo('T3', periodo, []).map((x) => x.id)).not.toContain(v.id)
    expect(marcacoesNoPeriodo('O1', periodo, []).map((x) => x.id)).not.toContain(v.id)
  })
})
