import type { CartaoCatalogo, PeriodoPadrao } from '@metricas-dspd/contratos'
import { textoBusca } from '@/features/filtros/codec'
import { PAINEIS } from '@/features/filtros/paineis'
import { visaoDoHash } from '@/features/navegacao/visao'

/**
 * Endereço de um cartão: sempre dentro do Operacional, na visão dona do cartão (tabela hash → visão):
 * a faixa do dia na Diária, os demais cartões do fluxo na Semanal e os da sustentação na Sustentação.
 * Os outros painéis têm rota própria.
 */
export function destinoDoCartao(c: Pick<CartaoCatalogo, 'painel' | 'id'>): string {
  if (c.painel === 'sustentacao') return `/operacional?cadencia=sustentacao#${c.id}`
  if (c.painel === 'operacional')
    // Todo cartão do painel `operacional` está na tabela (teste de unicidade e de cobertura do catálogo).
    return `/operacional?cadencia=${visaoDoHash(`#${c.id}`) as string}#${c.id}`
  return `/${c.painel}#${c.id}`
}

/** Parâmetros de filtro do fluxo (BusinessMap): são os que um link entre painéis leva junto. */
const FILTROS_FLUXO = ['setor', 'equipe', 'tipo', 'sistema', 'periodo', 'de', 'ate'] as const

/**
 * Endereço de um cartão levando o recorte de filtros da tela de origem (K-687, N9): quem clica ou abre o link em
 * outra aba continua no mesmo setor, equipe, tipo, sistema e período. Só apresentação: nenhum valor é recalculado.
 * - Mesmo painel ou Operacional/Sustentação (a mesma página): a busca atual vai inteira, com a visão do destino
 *   (os dois conjuntos de filtros e os parâmetros de cartão); `mock` nunca é propagado.
 * - Outro painel do fluxo: só os filtros que o painel de destino oferece; o Estratégico não tem equipe, tipo,
 *   De/Até e só aceita 6 e 12 meses, e o que ele não aceita fica de fora em vez de virar aviso de valor inválido.
 */
export function destinoComRecorte(
  c: Pick<CartaoCatalogo, 'painel' | 'id'>,
  busca: string,
  origem: CartaoCatalogo['painel'],
): string {
  const base = destinoDoCartao(c)
  // `destinoDoCartao` sempre traz o `#`; o hash só some se o id vier vazio.
  const [caminhoBusca, hash] = base.split('#') as [string, string?]
  const [caminho = '', buscaBase = ''] = caminhoBusca.split('?')
  const atual = new URLSearchParams(busca)
  const doOperacional = (p: CartaoCatalogo['painel']) => p === 'operacional' || p === 'sustentacao'
  const saida = new URLSearchParams()
  if (doOperacional(c.painel) && doOperacional(origem)) {
    // Mesma página: os dois conjuntos de filtros e os parâmetros de cartão seguem; só a visão muda.
    for (const [k, v] of atual) if (k !== 'mock' && k !== 'cadencia') saida.append(k, v)
  } else if (c.painel === origem) {
    for (const [k, v] of atual) if (k !== 'mock') saida.append(k, v)
  } else {
    const oferecidos = PAINEIS[c.painel === 'sustentacao' ? 'operacional' : c.painel].filtros
    for (const k of FILTROS_FLUXO) {
      const chave = k === 'de' || k === 'ate' ? 'periodo' : k
      const v = atual.get(k)
      if (v === null || !oferecidos.includes(chave)) continue
      saida.set(k, v)
    }
    const config = PAINEIS[c.painel === 'sustentacao' ? 'operacional' : c.painel]
    const periodo = saida.get('periodo')
    if (periodo !== null && !config.periodos.includes(periodo as PeriodoPadrao)) {
      if (periodo !== 'custom' || !config.personalizado) {
        saida.delete('periodo')
        saida.delete('de')
        saida.delete('ate')
      }
    }
  }
  const cadencia = new URLSearchParams(buscaBase).get('cadencia')
  const final = new URLSearchParams()
  if (cadencia !== null) final.set('cadencia', cadencia)
  for (const [k, v] of saida) final.set(k, v)
  const texto = textoBusca(final)
  return `${caminho}${texto ? `?${texto}` : ''}${hash ? `#${hash}` : ''}`
}
