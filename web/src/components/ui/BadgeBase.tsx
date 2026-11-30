import clsx from 'clsx'
import type { BaseAmostral } from '@metricas-dspd/contratos'
import { fmtData, fmtInteiro, fmtIntervalo } from '@/lib/formatar'
import { Icone } from './Icone'

interface Props {
  base: BaseAmostral
  /** `insuficiente`: a estatística do cartão não é publicada; `censo`: "k de n". */
  variante?: 'ok' | 'insuficiente' | 'censo'
  /** Para `censo`: k de n. */
  k?: number
  className?: string
  'data-testid'?: string
}

function janelaTexto(j: BaseAmostral['janela']): string | null {
  if (!j) return null
  return j.inicio === j.fim ? fmtData(j.fim) : fmtIntervalo(j.inicio, j.fim)
}

const SINGULAR: Record<string, string> = {
  cards: 'card',
  bugs: 'bug',
  chamados: 'chamado',
  demandas: 'demanda',
  apontamentos: 'apontamento',
  itens: 'item',
  projetos: 'projeto',
  frentes: 'frente',
}

/** Unidades em frase (D3): o singular vem da tabela fechada; quem criar frase nova a inclui aqui. */
export const SINGULAR_DE_FRASE: Record<string, string> = {
  'itens concluídos': 'item concluído',
  'itens abertos': 'item aberto',
  'projetos iniciados e não concluídos': 'projeto iniciado e não concluído',
  'bloqueios encerrados esperando fornecedor': 'bloqueio encerrado esperando fornecedor',
  'bugs no estoque': 'bug no estoque',
  'apontamentos de projeto': 'apontamento de projeto',
  'chegadas e entregas': 'chegada e entrega',
  'chamados encerrados': 'chamado encerrado',
  'itens entregues': 'item entregue',
  'dias úteis': 'dia útil',
  'bugs registrados': 'bug registrado',
  'cards entregues': 'card entregue',
  'apontamentos com iniciativa': 'apontamento com iniciativa',
}

/**
 * Unidade da base no singular quando n = 1. Palavra conhecida: singular da lista. Frase: singular da
 * tabela; fora da tabela não se adivinha, sai `(frase)` (D3, CA-14 a CA-17).
 */
export function unidadeDaAmostra(n: number, unidade?: string): string {
  if (!unidade) return ''
  if (n !== 1) return unidade
  if (!unidade.includes(' ')) return SINGULAR[unidade] ?? unidade
  return SINGULAR_DE_FRASE[unidade] ?? `(${unidade})`
}

/** "12 cards", "1 card": o n com a unidade da base; sem unidade, "item(ns)" como antes (K-778). */
export function contagemDaAmostra(n: number, unidade?: string): string {
  const palavra = unidade ? unidadeDaAmostra(n, unidade) : n === 1 ? 'item' : 'itens'
  return `${fmtInteiro(n)} ${palavra}`
}

/** "Base: 87 itens concluídos · 18/07 a 09/10/2026". Nenhum número sem base (critério 74). */
export function BadgeBase({ base, variante = 'ok', k, className, ...resto }: Props) {
  const janela = janelaTexto(base.janela)
  const insuf = variante === 'insuficiente'
  return (
    <span
      className={clsx(
        'inline-flex flex-wrap items-center gap-x-1 rounded-md border px-2 py-0.5 text-sm',
        insuf
          ? 'border-atencao bg-atencao-fundo text-atencao'
          : 'border-borda bg-superficie-2 text-texto-2',
        className,
      )}
      data-variante={variante}
      {...resto}
    >
      {insuf && <Icone nome="alerta" className="size-3.5" />}
      {insuf ? (
        <span>
          {['Amostra pequena:', fmtInteiro(base.n), unidadeDaAmostra(base.n, base.unidade)]
            .filter(Boolean)
            .join(' ')}
        </span>
      ) : variante === 'censo' && k !== undefined ? (
        <span>
          Base: {fmtInteiro(k)} de {fmtInteiro(base.n)} {unidadeDaAmostra(base.n, base.unidade)}
        </span>
      ) : (
        <span>
          Base: {fmtInteiro(base.n)} {unidadeDaAmostra(base.n, base.unidade)}
        </span>
      )}
      {janela && <span>· {janela}</span>}
      {base.complemento && (
        <span>
          · {fmtInteiro(base.complemento.n)} {base.complemento.unidade}
        </span>
      )}
    </span>
  )
}
