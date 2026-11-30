import { Link, useLocation } from 'react-router'
import { AvisosCriterioOcultas } from './AvisosCriterioOcultas'
import { focarQuandoAparecer } from './MarcadorDesabilitada'
import { MostrarTodas } from './MostrarTodas'
import { nomeComCodigo } from '@/content/termos'
import { Botao } from '@/components/ui/Botao'
import { Icone } from '@/components/ui/Icone'
import { usePreferenciasPainel, type PreferenciasPainel } from '@/components/ui/PreferenciasPainel'
import { fmtData, plural } from '@/lib/formatar'

/** As duas faixas do topo: o que está desabilitado para todos (F7b do 122) e o que a pessoa ocultou (CA-6). */
export function FaixaOcultas() {
  const p = usePreferenciasPainel()
  if (!p) return null
  return (
    <>
      <FaixaDesabilitadas p={p} />
      <FaixaDaPessoa p={p} />
    </>
  )
}

/**
 * F7b do 122 (P3 = 3a, P-122-S1 = a): quantas métricas estão desabilitadas para todos neste painel, quantas delas são do
 * núcleo e desde quando. Fica na tela com os marcadores escondidos: é a marca de que alguém tirou métricas da tela de
 * todos. Textos provisórios, a UX revisa.
 */
function FaixaDesabilitadas({ p }: { p: PreferenciasPainel }) {
  if (p.desabilitadas.length === 0) return null
  const n = p.desabilitadas.length
  const totalNucleo = p.cartoes.filter((c) => c.grupo === 'nucleo').length
  // UX A1 a A4: título em negrito, região nomeada (separa da faixa da pessoa), nomes em lista e a frase de que não é falha.
  return (
    <section
      aria-label="Desabilitadas para todos"
      className="flex flex-col gap-2 rounded-md border border-borda bg-superficie-2 p-3 text-sm"
      data-testid="faixa-desabilitadas"
    >
      <p className="flex flex-wrap items-center gap-x-2">
        <Icone nome="info" />
        <strong>Desabilitadas para todos</strong>
        <span>
          {p.desabilitadasDesde ? ` desde ${fmtData(p.desabilitadasDesde)}` : ''}: {n}{' '}
          {plural(n, 'métrica', 'métricas')}.
        </span>
      </p>
      <ul className="m-0 list-disc pl-8">
        {p.desabilitadas.map((c) => (
          <li key={c.id}>{nomeComCodigo(c.rotulo, c.codigo)}</li>
        ))}
      </ul>
      {p.desabilitadasNucleo > 0 && (
        <p className="text-texto-2" data-testid="faixa-desabilitadas-nucleo">
          {p.desabilitadasNucleo} de {totalNucleo} métricas principais desabilitadas
        </p>
      )}
      <p className="text-texto-2">Quem administra o painel as desligou; não é uma falha.</p>
    </section>
  )
}

/**
 * Aviso no destino de um link direto (`#o2`, o do "Pede atenção") para uma métrica desabilitada para todos: não depende
 * da preferência de marcadores, para o link nunca cair no vazio. Some quando a pessoa a abre nesta visita.
 */
export function AvisoDestinoDesabilitada() {
  const p = usePreferenciasPainel()
  const { hash } = useLocation()
  const id = hash.slice(1).toLowerCase()
  const c = p?.cartoes.find((x) => x.id === id)
  if (!p || !c || !p.desabilitadaParaTodos(id) || p.habilitada(id)) return null
  const nome = nomeComCodigo(c.rotulo, c.codigo)
  return (
    <p
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-borda bg-superficie-2 p-3 text-sm"
      data-testid="aviso-destino-desabilitada"
    >
      <Icone nome="info" />
      <span>
        {nome} está desabilitada para todos
        {p.desabilitadasDesde ? ` desde ${fmtData(p.desabilitadasDesde)}` : ''} e não aparece no
        painel. Isso não é um erro.
      </span>
      <button
        type="button"
        className="alvo rounded text-acento underline [@media(any-pointer:coarse)]:min-h-11"
        aria-label={`Mostrar nesta visita: ${nome}`}
        onClick={() => {
          p.mostrarDesabilitada(c.id)
          focarQuandoAparecer(c.id)
        }}
      >
        Mostrar nesta visita
      </button>
    </p>
  )
}

/** Faixa sempre visível com N>0: quantas e quais métricas estão ocultas, e como voltar (CA-6). */
function FaixaDaPessoa({ p }: { p: PreferenciasPainel }) {
  if (p.ocultos.size === 0) return null
  const ocultas = p.cartoes.filter((c) => p.ocultos.has(c.id))
  // Com os marcadores escondidos a faixa é a única marca na tela: traz o nome (UX A4 do K-445) e diz por que não há marcador.
  const escondidos = p.marcadoresVisiveis === false
  // B-122-2: "N de M" conta o painel; com algo de "Mais métricas" fora, a faixa diz os dois lugares, para não contradizer
  // "N ocultas". F7b: os dois contadores seguem o lugar efetivo e a habilitada, não o grupo do catálogo.
  const complementarOculta = p.complementaresVisiveis < p.complementaresTotal
  const ids = ocultas.map((c) => nomeComCodigo(c.rotulo, c.codigo))
  return (
    <>
      <div
        className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-borda bg-superficie-2 p-3 text-sm"
        data-testid="faixa-ocultas"
      >
        <Icone nome="info" />
        <span>
          {p.ocultos.size} {p.ocultos.size === 1 ? 'métrica oculta' : 'métricas ocultas'} por você:{' '}
          {ids.join(', ')}
        </span>
        <span className="text-texto-2" data-testid="faixa-visiveis">
          {complementarOculta
            ? `${p.visiveis} de ${p.total} no painel e ${p.complementaresVisiveis} de ${p.complementaresTotal} em Mais métricas visíveis`
            : `${p.visiveis} de ${p.total} no painel visíveis`}
        </span>
        {escondidos && (
          <span className="text-texto-2">
            Os marcadores estão escondidos nas{' '}
            <Link to="/preferencias" className="text-acento underline">
              Preferências
            </Link>
            .
          </span>
        )}
        <MostrarTodas />
        <Botao onClick={p.usarMinhas}>Usar minhas preferências</Botao>
      </div>
      <AvisosCriterioOcultas p={p} />
    </>
  )
}
