import type { ReactNode } from 'react'
import { useVezDoGrafico } from './filaDeGraficos'
import { TabelaDados, useModoTabela, type TabelaDadosProps } from '../ui'

interface Props {
  /** Tabela equivalente: é a alternativa textual principal do gráfico (ADR 0001). */
  tabela: TabelaDadosProps
  altura?: number
  /** Gráfico denso (dispersões): o SVG fica oculto aos leitores de tela e a tabela é a equivalente. */
  densa?: boolean
  /**
   * Gráfico mais alto que `visivel` px (CA-9, barras de domínio fechado com muitas linhas): a área visível
   * fica em `visivel` px e rola na vertical por dentro, como região rotulada e focável (teclado). O gráfico
   * mantém `altura` inteira, sem pular rótulo.
   */
  rolagem?: { visivel: number; rotulo: string }
  legenda?: ReactNode
  /** Faixa de leitura ao toque (F12c), acima do gráfico; some enquanto o gráfico espera a vez. */
  faixa?: ReactNode
  children: ReactNode
}

/**
 * Contêiner `figure` de todo gráfico. Dentro de um `CartaoMetrica`, alterna entre o gráfico e a
 * tabela de dados equivalente ("Ver como tabela"). A frase de leitura do cartão é a descrição
 * curta (`aria-describedby`).
 */
export function GraficoBase({
  tabela,
  altura = 260,
  densa = false,
  rolagem,
  legenda,
  faixa,
  children,
}: Props) {
  const { modo, idLeitura, legenda: cap, codigo } = useModoTabela()
  const vez = useVezDoGrafico()
  if (modo === 'tabela') return <TabelaDados {...(codigo ? { codigo } : {})} {...tabela} />
  return (
    <figure aria-describedby={idLeitura} className="m-0">
      <figcaption className="sr-only">{cap ?? tabela.legenda}</figcaption>
      {vez && faixa}
      {rolagem ? (
        // Região com rolagem precisa de nome e de foco para quem usa o teclado (axe: scrollable-region-focusable).
        <div
          role="region"
          aria-label={rolagem.rotulo}
          tabIndex={0}
          data-testid="grafico-rolagem"
          style={{ height: rolagem.visivel, minHeight: 200, overflowY: 'auto' }}
          className="w-full text-xs"
        >
          <div
            style={{ height: altura, touchAction: 'pan-y pinch-zoom' }}
            aria-hidden={densa || undefined}
          >
            {vez ? children : null}
          </div>
        </div>
      ) : (
        <div
          style={{ height: altura, minHeight: 200, touchAction: 'pan-y pinch-zoom' }}
          aria-hidden={densa || undefined}
          className="w-full text-xs"
        >
          {vez ? children : null}
        </div>
      )}
      {legenda}
    </figure>
  )
}
