/** Atraso do foco de rota: dá tempo de a rota nova montar o h1. */
const ATRASO_FOCO_MS = 50

/**
 * Leva o foco ao h1 da página atual (`main h1[data-foco-rota]` ou o primeiro `main h1`).
 * Função única do AppShell (troca de rota) e da gaveta do Menu (destino que já é a página atual);
 * focar duas vezes o mesmo h1 é idempotente, então a ordem entre os dois chamadores não importa.
 * Devolve o cancelamento do timer, para limpar ao desmontar.
 */
export function focarTituloDaRota(): () => void {
  const t = setTimeout(
    () =>
      document
        .querySelector<HTMLElement>('main h1[data-foco-rota], main h1')
        ?.focus({ preventScroll: false }),
    ATRASO_FOCO_MS,
  )
  return () => clearTimeout(t)
}
