import { Dialog } from 'radix-ui'
import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  PAINEIS_COM_CARTOES,
  ROTULO_PAINEL,
  cartoesDoPainel,
  type PainelComCartoes,
} from '@metricas-dspd/contratos'
import { nomeComCodigo } from '@/content/termos'
import { Botao } from '@/components/ui/Botao'
import { Icone } from '@/components/ui/Icone'
import { useLugarOuPadrao } from '@/features/exibicao'
import { plural } from '@/lib/formatar'
import { usePreferencias } from './ProvedorPreferencias'
import { ExibicaoParaTodos } from './ExibicaoParaTodos'
import { rotuloDesfazer } from './rotuloDesfazer'

function GrupoPainel({ painel }: { painel: PainelComCartoes }) {
  const prefs = usePreferencias()
  const todos = cartoesDoPainel(painel)
  const cartoes = todos.filter((c) => c.grupo === 'nucleo')
  const complementares = todos.filter((c) => c.grupo === 'complementar')
  const ocultos = prefs.ocultosSalvos(painel)
  const percepcao = todos.filter((c) => c.grupo === 'percepcao')
  // F7b do 122: os contadores seguem o lugar efetivo e a habilitada (a marcação para todos), não o grupo do catálogo.
  const l = useLugarOuPadrao(painel)
  const noPainel = todos.filter((c) => c.grupo !== 'percepcao' && l.lugar(c.id) === 'painel')
  const emMais = todos.filter((c) => c.grupo !== 'percepcao' && l.lugar(c.id) === 'complementares')
  const desabilitadas = todos.filter((c) => l.desabilitadaParaTodos(c.id))
  const aparece = (c: { id: string }) => !ocultos.includes(c.id) && !l.desabilitadaParaTodos(c.id)
  const secoes = [...new Set(cartoes.map((c) => c.secao))]
  const grupos = [
    ...secoes.map((s) => {
      const doGrupo = cartoes.filter((c) => c.secao === s)
      return { chave: s, titulo: doGrupo[0]?.secaoTitulo, cartoes: doGrupo }
    }),
    { chave: 'complementares', titulo: 'Complementares', cartoes: complementares },
    ...(percepcao.length > 0
      ? [{ chave: 'percepcao', titulo: 'Percepção de valor (pesquisa)', cartoes: percepcao }]
      : []),
  ]
  return (
    <fieldset
      className="m-0 min-w-0 rounded-lg border border-borda bg-superficie p-4"
      data-testid={`grupo-${painel}`}
    >
      <legend className="px-1 text-lg font-bold">{ROTULO_PAINEL[painel]}</legend>
      <p className="text-sm text-texto-2" data-testid={`contador-${painel}`}>
        {noPainel.filter(aparece).length} de {noPainel.length} no painel e{' '}
        {emMais.filter(aparece).length} de {emMais.length} em Mais métricas visíveis
        {percepcao.length > 0 &&
          ` · ${percepcao.filter((c) => !ocultos.includes(c.id)).length} de ${percepcao.length} da pesquisa de percepção`}
        {desabilitadas.length > 0 &&
          ` · ${desabilitadas.length} ${plural(desabilitadas.length, 'desabilitada', 'desabilitadas')} para todos (${desabilitadas.filter((c) => c.grupo === 'nucleo').length} de ${cartoes.length} métricas principais)`}
      </p>
      <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2">
        {grupos.map((g) => {
          return (
            <div key={g.chave} role="group" aria-label={g.titulo}>
              <p className="text-sm font-semibold">{g.titulo}</p>
              <ul className="m-0 list-none p-0">
                {g.cartoes.map((c) => (
                  <li key={c.id}>
                    <label className="alvo flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-superficie-2">
                      <input
                        type="checkbox"
                        className="size-4 accent-[var(--acento)]"
                        checked={!ocultos.includes(c.id)}
                        onChange={(e) =>
                          prefs.definirSalvos(
                            painel,
                            e.target.checked
                              ? ocultos.filter((x) => x !== c.id)
                              : [...ocultos, c.id],
                          )
                        }
                      />
                      <span>
                        <strong>{c.rotulo}</strong> ({c.codigo})
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Marcadores das métricas ocultas: mostrar (padrão) ou esconder; a faixa do topo do painel continua contando. */
function MarcadoresOcultas() {
  const { marcadoresOcultas, definirMarcadoresOcultas } = usePreferencias()
  const opcoes = [
    { valor: 'mostrar', rotulo: 'Mostrar marcadores', padrao: true },
    { valor: 'esconder', rotulo: 'Esconder marcadores', padrao: false },
  ] as const
  return (
    <fieldset
      className="m-0 min-w-0 rounded-lg border border-borda bg-superficie p-4"
      data-testid="opcao-marcadores-ocultas"
    >
      <legend className="px-1 text-base font-bold">Marcadores de métricas ocultas</legend>
      <p id="marcadores-ocultas-ajuda" className="text-sm text-texto-2">
        Com "Esconder marcadores", uma métrica oculta não deixa marca no painel e as outras ocupam o
        lugar dela. A linha no topo do painel continua dizendo quantas estão ocultas e deixa
        mostrá-las de novo.
      </p>
      <div className="mt-2 flex flex-wrap gap-4">
        {opcoes.map((o) => (
          <label key={o.valor} className="alvo flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="radio"
              name="marcadores-ocultas"
              value={o.valor}
              className="size-4 accent-[var(--acento)]"
              aria-describedby="marcadores-ocultas-ajuda"
              checked={marcadoresOcultas === o.valor}
              onChange={() => definirMarcadoresOcultas(o.valor)}
            />
            {o.padrao ? `${o.rotulo} (padrão)` : o.rotulo}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function RestaurarPadrao({
  ocultos,
  gatilho,
}: {
  ocultos: readonly string[]
  gatilho: RefObject<HTMLButtonElement | null>
}) {
  const { restaurarPadrao, marcadoresOcultas } = usePreferencias()
  const [aberto, setAberto] = useState(false)
  // P-112-RESTAURAR (10a): com só os marcadores escondidos, o padrão segue ativo e volta a mostrá-los.
  const nadaARestaurar = ocultos.length === 0 && marcadoresOcultas !== 'esconder'
  return (
    <Dialog.Root open={aberto} onOpenChange={setAberto}>
      <Dialog.Trigger asChild>
        <Botao
          ref={gatilho}
          disabled={nadaARestaurar}
          aria-describedby={nadaARestaurar ? 'restaurar-nada-oculto' : undefined}
        >
          Restaurar padrão
        </Botao>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-[min(28rem,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-borda-controle bg-superficie p-4 shadow-xl"
          onCloseAutoFocus={(e) => {
            // O gatilho fica desabilitado (nada mais oculto): o foco vai ao Desfazer, não se perde.
            const desfazer = document.querySelector<HTMLElement>('[data-desfazer-restaurar]')
            if (desfazer) {
              e.preventDefault()
              desfazer.focus()
            }
          }}
        >
          <Dialog.Title className="text-lg font-bold">Restaurar o padrão?</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm">
            {ocultos.length > 0 &&
              `${ocultos.length === 1 ? 'A métrica oculta' : `As ${ocultos.length} métricas ocultas`} (${ocultos.join(', ')}) ${ocultos.length === 1 ? 'volta' : 'voltam'} a aparecer em todos os painéis e a seção "Mais métricas deste painel" volta a abrir. `}
            {marcadoresOcultas === 'esconder' &&
              (ocultos.length > 0
                ? 'Os marcadores das métricas ocultas também voltam a ser mostrados. '
                : 'Os marcadores das métricas ocultas voltam a ser mostrados. ')}
            Você pode desfazer logo depois, sem prazo, pelo botão que aparece nesta tela.
          </Dialog.Description>
          <div className="mt-4 flex justify-end gap-2">
            <Dialog.Close asChild>
              <Botao>Cancelar</Botao>
            </Dialog.Close>
            <Botao
              variante="primario"
              onClick={() => {
                restaurarPadrao()
                setAberto(false)
              }}
            >
              Restaurar
            </Botao>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** `/preferencias`: o padrão pessoal de métricas visíveis, por painel. Aplica na hora, sem botão Salvar. */
/** Na tela, a visão Sustentação vem logo depois do Operacional (a ordem dos dados não muda). */
const ORDEM_NA_TELA = [
  'operacional',
  'sustentacao',
  ...PAINEIS_COM_CARTOES.filter((p) => p !== 'operacional' && p !== 'sustentacao'),
] as const

export default function PreferenciasPage() {
  const prefs = usePreferencias()
  const codigosOcultos = PAINEIS_COM_CARTOES.flatMap((p) =>
    cartoesDoPainel(p)
      .filter((c) => prefs.ocultosSalvos(p).includes(c.id))
      .map((c) => nomeComCodigo(c.rotulo, c.codigo)),
  )
  const gatilho = useRef<HTMLButtonElement>(null)
  const focarGatilho = useRef(false)
  const [anuncioDesfeito, setAnuncioDesfeito] = useState('')
  const desfazerClicado = useRef(false)
  const podiaDesfazer = useRef(false)
  // O Desfazer some por edição (não pelo clique): o leitor de tela é avisado do sumiço.
  useEffect(() => {
    if (podiaDesfazer.current && !prefs.podeDesfazerRestaurar && !desfazerClicado.current) {
      setAnuncioDesfeito('O botão Desfazer saiu porque você mudou suas preferências.')
    }
    if (!prefs.podeDesfazerRestaurar) desfazerClicado.current = false
    podiaDesfazer.current = prefs.podeDesfazerRestaurar
  }, [prefs.podeDesfazerRestaurar])
  // Depois do Desfazer o botão some: o foco vai ao "Restaurar padrão", já habilitado (WCAG 2.4.3).
  useEffect(() => {
    if (!focarGatilho.current || prefs.podeDesfazerRestaurar) return
    focarGatilho.current = false
    gatilho.current?.focus()
  })
  return (
    <div className="flex flex-col gap-4">
      <h1 tabIndex={-1} data-foco-rota className="text-2xl font-bold">
        Preferências de métricas
      </h1>
      <p className="text-sm text-texto-2">
        Duas coisas valem nesta tela. Como as métricas aparecem para todos está logo abaixo e você
        pode mudar; ao salvar, vale para todos. O que você oculta vale só nesta visita. Na próxima,
        tudo aparece de novo. Ninguém vê o que você oculta e isso não entra em nenhum cálculo.
      </p>
      <p className="text-sm text-texto-2" data-testid="ajuda-oculta-x-desabilitada">
        Oculta por você: só você deixou de ver, e volta quando quiser. Desabilitada para todos:
        ninguém vê no painel; você pode mostrar só nesta visita, até recarregar a página.
      </p>
      {!prefs.pronto ? (
        <div role="status" aria-busy="true" data-testid="preferencias-carregando">
          <span className="sr-only">Carregando suas preferências…</span>
          <div className="h-64 animate-pulse rounded-lg bg-superficie-2 motion-reduce:animate-none" />
        </div>
      ) : (
        <>
          {/* Antes dos grupos: numa página longa (um grupo por painel) o item ficava no fim, difícil de achar (UX A1 do K-445). */}
          <MarcadoresOcultas />
          <ExibicaoParaTodos paineis={ORDEM_NA_TELA} />
          <h2 className="text-lg font-bold">Suas escolhas pessoais (provisórias)</h2>
          {ORDEM_NA_TELA.map((p) => (
            <GrupoPainel key={p} painel={p} />
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <RestaurarPadrao ocultos={codigosOcultos} gatilho={gatilho} />
            {codigosOcultos.length === 0 && (
              <span id="restaurar-nada-oculto" className="text-sm text-texto-2">
                Nada oculto nesta visita.
              </span>
            )}
            {prefs.podeDesfazerRestaurar && (
              <Botao
                data-desfazer-restaurar
                onClick={() => {
                  desfazerClicado.current = true
                  setAnuncioDesfeito(
                    prefs.codigosRestaurados.length === 0
                      ? 'Os marcadores voltaram a ficar escondidos.'
                      : `Voltaram a ficar ocultas: ${prefs.codigosRestaurados.join(', ')}.`,
                  )
                  focarGatilho.current = true
                  prefs.desfazerRestaurarPadrao()
                }}
              >
                {rotuloDesfazer(prefs.codigosRestaurados)}
              </Botao>
            )}
            {/* Região permanente: o texto entra e o leitor de tela anuncia (CA-2). */}
            <div role="status">
              {prefs.podeDesfazerRestaurar ? (
                <p className="sr-only">Padrão restaurado. O botão Desfazer segue nesta tela.</p>
              ) : (
                <p className="sr-only">{anuncioDesfeito}</p>
              )}
            </div>
            {prefs.estadoSalvar === 'erro' && (
              <p role="alert" className="flex items-center gap-2 text-sm text-alerta">
                <Icone nome="alerta" /> Não foi possível guardar sua escolha de marcadores. Ela vale
                nesta tela, mas pode não continuar na próxima visita.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export const handle = { titulo: 'Preferências de métricas' }
