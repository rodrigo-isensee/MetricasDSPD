import { useId } from 'react'
import {
  bordaDoPapel,
  corDoPapel,
  corSerie,
  idPadrao,
  uidSvg,
  type CorGrafico,
  type Padrao,
  type PapelSerie,
} from './tema'

export interface ItemLegenda {
  rotulo: string
  cor: CorGrafico
  padrao?: Padrao
  /** Estado: `neutra` (sem problema, com contorno) ou `alerta` (problema). O rótulo é o nome do estado, nunca só "Problema". */
  papel?: PapelSerie
  /** Linhas: tracejado ajuda a distinguir (P50 sólido, P85 tracejado...). */
  traco?: 'solido' | 'tracejado' | 'pontilhado'
  /** Item só de texto, sem amostra de cor (ex.: "Número sobre a coluna: ..."). */
  soTexto?: boolean
  /** Cor CSS direta (régua de percentis); vale no lugar do índice `cor` na amostra. */
  corCss?: string
}

/** Amostra da faixa (cor sólida ou traço; textura só `listras` e `cruzado`): compartilhada pela legenda e pela legenda marcável. */
export function Amostra({ item: i }: { item: ItemLegenda }) {
  const uid = uidSvg(useId())
  // Qualquer outro padrão (inclusive `pontos` e `hachura`, que saem na L5b) desenha amostra sólida.
  const textura = i.padrao === 'listras' || i.padrao === 'cruzado' ? i.padrao : null
  const cor = i.papel ? corDoPapel(i.papel) : (i.corCss ?? corSerie(i.cor))
  return (
    <svg width={22} height={12} aria-hidden="true" focusable="false">
      {i.traco ? (
        <line
          x1={1}
          x2={21}
          y1={6}
          y2={6}
          stroke={cor}
          strokeWidth={2.5}
          strokeDasharray={
            i.traco === 'tracejado' ? '6 3' : i.traco === 'pontilhado' ? '1.5 3' : undefined
          }
        />
      ) : (
        <>
          {textura && (
            <defs>
              <pattern
                id={`lg-${idPadrao(textura, i.cor, uid)}`}
                patternUnits="userSpaceOnUse"
                width={8}
                height={8}
              >
                <rect width={8} height={8} fill="var(--superficie)" />
                {textura === 'listras' && (
                  <path d="M-1 9l10-10M-1 5l6-6M3 9l6-6" stroke={cor} strokeWidth={2} />
                )}
                {textura === 'cruzado' && (
                  <path d="M0 0l8 8M8 0l-8 8" stroke={cor} strokeWidth={1.5} />
                )}
              </pattern>
            </defs>
          )}
          <rect
            x={1}
            y={1}
            width={20}
            height={10}
            rx={2}
            fill={
              i.padrao === 'contorno'
                ? 'none'
                : textura
                  ? `url(#lg-${idPadrao(textura, i.cor, uid)})`
                  : cor
            }
            stroke={bordaDoPapel(i.papel) ?? cor}
            strokeWidth={1.5}
          />
        </>
      )}
    </svg>
  )
}

/** Legenda em HTML (texto + amostra sólida, ou textura só em andamento e acima do limite): cor nunca é o único canal. */
export function Legenda({ itens }: { itens: readonly ItemLegenda[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-texto-2" aria-label="Legenda">
      {itens.map((i) => (
        <li key={i.rotulo} className="inline-flex items-center gap-1.5">
          {!i.soTexto && <Amostra item={i} />}
          {i.rotulo}
        </li>
      ))}
    </ul>
  )
}
