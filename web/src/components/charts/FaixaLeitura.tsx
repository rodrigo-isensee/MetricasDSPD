import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'
import { useActiveTooltipLabel, useXAxisScale, useYAxisScale } from 'recharts'
import { unidadeEmPalavras } from './unidades'

const CONSULTA_TOQUE = '(any-pointer: coarse)'

function assinar(aviso: () => void): () => void {
  const m = window.matchMedia(CONSULTA_TOQUE)
  m.addEventListener('change', aviso)
  return () => m.removeEventListener('change', aviso)
}

/** O aparelho tem ponteiro de toque (any-pointer: coarse). */
export function useTemToque(): boolean {
  return useSyncExternalStore(
    assinar,
    () => window.matchMedia(CONSULTA_TOQUE).matches,
    () => false,
  )
}

/** Guarda a última coluna tocada; o `LeitorDeToque` dentro do gráfico a atualiza. */
export function useLeituraAoToque() {
  const [tocado, setTocado] = useState<string | null>(null)
  return { tocado, definir: setTocado }
}

/** Vai dentro do gráfico, sem desenho: repassa o rótulo do tooltip; só rótulo definido, então a coluna fica após o dedo sair. */
export function LeitorDeToque({ aoMudar }: { aoMudar: (rotulo: string) => void }) {
  const rotulo = useActiveTooltipLabel()
  useEffect(() => {
    if (rotulo !== undefined) aoMudar(String(rotulo))
  }, [rotulo, aoMudar])
  return null
}

/** Raio de toque da dispersão (F12-CA-4): um toque a até 24 px de um ponto lê esse ponto. */
export const RAIO_TOQUE_PX = 24

/** Dado o toque (px dentro do gráfico), devolve o índice do ponto mais próximo a até 24 px, ou null. */
export type Localizador = (px: number, py: number) => number | null

/** Vai dentro do gráfico de dispersão, sem desenho: registra em `localizadorRef` como achar o ponto tocado. */
export function AlvoDeToque({
  pontos,
  localizadorRef,
}: {
  pontos: readonly { x: number; y: number }[]
  localizadorRef: RefObject<Localizador | null>
}) {
  const escalaX = useXAxisScale()
  const escalaY = useYAxisScale()
  useEffect(() => {
    localizadorRef.current = (px, py) => {
      if (!escalaX || !escalaY) return null
      let melhor: number | null = null
      let menor = Infinity
      pontos.forEach((p, i) => {
        const cx = escalaX(p.x)
        const cy = escalaY(p.y)
        if (cx === undefined || cy === undefined) return
        const d = Math.hypot(cx - px, cy - py)
        if (d <= RAIO_TOQUE_PX && d < menor) {
          menor = d
          melhor = i
        }
      })
      return melhor
    }
    return () => {
      localizadorRef.current = null
    }
  }, [escalaX, escalaY, pontos, localizadorRef])
  return null
}

export interface LeituraFaixa {
  rotulo: string
  /** Uma linha por série, já com o valor formatado e a unidade em palavras. */
  itens: readonly string[]
}

interface SerieLida {
  chave: string
  rotulo: string
  /** Unidade desta série, quando difere da do gráfico (eixo da direita). */
  unidade?: string
  formatar?: (v: number) => string
}

/** Lê da linha que o gráfico já desenha o valor de cada série (sem recalcular); sem valor, a série fica de fora; null se nada. */
export function leituraDaLinha(
  linha: Readonly<Record<string, unknown>> | undefined,
  rotulo: string,
  series: readonly SerieLida[],
  formatar: (v: number) => string,
  unidade: string,
): LeituraFaixa | null {
  if (!linha) return null
  const itens = series.flatMap((s) => {
    const v = linha[s.chave]
    if (typeof v !== 'number') return []
    const texto = (s.formatar ?? formatar)(v)
    return [`${s.rotulo}: ${texto} ${unidadeEmPalavras(s.unidade ?? unidade)}`.trimEnd()]
  })
  return itens.length > 0 ? { rotulo, itens } : null
}

interface Props {
  leitura: LeituraFaixa | null
  /** Séries lidas: reserva a altura da faixa para o gráfico não descer sob o dedo. */
  linhas?: number
  /** n que a API manda com a estatística insuficiente (F12-CA-5): o aviso aparece e só as estatísticas ficam não publicadas; o valor do ponto tocado continua (decisão provisória do time, 121). */
  poucosItens?: number
}

/**
 * Faixa de leitura acima do gráfico (F12-CA-3): só em aparelho com toque, onde não há passagem do mouse.
 * Região `status` educada; não substitui a tabela equivalente.
 */
export function FaixaLeitura({ leitura, linhas = 1, poucosItens }: Props) {
  const toque = useTemToque()
  if (!toque) return null
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="faixa-leitura"
      style={{ minHeight: Math.max(44, 36 + 20 * linhas) }}
      className="mb-2 rounded-md border border-borda-controle bg-superficie-2 px-3 py-2 text-sm text-texto"
    >
      {poucosItens !== undefined && (
        <p className="m-0 text-texto-2">
          Poucos itens (n={poucosItens}). Estatística não publicada.
        </p>
      )}
      {leitura ? (
        <>
          <p className="m-0 font-semibold">{leitura.rotulo}</p>
          <ul className="m-0 list-none p-0">
            {leitura.itens.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      ) : (
        <p className="m-0 text-texto-2">Toque num ponto para ver o valor.</p>
      )}
    </div>
  )
}
