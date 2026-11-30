import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Secao, usePreferenciasPainel, type PreferenciasPainel } from '@/components/ui'
import { useLugarOuPadrao } from '@/features/exibicao'
import { MarcadorDesabilitada } from '@/features/preferencias/MarcadorDesabilitada'
import { fmtInteiro, plural } from '@/lib/formatar'

/**
 * Seção recolhida "Mais métricas deste painel" (ideação, alternativa A). `<details>` fechado por padrão:
 * os cartões só são montados, e só então consultam dados, quando a pessoa abre (carga sob demanda).
 * Abrir e fechar é estado da visita, não preferência. Complementares não geram alerta e não têm meta própria.
 */
export function MaisMetricas({
  fonte,
  renderizar,
}: {
  fonte: 'BusinessMap' | 'Acelerato'
  renderizar: (id: string) => ReactNode
}) {
  const p = usePreferenciasPainel()
  return p ? <Conteudo p={p} fonte={fonte} renderizar={renderizar} /> : null
}

/** O Operacional (e a Sustentação, que é uma visão dele) fala em "visão"; os outros níveis, em "painel". */
const escopo = (painel: PreferenciasPainel['painel']): string =>
  painel === 'operacional' || painel === 'sustentacao' ? 'desta visão' : 'deste painel'

function Conteudo({
  p,
  fonte,
  renderizar,
}: {
  p: PreferenciasPainel
  fonte: 'BusinessMap' | 'Acelerato'
  renderizar: (id: string) => ReactNode
}) {
  const l = useLugarOuPadrao(p.painel)
  const alvo = p.alvoComplementar
  const { secaoAberta: aberta, alvoAtendido } = p
  const { hash } = useLocation()
  const abrirSecao = useRef(p.definirSecaoAberta)
  useEffect(() => {
    abrirSecao.current = p.definirSecaoAberta
  })
  // Link direto `#mais-metricas` (K-698): a âncora leva à seção e ela abre ao chegar, como `#compl-*` e os ids dos cartões.
  // Só o hash dispara: fechar a seção depois não a reabre.
  useEffect(() => {
    if (hash.toLowerCase() === '#mais-metricas') abrirSecao.current(true)
  }, [hash])
  useEffect(() => {
    if (!aberta || !alvo) return
    const el = document.getElementById(alvo)
    el?.scrollIntoView({ block: 'start' })
    el?.querySelector<HTMLElement>('[data-cartao-titulo]')?.focus()
    alvoAtendido()
  }, [aberta, alvo, alvoAtendido])

  // O lugar efetivo decide (P4 = 4a, nos dois sentidos): o núcleo posto aqui entra, a complementar posta no painel sai.
  // Enquanto a marcação não resolve, nada é decidido nem montado. A percepção tem seção própria, fora daqui.
  const noLugar = p.cartoes.filter(
    (c) => c.grupo !== 'percepcao' && l.lugar(c.id) === 'complementares',
  )
  if (!l.resolvida || noLugar.length === 0) return null
  const doPainel = noLugar.filter((c) => !p.estaOculto(c.id))
  const visiveis = doPainel.filter((c) => l.habilitada(c.id))
  const desabilitadas =
    p.marcadoresVisiveis === false ? [] : doPainel.filter((c) => !l.habilitada(c.id))
  if (visiveis.length === 0 && desabilitadas.length === 0) {
    // Nunca some sem aviso: a pessoa ocultou tudo e precisa saber que a seção existe.
    const todas = noLugar.filter((c) => !l.habilitada(c.id))
    const pessoa = noLugar.length - todas.length
    return (
      <p className="text-sm text-texto-2" data-testid="mais-metricas-ocultas">
        {pessoa > 0 &&
          `${fmtInteiro(pessoa)} ${plural(pessoa, 'complementar oculta', 'complementares ocultas')} pelas suas preferências. `}
        {todas.length > 0 &&
          `${fmtInteiro(todas.length)} ${plural(todas.length, 'desabilitada', 'desabilitadas')} para todos.`}
      </p>
    )
  }
  const secoes = [...new Map([...visiveis, ...desabilitadas].map((c) => [c.secao, c.secaoTitulo]))]
  return (
    <details
      open={aberta}
      onToggle={(e) => p.definirSecaoAberta(e.currentTarget.open)}
      className="rounded-lg border border-borda bg-superficie"
      data-testid="mais-metricas"
      id="mais-metricas"
    >
      <summary className="alvo scroll-mt-72 cursor-pointer px-4 py-3 text-base font-bold">
        Mais métricas {escopo(p.painel)} · {fmtInteiro(visiveis.length)}{' '}
        {plural(visiveis.length, 'complementar', 'complementares')}
      </summary>
      {aberta && (
        <div className="flex flex-col gap-4 px-4 pb-4">
          <p className="text-sm text-texto-2">
            Aprofundam as perguntas do núcleo. Não entram em "Pede atenção" e não têm meta própria.
            Fonte: {fonte}.
          </p>
          {secoes.map(([id, titulo]) => (
            <Secao key={id} id={`compl-${id}`} titulo={titulo}>
              {doPainel
                .filter((c) => c.secao === id)
                .map((c) =>
                  l.habilitada(c.id) ? (
                    renderizar(c.id)
                  ) : p.marcadoresVisiveis === false ? null : (
                    <MarcadorDesabilitada
                      key={c.id}
                      codigo={c.codigo}
                      rotulo={c.rotulo}
                      onMostrar={() => l.mostrarNestaVisita(c.id)}
                    />
                  ),
                )}
            </Secao>
          ))}
        </div>
      )}
    </details>
  )
}
