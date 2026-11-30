import { useState } from 'react'
import {
  ROTULO_PAINEL,
  cartoesDoPainel,
  type CartaoCatalogo,
  type CorpoMarcacaoExibicao,
  type Lugar,
  type MarcacaoExibicao,
  type PainelComCartoes,
} from '@metricas-dspd/contratos'
import { useExibicaoOuPadrao, useLugarOuPadrao } from '@/features/exibicao'
import { ErroApi } from '@/data/http/ErroApi'
import { Botao } from '@/components/ui/Botao'
import { Icone } from '@/components/ui/Icone'
import { plural } from '@/lib/formatar'

/** Frase do estado (UX 122, seção 2): a linha diz sozinha onde a métrica fica. */
export function fraseDoEstado(habilitada: boolean, complementar: boolean): string {
  if (habilitada) return complementar ? 'Aparece em Métricas complementares.' : 'Aparece no painel.'
  const base =
    'Desabilitada: não aparece no painel nem em Métricas complementares. Segue nas exportações, no Resumo e em Pede atenção.'
  return complementar ? `${base} Ao habilitar, vai para Métricas complementares.` : base
}

/** Os dois controles de uma métrica. */
interface Controles {
  habilitada: boolean
  complementar: boolean
}

/**
 * Mudanças ainda não gravadas, por `painel:id`. Guarda só os controles que a pessoa mexeu e que diferem do que vale
 * hoje para todos; o outro controle da mesma métrica segue o que vale agora (também depois de um 409).
 */
type Rascunho = Readonly<Record<string, Partial<Controles>>>

const chaveDe = (painel: PainelComCartoes, id: string) => `${painel}:${id}`
const CAMPOS: readonly (keyof Controles)[] = ['habilitada', 'complementar']

interface Edicao {
  valorDe: (painel: PainelComCartoes, cartao: CartaoCatalogo) => Controles
  mudou: (painel: PainelComCartoes, cartao: CartaoCatalogo) => boolean
  alterar: (
    painel: PainelComCartoes,
    cartao: CartaoCatalogo,
    campo: keyof Controles,
    valor: boolean,
  ) => void
  /** Todos os controles ficam parados enquanto grava. */
  parada: boolean
}

function Linha({
  painel,
  cartao,
  edicao,
}: {
  painel: PainelComCartoes
  cartao: CartaoCatalogo
  edicao: Edicao
}) {
  const { habilitada, complementar } = edicao.valorDe(painel, cartao)
  const mudou = edicao.mudou(painel, cartao)
  const ajuda = `exibicao-${cartao.id}-ajuda`
  const comum = { type: 'checkbox', disabled: edicao.parada, 'aria-describedby': ajuda } as const
  return (
    <li className={habilitada ? 'py-1' : 'py-1 text-texto-2'}>
      <p className="text-sm font-semibold">
        {cartao.rotulo} ({cartao.codigo})
        {mudou && <span className="font-normal text-texto-2"> · mudança não gravada</span>}
      </p>
      <div className="flex flex-col gap-1 md:flex-row md:gap-4">
        <label className="alvo flex items-center gap-2 text-sm">
          <input
            {...comum}
            className="size-4"
            checked={habilitada}
            onChange={(e) => edicao.alterar(painel, cartao, 'habilitada', e.target.checked)}
          />
          Habilitada
        </label>
        <label className="alvo flex items-center gap-2 text-sm">
          <input
            {...comum}
            className="size-4"
            checked={complementar}
            onChange={(e) => edicao.alterar(painel, cartao, 'complementar', e.target.checked)}
          />
          Em Métricas complementares
        </label>
      </div>
      <p id={ajuda} className="text-sm text-texto-2" data-estado={cartao.id}>
        {fraseDoEstado(habilitada, complementar)}
      </p>
    </li>
  )
}

/** Lugar de fábrica da métrica: o grupo do catálogo (principal fica no painel). */
const lugarDoCatalogo = (c: CartaoCatalogo): Lugar =>
  c.grupo === 'complementar' ? 'complementares' : 'painel'

const cartoesEditaveis = (painel: PainelComCartoes) =>
  cartoesDoPainel(painel).filter((c) => c.grupo !== 'percepcao')

function Painel({ painel, edicao }: { painel: PainelComCartoes; edicao: Edicao }) {
  const l = useLugarOuPadrao(painel)
  const todos = cartoesEditaveis(painel)
  const desabilitadas = todos.filter((c) => l.desabilitadaParaTodos(c.id))
  const habilitadas = todos.length - desabilitadas.length
  const complementares = todos.filter(
    (c) => !l.desabilitadaParaTodos(c.id) && l.lugar(c.id) === 'complementares',
  ).length
  const nucleo = todos.filter((c) => c.grupo === 'nucleo')
  const nucleoOff = nucleo.filter((c) => l.desabilitadaParaTodos(c.id)).length
  const titulo = `exibicao-${painel}-titulo`
  const aberto =
    desabilitadas.length > 0 ||
    todos.some((c) => l.lugar(c.id) !== lugarDoCatalogo(c) || edicao.mudou(painel, c))
  return (
    <section aria-labelledby={titulo} data-testid={`exibicao-${painel}`}>
      <h3 id={titulo} className="text-base font-bold">
        {ROTULO_PAINEL[painel]}
      </h3>
      <p className="text-sm text-texto-2" data-testid={`exibicao-contador-${painel}`}>
        {habilitadas} {plural(habilitadas, 'habilitada', 'habilitadas')} de {todos.length} ·{' '}
        {habilitadas - complementares} no painel · {complementares} em Métricas complementares ·{' '}
        {desabilitadas.length} {plural(desabilitadas.length, 'desabilitada', 'desabilitadas')}
      </p>
      {nucleoOff > 0 && (
        <p
          className="flex items-center gap-2 text-sm text-alerta"
          data-testid={`exibicao-nucleo-${painel}`}
        >
          <Icone nome="alerta" /> {nucleoOff} de {nucleo.length}{' '}
          {plural(nucleo.length, 'métrica principal', 'métricas principais')}{' '}
          {plural(nucleoOff, 'desabilitada', 'desabilitadas')} para todos.
        </p>
      )}
      <details open={aberto} data-testid={`exibicao-detalhes-${painel}`}>
        <summary className="cursor-pointer text-sm font-semibold">
          Ver as {todos.length} métricas deste painel
        </summary>
        <ul className="m-0 list-none p-0">
          {todos.map((c) => (
            <Linha key={c.id} painel={painel} cartao={c} edicao={edicao} />
          ))}
        </ul>
      </details>
    </section>
  )
}

/**
 * Corpo do `PUT /exibicao`: a marcação vigente com os painéis da tela trocados pelo que está nos controles.
 * O lugar só é escrito onde difere do catálogo; painéis fora da tela seguem como estão.
 */
export function montarCorpo(
  marcacao: MarcacaoExibicao,
  paineis: readonly PainelComCartoes[],
  valorDe: (painel: PainelComCartoes, cartao: CartaoCatalogo) => Controles,
): CorpoMarcacaoExibicao {
  const naTela = new Set<string>(paineis)
  const mantidos = Object.entries(marcacao.paineis).filter(([painel]) => !naTela.has(painel))
  const daTela = paineis.flatMap((painel) => {
    const lugar: Record<string, Lugar> = {}
    const desabilitar: string[] = []
    for (const c of cartoesEditaveis(painel)) {
      const v = valorDe(painel, c)
      if (!v.habilitada) desabilitar.push(c.id)
      const escolhido: Lugar = v.complementar ? 'complementares' : 'painel'
      if (escolhido !== lugarDoCatalogo(c)) lugar[c.id] = escolhido
    }
    return desabilitar.length > 0 || Object.keys(lugar).length > 0
      ? [[painel, { lugar, desabilitar }] as const]
      : []
  })
  return { revisao: marcacao.revisao, paineis: Object.fromEntries([...mantidos, ...daTela]) }
}

type Gravacao = { fase: 'ocioso' | 'salvando' | 'salvo' } | { fase: 'erro'; mensagem: string }

/** Texto de cada falha, sem jargão: diz o que aconteceu e o que a pessoa faz. */
function mensagemDoErro(e: unknown, telaAtualizada: boolean): string {
  if (e instanceof ErroApi) {
    if (e.status === 409)
      return telaAtualizada
        ? 'Outra pessoa mudou estas escolhas enquanto você editava. A tela já mostra o que vale agora; confira suas mudanças e salve de novo.'
        : 'Outra pessoa mudou estas escolhas enquanto você editava, e não foi possível atualizar a tela agora. Ela ainda pode mostrar o que valia antes. Tente salvar de novo; se repetir, recarregue a página.'
    if (e.status === 429) return 'Muitas gravações seguidas. Espere um pouco e tente de novo.'
    if (e.status === 400)
      return 'A gravação foi recusada porque as escolhas não são válidas. Confira as escolhas e tente salvar de novo. Nada mudou para os outros.'
    if (e.status === 403) return 'Você não tem permissão para gravar. Nada mudou para os outros.'
  }
  return 'Não foi possível salvar agora. Nada mudou para os outros. Tente de novo.'
}

/**
 * Marcação de exibição para todos (lugar e habilitada), editável (F8b do 122). Sem senha nem código, pela decisão do
 * dono de 29/11 10:26. As mudanças ficam num rascunho; "Salvar para todos" grava os dois controles pelo
 * `PUT /exibicao` e a tela relê o `GET /exibicao`. Os painéis só mudam para os outros depois de gravar.
 */
export function ExibicaoParaTodos({ paineis }: { paineis: readonly PainelComCartoes[] }) {
  const { estado, marcacao, gravar, recarregar } = useExibicaoOuPadrao()
  const [rascunho, setRascunho] = useState<Rascunho>({})
  const [gravacao, setGravacao] = useState<Gravacao>({ fase: 'ocioso' })

  const vigente = (painel: PainelComCartoes, c: CartaoCatalogo): Controles => {
    const m = marcacao.paineis[painel]
    const lugar = m?.lugar[c.id] ?? lugarDoCatalogo(c)
    return {
      habilitada: !(m?.desabilitar ?? []).includes(c.id),
      complementar: lugar === 'complementares',
    }
  }
  const valorDe: Edicao['valorDe'] = (painel, c) => ({
    ...vigente(painel, c),
    ...rascunho[chaveDe(painel, c.id)],
  })
  const mudou: Edicao['mudou'] = (painel, c) => {
    const r = rascunho[chaveDe(painel, c.id)]
    const v = vigente(painel, c)
    return !!r && CAMPOS.some((k) => r[k] !== undefined && r[k] !== v[k])
  }
  const mudancas = paineis.flatMap((p) => cartoesEditaveis(p).filter((c) => mudou(p, c)))
  const salvando = gravacao.fase === 'salvando'

  const alterar: Edicao['alterar'] = (painel, c, campo, valor) => {
    const chave = chaveDe(painel, c.id)
    const igualAoVigente = valor === vigente(painel, c)[campo]
    setRascunho((r) => {
      const { [chave]: antigo, ...resto } = r
      const { [campo]: _campo, ...outros } = antigo ?? {}
      const novo: Partial<Controles> = igualAoVigente ? outros : { ...outros, [campo]: valor }
      return Object.keys(novo).length === 0 ? resto : { ...resto, [chave]: novo }
    })
    if (gravacao.fase === 'salvo') setGravacao({ fase: 'ocioso' })
  }

  const salvar = async () => {
    if (mudancas.length === 0 || salvando) return
    setGravacao({ fase: 'salvando' })
    try {
      await gravar(montarCorpo(marcacao, paineis, valorDe))
      setRascunho({})
      setGravacao({ fase: 'salvo' })
    } catch (e) {
      const atualizada = e instanceof ErroApi && e.status === 409 ? await recarregar() : false
      setGravacao({ fase: 'erro', mensagem: mensagemDoErro(e, atualizada) })
    }
  }

  // Aviso da P3: o rascunho tira métricas principais do painel de todos.
  const avisosNucleo = paineis.flatMap((p) => {
    const nucleo = cartoesEditaveis(p).filter((c) => c.grupo === 'nucleo')
    const off = nucleo.filter((c) => !valorDe(p, c).habilitada).length
    return off > 0 && nucleo.some((c) => mudou(p, c))
      ? [{ painel: p, off, total: nucleo.length }]
      : []
  })

  const edicao: Edicao = { valorDe, mudou, alterar, parada: salvando }
  return (
    <section
      aria-labelledby="exibicao-todos-titulo"
      className="rounded-lg border border-borda bg-superficie p-4"
      data-testid="exibicao-para-todos"
    >
      <h2 id="exibicao-todos-titulo" className="text-lg font-bold">
        Como as métricas aparecem para todos
      </h2>
      <p className="text-sm text-texto-2" data-testid="exibicao-aviso-todos">
        Estas duas escolhas valem para todos que abrem o painel, não só para você. Marque o que fica
        habilitado e o que vai para Métricas complementares, e depois use Salvar para todos. Quem
        desabilitar uma métrica não a apaga: ela segue nas exportações, no Resumo e em Pede atenção.
      </p>
      {estado === 'aguardando' ? (
        <div role="status" aria-busy="true" data-testid="exibicao-carregando">
          <span className="sr-only">Carregando como as métricas aparecem…</span>
          <div className="h-32 animate-pulse rounded-lg bg-superficie-2 motion-reduce:animate-none" />
        </div>
      ) : (
        <>
          <div className="mt-2 flex flex-col gap-4">
            {paineis.map((p) => (
              <Painel key={p} painel={p} edicao={edicao} />
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2" data-testid="exibicao-salvar">
            {avisosNucleo.map(({ painel, off, total }) => (
              <p
                key={painel}
                className="flex items-center gap-2 text-sm text-alerta"
                data-testid={`exibicao-aviso-nucleo-${painel}`}
              >
                <Icone nome="alerta" /> Ao salvar, {off} de {total}{' '}
                {plural(total, 'métrica principal', 'métricas principais')} de{' '}
                {ROTULO_PAINEL[painel]} {plural(off, 'fica desabilitada', 'ficam desabilitadas')}{' '}
                para todos.
              </p>
            ))}
            <p className="text-sm text-texto-2" data-testid="exibicao-mudancas">
              {mudancas.length === 0
                ? 'Nenhuma mudança para salvar.'
                : `${mudancas.length} ${plural(mudancas.length, 'métrica mudou', 'métricas mudaram')} e ${plural(mudancas.length, 'ainda não foi gravada', 'ainda não foram gravadas')}. Ao salvar, vale para todos.`}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Botao
                variante="primario"
                disabled={mudancas.length === 0 || salvando}
                aria-busy={salvando}
                onClick={() => void salvar()}
              >
                {salvando ? 'Salvando…' : 'Salvar para todos'}
              </Botao>
              <Botao
                disabled={mudancas.length === 0 || salvando}
                onClick={() => {
                  setRascunho({})
                  setGravacao({ fase: 'ocioso' })
                }}
              >
                Descartar mudanças
              </Botao>
            </div>
            <div role="status" data-testid="exibicao-resultado">
              {salvando && <p className="text-sm">Salvando…</p>}
              {gravacao.fase === 'salvo' && (
                <p className="text-sm">
                  Salvo. Todos veem estas escolhas na próxima vez que abrirem o painel.
                </p>
              )}
            </div>
            {gravacao.fase === 'erro' && (
              <p role="alert" className="flex items-center gap-2 text-sm text-alerta">
                <Icone nome="alerta" /> {gravacao.mensagem}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  )
}
