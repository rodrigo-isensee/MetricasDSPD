import { useSyncExternalStore } from 'react'

/** Resultado de uma media query, atualizado quando a tela muda (girar o aparelho, redimensionar). Sem `matchMedia` (ambiente sem tela), vale `false`. */
export function useMediaQuery(consulta: string): boolean {
  return useSyncExternalStore(
    (aviso) => {
      if (typeof matchMedia !== 'function') return () => {}
      const mq = matchMedia(consulta)
      mq.addEventListener('change', aviso)
      return () => mq.removeEventListener('change', aviso)
    },
    () => typeof matchMedia === 'function' && matchMedia(consulta).matches,
    () => false,
  )
}
