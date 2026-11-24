import clsx from 'clsx'
import { fmtInteiro } from '@/lib/formatar'
import { Icone } from './Icone'

interface Props {
  /** Quantos itens entraram (vem do servidor). */
  n: number
  className?: string
}

/**
 * Selo de amostra pequena (critério 10, decisão 11a): fica junto do título, em texto sempre visível, com ícone.
 * Não diz "mínimo de 20 itens". Quem decide se a amostra é pequena é o servidor; este componente só mostra o
 * aviso quando o chamador o renderiza.
 */
export function SeloAmostraPequena({ n, className }: Props) {
  return (
    <p
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-md border border-atencao bg-atencao-fundo px-2 py-0.5 text-xs font-medium text-atencao',
        className,
      )}
      data-testid="selo-amostra-pequena"
    >
      <Icone nome="alerta" className="size-3.5" />
      <span>
        Amostra pequena: {fmtInteiro(n)} {n === 1 ? 'item' : 'itens'}. Use com cuidado.
      </span>
    </p>
  )
}
