import { useSyncExternalStore } from 'react'

/** Largura do rótulo do eixo do O14 em telas a partir de 640 px. */
export const LARGURA_ROTULO_O14 = 220
/** Abaixo de 640 px o rótulo estreita para não apertar as barras (UX E4.59 A12). */
export const LARGURA_ROTULO_O14_ESTREITA = 140

const TELA_ESTREITA = '(max-width: 639px)'

/** Caracteres que cabem no rótulo antes das reticências (mesma regra do componente Barras). */
export const corteDoRotulo = (largura: number) => Math.floor(largura / 6.5)

function assinar(aviso: () => void) {
  const m = window.matchMedia(TELA_ESTREITA)
  m.addEventListener('change', aviso)
  return () => m.removeEventListener('change', aviso)
}

/** Largura do rótulo do O14 para a tela atual. */
export function useLarguraRotuloO14() {
  const estreita = useSyncExternalStore(assinar, () => window.matchMedia(TELA_ESTREITA).matches)
  return estreita ? LARGURA_ROTULO_O14_ESTREITA : LARGURA_ROTULO_O14
}
