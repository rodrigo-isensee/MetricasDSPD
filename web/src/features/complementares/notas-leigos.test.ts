import { describe, expect, it } from 'vitest'
import { NOTAS_COMPLEMENTARES } from './notas'
import { NOTAS_TATICO } from '../tatico/notas'
import { NOTAS_ESTRATEGICO } from '../estrategico/notas'
import { NOTAS_SUSTENTACAO } from '../sustentacao/notas'
import { NOTAS_EI } from '../espera-invisivel/notas'
import { NOTAS_OPERACIONAL } from '../operacional/notas'
import type { TextoNota } from '@/components/ui'

const PAINEIS: Record<string, Record<string, TextoNota>> = {
  complementares: NOTAS_COMPLEMENTARES,
  tatico: NOTAS_TATICO,
  estrategico: NOTAS_ESTRATEGICO,
  sustentacao: NOTAS_SUSTENTACAO,
  espera: NOTAS_EI,
  operacional: NOTAS_OPERACIONAL,
}

const todas = Object.entries(PAINEIS).flatMap(([painel, notas]) =>
  Object.entries(notas).map(([id, nota]) => ({ chave: `${painel}/${id}`, nota })),
)

/** Percentil citado sem o nome do dia a dia colado: "P85" fora de "prazo seguro (P85)" e afins. */
const NOME_DO_DIA_A_DIA = /(tempo típico|prazo seguro|limite do normal) \(P(50|85|95)\b/
const SIGLA_SOLTA = /(?<!\()\bP(50|85|95)\b/g

describe('textos para leigos: Meta e Cuidados (decisão 13a)', () => {
  it('toda frase de Meta ou Cuidados que cita P50, P85 ou P95 traz o nome do dia a dia', () => {
    const soltos: string[] = []
    for (const { chave, nota } of todas) {
      for (const campo of ['meta', 'cuidados'] as const) {
        for (const frase of nota[campo].split(/(?<=[.;])\s+/)) {
          if (SIGLA_SOLTA.test(frase) && !NOME_DO_DIA_A_DIA.test(frase))
            soltos.push(`${chave}.${campo}`)
          SIGLA_SOLTA.lastIndex = 0
        }
      }
    }
    expect(soltos).toEqual([])
  })

  it('o valor das metas não mudou', () => {
    expect(NOTAS_TATICO.T2.meta).toBe('85% por prioridade.')
    expect(NOTAS_ESTRATEGICO.E1.meta).toBe('−25% do tempo típico (P50) ao ano.')
    expect(NOTAS_OPERACIONAL.O3.meta).toBe('Reduzir o prazo seguro (P85) em 20% no semestre.')
    expect(NOTAS_COMPLEMENTARES.S10.meta).toBe('Aceite em até 15 minutos.')
  })
})

describe('textos para leigos: Tático, Estratégico e Sustentação', () => {
  it('os cartões de percentil usam os nomes do dia a dia ao lado da sigla', () => {
    expect(NOTAS_TATICO.T7.comoSeCalcula).toContain('Tempo típico (P50): 50 de cada 100 frentes')
    expect(NOTAS_TATICO.T7.comoSeCalcula).toContain('Prazo seguro (P85): 85 de cada 100 levaram')
    expect(NOTAS_TATICO.T7.comoSeCalcula).toContain(
      'Limite do normal (P95): 95 de cada 100 levaram',
    )
    expect(NOTAS_SUSTENTACAO.S1?.comoSeCalcula).toContain('limite do normal (P95: 95 de cada 100')
    expect(NOTAS_COMPLEMENTARES.S10.comoSeCalcula).toContain('prazo seguro (P85: 85 de cada 100')
  })

  it('S1, S2, S3, S4, S9 e S10 avisam que P1 a P5 são prioridades, não percentis', () => {
    const aviso = 'P1 a P5 são prioridades de chamado, não percentis.'
    for (const nota of [
      NOTAS_SUSTENTACAO.S1,
      NOTAS_SUSTENTACAO.S2,
      NOTAS_SUSTENTACAO.S3,
      NOTAS_SUSTENTACAO.S4,
      NOTAS_COMPLEMENTARES.S9,
      NOTAS_COMPLEMENTARES.S10,
    ]) {
      expect(nota!.comoLer).toContain(aviso)
    }
  })

  it('nenhum exemplo com número inventado: o texto não traz "Exemplo" nem valor ilustrativo', () => {
    for (const { chave, nota } of todas) {
      if (!/^(tatico|estrategico|sustentacao)\//.test(chave)) continue
      for (const texto of Object.values(nota)) expect(texto, chave).not.toMatch(/\bExemplo\b/)
    }
  })

  it('nenhuma frase fala de pessoa na primeira pessoa nem conta "uma só pessoa"', () => {
    expect(NOTAS_COMPLEMENTARES.T14.oQueE).not.toMatch(/meu time/i)
    expect(NOTAS_COMPLEMENTARES.T14.comoLer).not.toMatch(/\batuo\b|meu time/i)
    expect(NOTAS_COMPLEMENTARES.E8.oQueE).not.toMatch(/pessoa/i)
    expect(NOTAS_COMPLEMENTARES.E8.comoSeCalcula).not.toMatch(/pessoa/i)
  })

  it('T2: o Como ler do SLE diz o que o cartão mostra, sem regra que ele não segue (118 K-697)', () => {
    const t2 = NOTAS_TATICO.T2
    expect(t2.comoLer).toContain('a Baixa pode ter um prazo menor que o da Crítica')
    expect(t2.comoSeCalcula).toContain('a data em que foi publicado')
    const tudo = JSON.stringify(t2)
    expect(t2.cuidados).toMatch(
      /60 dias de dados confiáveis e serão recalculados em janeiro de 2027/,
    )
    expect(t2.comoSeCalcula).toMatch(/60 dias de dados confiáveis \(a contagem começa/)
    expect(tudo).not.toMatch(/troca de critério marcada/)
  })
})
