import { describe, expect, it } from 'vitest'
import { acelerato } from '@metricas-dspd/metricas'
import { NOTAS_SUSTENTACAO } from './notas'

const { ALVOS_PADRAO } = acelerato

/** Prazos corridos e úteis tirados de ALVOS_PADRAO, no formato "P1 primeiro atendimento". */
function prazosPorUnidade(unidade: 'corrido' | 'util'): string[] {
  return ALVOS_PADRAO.flatMap((a) => [
    ...(a.unidade_primeiro_atendimento === unidade ? [`${a.prioridade} primeiro atendimento`] : []),
    ...(a.unidade_restauracao === unidade ? [`${a.prioridade} restauração`] : []),
  ])
}

describe('S1: o texto dos prazos acompanha as unidades de ALVOS_PADRAO', () => {
  const texto = NOTAS_SUSTENTACAO.S1!.comoSeCalcula

  it('os prazos corridos são exatamente os que o texto cita', () => {
    expect(prazosPorUnidade('corrido')).toEqual([
      'P1 primeiro atendimento',
      'P1 restauração',
      'P2 primeiro atendimento',
    ])
    expect(texto).toContain(
      'P1 (primeiro atendimento e restauração) e o primeiro atendimento de P2 contam em horas corridas',
    )
  })

  it('todos os demais prazos são úteis, como o texto diz', () => {
    expect(prazosPorUnidade('util')).toHaveLength(ALVOS_PADRAO.length * 2 - 3)
    expect(texto).toContain('Os demais prazos contam em horas úteis')
  })
})

describe('S1: pendências e parágrafos do "Como se calcula" (115 K-660)', () => {
  const texto = NOTAS_SUSTENTACAO.S1!.comoSeCalcula

  it('não diz "qualquer pendência": só as pendências decididas saem do relógio e as outras esperas contam', () => {
    expect(texto).not.toContain('qualquer pendência')
    expect(texto).toContain('o tempo em que o chamado ficou nas pendências')
    expect(texto).toContain(
      'Outras esperas, como aguardar a equipe interna, uma aprovação, uma data acordada, uma RDM ou um teste, continuam contando.',
    )
  })

  it('está quebrado em três parágrafos: tempos e pendências, escala e relógio, percentis e janela', () => {
    const pars = texto.split('\n\n')
    expect(pars).toHaveLength(3)
    expect(pars[0]).toContain('primeiro comentário')
    expect(pars[1]).toContain('escala P1 a P5')
    expect(pars[1]).toContain('1 dia útil = 8 h 48 min')
    expect(pars[2]).toContain('tempo típico (P50')
    expect(pars[2]).toContain('últimas 12 semanas')
  })
})
