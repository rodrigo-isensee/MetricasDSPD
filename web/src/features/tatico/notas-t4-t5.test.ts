import { describe, expect, it } from 'vitest'
import { NOTAS_TATICO } from './notas'

describe('E1.158: textos do T4 e do T5', () => {
  it('T4: o Como ler explica por que a base não fecha com T1 e T2 (A4)', () => {
    const t = NOTAS_TATICO.T4.comoLer
    expect(t).toContain('por três motivos')
    expect(t).toContain('O período é outro')
    expect(t).toContain('A tabela conta também os pedidos que chegaram')
    expect(t).toContain('o T1 deixa de fora as entregas sem data de compromisso')
    expect(t).not.toContain('tanto os pedidos que chegaram quanto os que foram entregues')
  })
  it('K-948 A2: a base do T4 conta os itens concluídos e nada diz que um pedido conta duas vezes', () => {
    const t = NOTAS_TATICO.T4.comoLer
    expect(t).toContain('A base do cartão conta os itens concluídos no período')
    expect(t).toContain('não entram no número da base')
    expect(t).not.toMatch(/conta 2 v/)
  })
  it('K-948 A5: T1 e T2 dizem quem fica fora e o prazo de zero dia', () => {
    const t1 = NOTAS_TATICO.T1.comoSeCalcula
    expect(t1).toContain(
      'o pedido que foi direto para a entrega, sem passar no quadro pela coluna em que a equipe assume o pedido nem por uma coluna de trabalho, fica fora deste cartão e é contado à parte',
    )
    expect(t1).not.toContain('entrega sem compromisso fica fora')
    const t2 = NOTAS_TATICO.T2.comoSeCalcula
    expect(t2).toContain('Entre as entregas das últimas 12 semanas, contamos')
    expect(t2).not.toContain('têm ciclo medido')
    expect(t2).toContain(
      'o total deste cartão pode ser maior que o do tempo total (T1), que deixa de fora as entregas sem data de compromisso',
    )
    expect(t2).toContain(
      'Pedido que foi direto para a entrega, sem passar por coluna de trabalho, entra com prazo de zero dia.',
    )
  })
  it('K-693 e K-694: T4 explica a média; T1 e T2 dizem o que a base conta', () => {
    expect(NOTAS_TATICO.T4.comoSeCalcula).toContain('média semanal das semanas completas')
    expect(NOTAS_TATICO.T1.comoSeCalcula).toContain('têm data de compromisso')
  })
  it('K-948: T4 diz duas casas (1,00), base de concluídos e mínimo de itens concluídos', () => {
    const c = NOTAS_TATICO.T4.comoSeCalcula
    expect(c).toContain(
      'A razão aparece com duas casas: 1,00 quer dizer que chega tanto quanto sai',
    )
    expect(c).toContain('um pouco mais')
    expect(c).not.toContain('Razão 1,0 ')
    expect(c).toContain(
      'poucos itens concluídos no período mostra razão, faixas e semanas para zerar com o selo de amostra pequena',
    )
    expect(c).not.toMatch(/menos de 20|mínimo/)
    expect(c).not.toContain('contando chegadas e entregas')
    expect(NOTAS_TATICO.T4.comoLer).not.toContain('eventos')
  })
  it('T5: a nota compara com o mesmo período seis meses antes, nunca com o semestre anterior', () => {
    const t = NOTAS_TATICO.T5.comoSeCalcula
    expect(t).toContain('o mesmo período seis meses antes')
    expect(t).not.toMatch(/semestre anterior/i)
  })
})
