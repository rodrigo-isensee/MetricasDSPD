import { useRef, type ComponentType, type ReactNode } from 'react'
import {
  cartaoPorId,
  type FiltrosFluxo,
  type FiltrosSustentacao,
  type PainelComCartoes,
} from '@metricas-dspd/contratos'
import { useLugarOuPadrao } from '@/features/exibicao'
import { Botao } from '@/components/ui/Botao'
import { Secao } from '@/components/ui/Secao'
import { usePreferenciasPainel } from '@/components/ui/PreferenciasPainel'
import { MarcadorDesabilitada } from './MarcadorDesabilitada'
import { useGradeSemVazios } from '@/components/ui/useGradeSemVazios'

/**
 * `Secao` que conhece o recorte: com todos os cartões dela ocultos mostra a orientação para voltar;
 * com o painel inteiro oculto some (o estado vazio é do painel). Sem `titulo`, é só o grupo de cartões.
 */
export function SecaoPainel(props: PropsSecaoPainel) {
  const { registro, ...resto } = props
  if (registro) return <SecaoPeloRegistro {...resto} registro={registro} />
  return <SecaoBase {...resto} />
}

/** Filtros do painel: o fluxo (BusinessMap) e a Sustentação (Acelerato) têm formas distintas e nunca se misturam. */
type FiltrosDoPainel = FiltrosFluxo | FiltrosSustentacao
type RegistroDoPainel =
  | Readonly<Record<string, ComponentType<{ filtros: FiltrosFluxo }>>>
  | Readonly<Record<string, ComponentType<{ filtros: FiltrosSustentacao }>>>

export interface PropsSecaoPainel {
  cartoes: readonly string[]
  titulo?: string
  pergunta?: string
  id?: string
  /** F3 do 122: com `registro`, `painel` e `filtros`, a seção monta os cartões pelo registro (lugar e habilitada). */
  registro?: RegistroDoPainel
  painel?: PainelComCartoes
  filtros?: FiltrosDoPainel
  paresNoTablet?: boolean
  children?: ReactNode
}

/**
 * Monta pelo registro do painel só o que o `lugarEfetivo` põe no painel e a `habilitadaEfetiva` deixa vir (P1 do 122):
 * a desabilitada não é montada (nenhuma consulta à fonte). Exportações, Resumo e Pede atenção não passam por aqui (P2).
 * Enquanto a marcação não resolve (sem cópia local, até o prazo), nada é montado, para não consultar o que pode estar desabilitado.
 */
function SecaoPeloRegistro({
  registro,
  painel,
  filtros,
  cartoes,
  ...resto
}: Omit<PropsSecaoPainel, 'registro'> & { registro: NonNullable<PropsSecaoPainel['registro']> }) {
  const l = useLugarOuPadrao(painel ?? 'tatico')
  const p = usePreferenciasPainel()
  if (!painel || !filtros) throw new Error('SecaoPainel com registro exige painel e filtros')
  if (!l.resolvida) return null
  const doLugar = cartoes.filter((id) => registro[id] && l.lugar(id) === 'painel')
  const ids = doLugar.filter((id) => l.habilitada(id))
  // P-122-G (6a): a desabilitada para todos não monta nem consulta; o marcador deixa a pessoa vê-la só nesta visita.
  const marcadores =
    p?.marcadoresVisiveis === false ? [] : doLugar.filter((id) => !l.habilitada(id))
  if (ids.length === 0 && marcadores.length === 0) return null
  const montados = doLugar.flatMap((id) => {
    if (ids.includes(id)) {
      // Cada painel passa o registro e os filtros do seu fluxo; a união só existe na fronteira deste componente.
      const Cartao = registro[id] as ComponentType<{ filtros: FiltrosDoPainel }> | undefined
      return Cartao ? [<Cartao key={id} filtros={filtros} />] : []
    }
    const c = marcadores.includes(id) ? cartaoPorId(painel, id) : undefined
    if (!c) return []
    return [
      <MarcadorDesabilitada
        key={id}
        codigo={c.codigo}
        rotulo={c.rotulo}
        onMostrar={() => l.mostrarNestaVisita(id)}
      />,
    ]
  })
  return (
    <SecaoBase cartoes={ids.length > 0 ? ids : doLugar} {...resto}>
      {montados}
    </SecaoBase>
  )
}

function SecaoBase({
  cartoes,
  titulo,
  children,
  ...resto
}: {
  cartoes: readonly string[]
  titulo?: string
  pergunta?: string
  id?: string
  paresNoTablet?: boolean
  children?: ReactNode
}) {
  const p = usePreferenciasPainel()
  const grade = useRef<HTMLDivElement>(null)
  useGradeSemVazios(grade)
  if (p?.tudoOculto) return null
  const vazia = !!p && cartoes.every((c) => p.estaOculto(c))
  const corpo = vazia ? (
    <div
      className="flex flex-wrap items-center gap-3 text-sm col-span-full"
      data-testid="secao-oculta"
    >
      <p>Todas as métricas desta seção estão ocultas.</p>
      <Botao
        className="[@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11"
        aria-label={titulo ? `Mostrar métricas da seção ${titulo}` : undefined}
        data-secao-cartoes={cartoes.join(' ')}
        onClick={() => p.mostrarVarios(cartoes)}
      >
        {titulo ? 'Mostrar métricas da seção' : 'Mostrar métricas'}
      </Botao>
    </div>
  ) : (
    children
  )
  if (!titulo)
    return (
      <div ref={grade} className="grade-sem-vazios grid grid-cols-1 gap-4 lg:grid-cols-12">
        {corpo}
      </div>
    )
  // F1b: N de M visíveis no título da seção, em texto, só quando algo dela está oculto.
  const naSecao = p ? cartoes.filter((c) => !p.estaOculto(c)).length : cartoes.length
  const resumo =
    p && naSecao < cartoes.length ? `${naSecao} de ${cartoes.length} visíveis` : undefined
  return (
    <Secao titulo={titulo} {...(resumo ? { resumo } : {})} {...resto}>
      {corpo}
    </Secao>
  )
}
