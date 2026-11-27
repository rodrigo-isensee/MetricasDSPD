import { describe, expect, it } from 'vitest'
import { NOTAS_COMPLEMENTARES } from './notas'
import { NOTAS_TATICO } from '../tatico/notas'
import { NOTAS_ESTRATEGICO } from '../estrategico/notas'
import { NOTAS_SUSTENTACAO } from '../sustentacao/notas'
import { NOTAS_EI } from '../espera-invisivel/notas'
import { NOTAS_OPERACIONAL } from '../operacional/notas'

// K-602: recomendados do QA (A1 a A3), do review (A5 a A9) e da UX (R3 a R10) dos textos dos outros painéis.
const SIGLA_SOLTA = /(?<!\()\bP(50|85|95)\b/

describe('K-602: siglas soltas fora de Meta e Cuidados (QA A1 a A3)', () => {
  it('O6, O8 e O10 não citam P50, P85 ou P95 sem o nome do dia a dia em nenhuma seção', () => {
    const notas = [NOTAS_COMPLEMENTARES.O6, NOTAS_COMPLEMENTARES.O8, NOTAS_OPERACIONAL.O10]
    for (const nota of notas) {
      for (const campo of ['oQueE', 'comoSeCalcula', 'comoLer'] as const) {
        expect(nota[campo], campo).not.toMatch(SIGLA_SOLTA)
      }
    }
    expect(NOTAS_OPERACIONAL.O10.comoLer).toContain('idade do prazo seguro (P85')
  })
})

describe('K-602: itens do review (A5 a A9)', () => {
  it('A5: o T14 liga o time do filtro ao rótulo "Meu time" do gráfico', () => {
    expect(NOTAS_COMPLEMENTARES.T14.comoSeCalcula).toContain(
      'no gráfico, ele aparece como "Meu time"',
    )
  })

  it('A6: as semanas para zerar só existem com a fila diminuindo', () => {
    const t4 = NOTAS_TATICO.T4.comoSeCalcula
    expect(t4).toContain('só existe quando a fila está diminuindo')
    expect(t4).not.toContain('não está crescendo')
  })

  it('A7: o T6 e o E5 dizem que sorteiam semanas reais, com repetição', () => {
    for (const nota of [NOTAS_COMPLEMENTARES.T6, NOTAS_COMPLEMENTARES.E5]) {
      expect(nota.comoSeCalcula).toContain('sorteando, com repetição, as semanas reais')
      expect(nota.comoSeCalcula).not.toContain('parecidas')
    }
  })

  it('A8: S2 e S3 dizem só que P1 a P5 não são percentis, sem falar de percentil que não mostram', () => {
    for (const nota of [NOTAS_SUSTENTACAO.S2, NOTAS_SUSTENTACAO.S3]) {
      expect(nota!.comoLer.startsWith('P1 a P5 são prioridades de chamado, não percentis. ')).toBe(
        true,
      )
      expect(nota!.comoLer).not.toContain('Os percentis aparecem escritos')
    }
  })

  it('A9: o S4 conta o fornecedor como quarto nível de resolução', () => {
    expect(NOTAS_SUSTENTACAO.S4!.oQueE).toContain('ou o especialista (N3), ou pelo fornecedor')
  })
})

describe('K-602: recomendados da UX (R3, R6, R7, R8, R10)', () => {
  const PROC = 'PROC (o procedimento de gestão de incidentes de sistemas)'

  it('R3: S5, S6 e S11 definem o PROC do mesmo jeito', () => {
    expect(NOTAS_SUSTENTACAO.S5!.comoSeCalcula).toContain(PROC)
    expect(NOTAS_SUSTENTACAO.S6!.comoSeCalcula).toContain(PROC)
    expect(NOTAS_COMPLEMENTARES.S11.comoSeCalcula).toContain(PROC)
    expect(NOTAS_SUSTENTACAO.S5!.comoSeCalcula).not.toContain('processo de incidente')
    expect(NOTAS_COMPLEMENTARES.S11.comoSeCalcula).not.toContain('processo de atendimento')
  })

  it('R6: a meta não traz jargão interno (texto, sem status, decisão do dono, TAP solto)', () => {
    for (const nota of [NOTAS_SUSTENTACAO.S3, NOTAS_SUSTENTACAO.S5, NOTAS_SUSTENTACAO.S6]) {
      expect(nota!.meta).not.toMatch(/\(texto|meta em texto|sem status/)
    }
    expect(NOTAS_SUSTENTACAO.S3!.meta).toBe('Proporção de P1 e P2 estável, sem semáforo.')
    expect(NOTAS_TATICO.T7.meta).not.toContain('decisão do dono')
    expect(NOTAS_ESTRATEGICO.E1.cuidados).toContain('termo de abertura do projeto (TAP)')
  })

  it('R7: o S2 diz qual é o cartão anterior pelo nome, não pela posição', () => {
    const calc = NOTAS_SUSTENTACAO.S2!.comoSeCalcula
    expect(calc).not.toContain('do cartão anterior')
    expect(calc).toContain('os mesmos do cartão de primeiro atendimento e restauração (S1)')
  })

  it('R8: o Como ler do T2 repete a meta de 85%', () => {
    expect(NOTAS_TATICO.T2.comoLer).toContain('bem abaixo da meta (85%)')
  })

  it('R10: o tempo típico é escrito como "50 de cada 100", não como "metade levou menos"', () => {
    for (const nota of [NOTAS_EI.FL1, NOTAS_EI.FL3, NOTAS_EI.SUST, NOTAS_TATICO.T1]) {
      for (const texto of Object.values(nota)) expect(texto).not.toMatch(/metade d\w+ \w+ levou/)
    }
  })
})
