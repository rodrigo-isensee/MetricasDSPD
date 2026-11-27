import { describe, expect, it } from 'vitest'
import { CATALOGO } from '@/content/catalogo-metricas'
import { termo } from '@/content/termos'
import { NOTAS_OPERACIONAL } from './notas'

// Decisão 32a: Cliente = do pedido; Equipe = da saída da fila (backlog); Ciclo = do compromisso.
describe('O9: nota, pergunta, meta e glossário com os relógios da 32a', () => {
  const nota = NOTAS_OPERACIONAL.O9
  const cat = CATALOGO.find((m) => m.id === 'O9')

  it('a nota "Como é calculado" traz os três pontos de partida', () => {
    expect(nota.comoSeCalcula).toMatch(/cliente: desde o dia em que o pedido chegou/)
    expect(nota.comoSeCalcula).toMatch(/equipe: desde o dia em que o item saiu da fila/)
    expect(nota.comoSeCalcula).toMatch(/ciclo: desde o dia em que a equipe se comprometeu/)
  })

  it('o "Como ler" liga o selo ao cliente menos o ciclo', () => {
    expect(nota.comoLer).toMatch(/sair da fila e o compromisso/)
    expect(nota.comoLer).toMatch(
      /selo do cartão mostra só a diferença entre o relógio do cliente e o do ciclo/,
    )
  })

  it('pergunta e meta usam os relógios novos, sem o jargão antigo', () => {
    expect(cat?.pergunta).toMatch(/saiu da fila/)
    expect(cat?.pergunta).toMatch(/compromisso/)
    expect(cat?.pergunta).not.toMatch(/de fato trabalhamos/)
    for (const meta of [cat?.meta, nota.meta]) {
      expect(meta).toMatch(/pedido \(Cliente\).*compromisso \(Ciclo\)/)
      expect(meta).not.toMatch(/lead time|cycle time/i)
    }
  })

  it('o glossário define a Equipe pela saída da fila e o Ciclo do O9 pelo compromisso', () => {
    expect(termo('lead-equipe').curto).toMatch(/saída do item da fila/)
    expect(termo('cycle-time').curto).toMatch(/O9 \(Ciclo\).*compromisso/)
  })
})
