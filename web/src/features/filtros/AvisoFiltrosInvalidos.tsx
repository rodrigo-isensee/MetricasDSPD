import { Botao } from '@/components/ui/Botao'
import { Icone } from '@/components/ui/Icone'
import { DATAS_SEM_PERIODO_PERSONALIZADO, SUFIXO_FORA_DO_SETOR } from './codec'

const PERIODO_PERSONALIZADO = 'período personalizado'
/** O codec anota o tipo inexistente como `tipo "valor"`. */
const PREFIXO_TIPO = 'tipo "'

/** Aviso de link com filtros inexistentes (spec 2.6). `role="status"`; dispensável. */
export function AvisoFiltrosInvalidos({
  invalidos,
  onEntendi,
  onde,
}: {
  invalidos: readonly string[]
  onEntendi: () => void
  /** Onde os valores não existem, quando a página tem duas fontes ("na Sustentação", "no fluxo de projeto"). */
  onde?: string
}) {
  if (invalidos.length === 0) return null
  const foraDoSetor = invalidos.filter((i) => i.endsWith(SUFIXO_FORA_DO_SETOR))
  const datasSoltas = invalidos.includes(DATAS_SEM_PERIODO_PERSONALIZADO)
  const restantes = invalidos.filter(
    (i) =>
      i !== PERIODO_PERSONALIZADO &&
      i !== DATAS_SEM_PERIODO_PERSONALIZADO &&
      !i.endsWith(SUFIXO_FORA_DO_SETOR),
  )
  // W2-F7 A9: o tipo de link antigo (ex.: trabalho-produto) tem frase própria, sem o código interno e com o que fazer.
  const tipos = restantes
    .filter((i) => i.startsWith(PREFIXO_TIPO))
    .map((i) => i.slice(PREFIXO_TIPO.length - 1))
  const outros = restantes.filter((i) => !i.startsWith(PREFIXO_TIPO))
  const periodoInvalido = invalidos.includes(PERIODO_PERSONALIZADO)
  const partes: string[] = []
  if (outros.length > 0)
    partes.push(
      `Alguns filtros do link não existem${onde ? ` ${onde}` : ''} e foram ignorados: ${outros.join(', ')}.`,
    )
  if (tipos.length > 0)
    partes.push(
      tipos.length === 1
        ? `O tipo ${tipos[0]} do link não existe mais e foi ignorado; escolha o tipo no filtro Tipo de demanda.`
        : `Os tipos ${tipos.slice(0, -1).join(', ')} e ${tipos.at(-1)} do link não existem mais e foram ignorados; escolha o tipo no filtro Tipo de demanda.`,
    )
  if (foraDoSetor.length > 0) {
    const nomes = foraDoSetor.map((i) => i.slice(0, -SUFIXO_FORA_DO_SETOR.length))
    partes.push(
      nomes.length === 1
        ? `A equipe ${nomes[0]} saiu da seleção: não pertence ao setor escolhido.`
        : `As equipes ${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)} saíram da seleção: não pertencem ao setor escolhido.`,
    )
  }
  if (datasSoltas)
    partes.push('As datas De e Até do link só valem com o período personalizado e foram ignoradas.')
  if (periodoInvalido)
    partes.push(
      'O período personalizado do link é inválido (datas ausentes, invertidas, fora do histórico ou curtas demais) e foi ignorado.',
    )
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-2 rounded-md border border-atencao bg-atencao-fundo px-3 py-2 text-sm"
      data-testid="aviso-filtros-invalidos"
    >
      <Icone nome="alerta" className="size-4 text-atencao" />
      <span>{partes.join(' ')}</span>
      <Botao onClick={onEntendi} className="text-xs">
        Entendi
      </Botao>
    </div>
  )
}
