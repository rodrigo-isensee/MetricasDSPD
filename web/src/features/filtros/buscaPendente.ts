/**
 * Última URL (pathname + busca) que o app mandou navegar e que o React Router ainda não renderizou.
 * No React Router 7 a navegação é uma transição: num painel pesado o render da URL nova atrasa, e
 * uma segunda ação do usuário (outro filtro, a cadência) que partisse da URL do último render
 * desfaria a primeira (IF-001, IS-003). Todas as escritas de URL partem daqui.
 *
 * A validade depende da navegação, não do relógio (K-565): em máquina lenta o render da URL nova pode
 * levar mais que qualquer prazo fixo. A pendente vale enquanto a URL renderizada for a de partida ou
 * uma intermediária já registrada (o render ainda não terminou); some quando a renderizada a alcança,
 * quando muda a rota, quando chega uma URL que o app nunca registrou (navegação normalizada ou
 * substituída) ou depois de `MAX_CONSULTAS_SEM_AVANCO` leituras sem a renderizada avançar (rede de
 * segurança para navegação interrompida; conta leituras, não tempo, e recomeça quando a renderizada
 * avança para uma intermediária).
 *
 * O alcance é informado no render por `informarRenderizada` (efeito do `useFiltros`), não só na próxima
 * leitura: senão Voltar depois de a pendente renderizar a faria renascer.
 */
export const MAX_CONSULTAS_SEM_AVANCO = 20

interface Pendente {
  pathname: string
  search: string
  /** Valores inválidos já avisados nessa navegação (vários filtros normalizam a mesma URL no mesmo instante). */
  invalidos: string[]
  /** URLs renderizáveis que ainda não significam "a navegação terminou": a de partida e as registradas antes. */
  anteriores: Set<string>
  consultas: number
}

let pendente: Pendente | null = null
/**
 * Conta as navegações Voltar/Avançar (POP) informadas. Um filtro que mostra a última seleção do usuário
 * (`FiltroMulti`) a descarta quando o número muda: se o render da própria seleção nunca chegou (máquina
 * lenta, Voltar antes do render), a prop não muda e só este sinal avisa que a URL é outra (QA A1 do K-565).
 */
let epocaPop = 0
const ouvintesPop = new Set<() => void>()
export const assinarPop = (ouvinte: () => void): (() => void) => {
  ouvintesPop.add(ouvinte)
  return () => void ouvintesPop.delete(ouvinte)
}
export const lerEpocaPop = (): number => epocaPop
/** Última busca renderizada informada (`informarRenderizada` ou `buscaVigente`): a URL de partida da próxima navegação. */
let ultima: { pathname: string; search: string } | null = null

export function registrarBusca(pathname: string, search: string, invalidos: string[] = []): void {
  const anteriores = new Set<string>()
  if (pendente && pendente.pathname === pathname) {
    for (const s of pendente.anteriores) anteriores.add(s)
    anteriores.add(pendente.search)
  } else if (ultima && ultima.pathname === pathname) {
    anteriores.add(ultima.search)
  }
  anteriores.delete(search)
  pendente = { pathname, search, invalidos, anteriores, consultas: 0 }
}

/** Inválidos da navegação pendente desta rota (vazio sem pendente). */
export function invalidosPendentes(pathname: string): string[] {
  if (!pendente || pendente.pathname !== pathname) return []
  return pendente.invalidos
}

/**
 * Registra a URL que o React Router acabou de renderizar, sem ler a busca vigente. Quem renderiza chama
 * isto num efeito sobre `location` (`useFiltros`): a pendente que o render alcançou é descartada na hora,
 * e não na próxima leitura. Sem isso, B renderiza, o usuário aperta Voltar para A (que está em
 * `anteriores`) e a ação seguinte partiria de B, desfazendo o Voltar.
 */
export function informarRenderizada(pathname: string, search: string, pop = false): void {
  const mudou = !ultima || ultima.pathname !== pathname || ultima.search !== search
  ultima = { pathname, search }
  if (pop) {
    epocaPop += 1
    for (const o of [...ouvintesPop]) o()
  }
  if (!pendente) return
  // Voltar e Avançar (POP) são do usuário: nenhuma pendente anterior os desfaz, mesmo antes de ela renderizar.
  if (
    pop ||
    pendente.pathname !== pathname ||
    pendente.search === search ||
    !pendente.anteriores.has(search)
  ) {
    pendente = null
    return
  }
  // A renderizada avançou para uma intermediária: a navegação anda, a contagem de leituras recomeça.
  if (mudou) pendente.consultas = 0
}

/** Busca vigente: a pendente (se a navegação dela ainda não terminou nesta rota) ou a da URL renderizada. */
export function buscaVigente(pathname: string, search: string): string {
  informarRenderizada(pathname, search)
  if (!pendente) return search
  pendente.consultas += 1
  if (pendente.consultas > MAX_CONSULTAS_SEM_AVANCO) {
    pendente = null
    return search
  }
  return pendente.search
}

/** Só para testes. */
export function limparBuscaPendente(): void {
  pendente = null
  ultima = null
}
