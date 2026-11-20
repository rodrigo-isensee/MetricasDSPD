import type { DimCard, FatoBloqueio, FatoTransicao } from '@metricas-dspd/metricas/businessmap'

/** Equipe pequena da semente (K-298, pedido 110): fica com menos de 20 itens, para exercitar "estatística não publicada" por equipe. */
export const EQUIPE_PEQUENA = 'Marketing e Vendas'

/**
 * Pós-processamento sem sorteio: das stories da equipe pequena, só a 1ª de cada 3 fica (com o que depende dela: subtarefa e bug filho,
 * as transições e os bloqueios). Como não consome o PRNG, as outras equipes saem como antes; frente e projeto ficam.
 */
export function reduzirEquipePequena(
  cards: DimCard[],
  transicoes: FatoTransicao[],
  bloqueios: FatoBloqueio[],
): { cards: DimCard[]; transicoes: FatoTransicao[]; bloqueios: FatoBloqueio[] } {
  const fora = new Set<string>()
  let i = 0
  for (const c of cards) {
    if (c.equipe === EQUIPE_PEQUENA && c.granularidade === 'story' && i++ % 3 !== 0)
      fora.add(c.card_id)
  }
  for (let mudou = true; mudou;) {
    mudou = false
    for (const c of cards) {
      if (fora.has(c.card_id)) continue
      if (
        (c.card_pai !== null && fora.has(c.card_pai)) ||
        (c.origem_bug !== null && fora.has(c.origem_bug))
      ) {
        fora.add(c.card_id)
        mudou = true
      }
    }
  }
  return {
    cards: cards.filter((c) => !fora.has(c.card_id)),
    transicoes: transicoes.filter((t) => !fora.has(t.card_id)),
    bloqueios: bloqueios.filter((b) => !fora.has(b.card_id)),
  }
}
