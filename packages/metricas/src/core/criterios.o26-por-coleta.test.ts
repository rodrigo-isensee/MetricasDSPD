import { describe, expect, it } from 'vitest'
import { O26_DATA_DADO_REAL, O26_VIRADA_ISO } from '@metricas-dspd/contratos'
import {
  MARCO_ZERO_CRITERIO,
  VERSAO_CRITERIO_O26_PASSAGENS_POR_COLETA,
  VERSOES_DA_BIBLIOTECA,
  marcacoesNoPeriodo,
} from './criterios'

// K-549 F2 (T2.6): versão de critério do O26 por coleta, com a data derivada da virada do contrato.
const v = VERSAO_CRITERIO_O26_PASSAGENS_POR_COLETA

describe('versão de critério: O26 por coleta (K-549 F2)', () => {
  it('a data sai da virada do contrato (01/02/2027), não é literal solta', () => {
    expect(O26_DATA_DADO_REAL).toBe('01/02/2027')
    expect(v.data).toBe('2027-02-01')
    expect(O26_VIRADA_ISO.slice(0, 10)).toBe('2027-02-01')
    expect(v.id).toBe('criterio-2027-02-01-o26-passagens-por-coleta')
    expect(v.data >= MARCO_ZERO_CRITERIO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('afeta só o O26 e a descrição fala da demanda, por coleta e do início do histórico', () => {
    expect(v.afeta).toEqual(['O26'])
    expect(v.descricao).toContain('por coleta')
    expect(v.descricao).toContain('início do histórico')
  })

  it('marca o gráfico do O26 que cruza a virada e nenhum outro', () => {
    const periodo = { inicio: '2027-01-15', fim: '2027-02-15' }
    expect(marcacoesNoPeriodo('O26', periodo, []).map((x) => x.id)).toContain(v.id)
    expect(marcacoesNoPeriodo('O4', periodo, []).map((x) => x.id)).not.toContain(v.id)
  })

  it('período que termina antes da virada não é marcado', () => {
    expect(
      marcacoesNoPeriodo('O26', { inicio: '2027-01-01', fim: '2027-01-31' }, []).map((x) => x.id),
    ).not.toContain(v.id)
  })
})
