import { useId, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { useCalibracaoPronta, useEmCalibracao } from './Calibracao'
import { Icone } from './Icone'
import { TermoDica } from './TermoDica'
import { CATALOGO } from '@/content/catalogo-metricas'
import { nomeComCodigo } from '@/content/termos'
import { usePreferenciasPainel } from './PreferenciasPainel'
import { useCartoesSemDadoReal } from './SemDadoRealRegistro'

export interface ItemAtencao {
  id: string
  texto: string
  /** Âncora do cartão na mesma página (`#o2`) ou rota (`/operacional#o2`). */
  para: string
  /** Código do cartão para o rótulo do link ("Ver Idade do trabalho em progresso (O2)"); padrão: o `id` em maiúsculas. */
  codigo?: string
  /** Nome da métrica, antes do código; padrão: o nome do catálogo para o código (K-533). */
  nome?: string
  rotuloLink?: string
  /** Texto do botão "mostrar nesta visita" da métrica oculta; padrão: "Mostrar {nome} ({código}) nesta visita". */
  rotuloMostrar?: string
  /** Id do termo em `content/termos.ts` citado na frase: dica ao lado, fora do link (CA-11). */
  termo?: string
  /** K-663: o servidor marcou que alguma classe contada tem de 1 a 19 itens; o item mostra o selo "Amostra pequena" (nunca decidido aqui). */
  amostraPequena?: boolean
}

/** Selo curto do item da faixa com amostra pequena: texto sempre visível, com a mesma frase do selo dos cartões. */
function SeloItem({ id }: { id: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded border border-atencao bg-atencao-fundo px-1.5 text-xs font-medium text-atencao"
      data-testid={`atencao-amostra-pequena-${id}`}
    >
      <Icone nome="alerta" className="size-3.5" /> Amostra pequena. Use com cuidado.
    </span>
  )
}

/** Etiqueta do item cujo cartão está desabilitado para todos (P2 = 2b): o alerta fica, o cartão não aparece na tela. */
function TagDesabilitada({ id }: { id: string }) {
  return (
    <span
      className="rounded border border-borda-controle px-1.5 text-xs font-semibold"
      data-testid={`atencao-desabilitada-${id}`}
    >
      desabilitada para todos
      <span className="sr-only">: o cartão não aparece no painel</span>
    </span>
  )
}

/** Nome e código do item para os rótulos: o nome vem antes do código (K-533). */
function nomeDoItem(i: ItemAtencao): string {
  const codigo = i.codigo ?? i.id.toUpperCase()
  return nomeComCodigo(i.nome ?? CATALOGO.find((e) => e.id === codigo)?.nome, codigo)
}

/** Títulos da faixa por painel (spec 7.3): Visão geral e Operacional "hoje", Tático e Sustentação "na semana", Estratégico "agora". */
export const TITULOS_FAIXA = {
  hoje: 'Pede atenção hoje',
  semana: 'Pede atenção na semana',
  agora: 'Pede atenção agora',
} as const

export type EstadoFaixa = 'ok' | 'carregando' | 'erro' | 'sem-dado-real' | 'parcial'

/** Combina as consultas que alimentam a faixa: erro vence carregando, que vence ok; todas sem dado real = `sem-dado-real`; parte sem dado real = `parcial` (os alertas das demais aparecem, mas nunca "Nada pede atenção"). */
export function estadoFaixa(qs: readonly { estado: string; recarregar?: () => void }[]): {
  estado: EstadoFaixa
  recarregar: () => void
} {
  const estado = qs.some((q) => q.estado === 'erro')
    ? 'erro'
    : qs.some((q) => q.estado === 'carregando')
      ? 'carregando'
      : qs.length > 0 && qs.every((q) => q.estado === 'sem-dado-real')
        ? 'sem-dado-real'
        : qs.some((q) => q.estado === 'sem-dado-real')
          ? 'parcial'
          : 'ok'
  return { estado, recarregar: () => qs.forEach((q) => q.recarregar?.()) }
}

interface Props {
  /** Enquanto carrega ou com erro, nunca afirma "Nada pede atenção". */
  estado?: EstadoFaixa
  onTentarDeNovo?: () => void
  /** Qual dos três títulos da spec 7.3. */
  momento?: keyof typeof TITULOS_FAIXA
  /** Texto livre; sobrepõe `momento`. */
  titulo?: string
  /** Fonte da faixa, quando a página tem duas: "Pede atenção na semana · Sustentação (Acelerato)". */
  fonte?: string
  itens: readonly ItemAtencao[]
  /** Lacunas de dado real que não geram item (a ausência não pode ser lida como "não há"): uma linha cada, sob a lista. */
  lacunas?: readonly string[]
  vazio?: string
  /** Linha auxiliar sob o título com a janela dos números do alerta ("Janela: últimas 12 semanas"). */
  janela?: string
  /** Máximo de itens antes de "Ver todos os alertas (N)". */
  maximo?: number
  /** Altura (px) da faixa já pronta, em coluna única e em `lg`; reservada enquanto carrega (sem salto, K-050). */
  reserva?: { mobile: number; desktop: number }
  /** Nível do título: `h2` nas páginas; `h3` quando a faixa vive dentro de um bloco que já tem `h2` (Resumo). */
  nivel?: 'h2' | 'h3'
}

/**
 * O que a faixa publica de verdade, num lugar só (usado também pelo resumo do índice "Ir para"): antes de saber o que
 * está em calibração nada é afirmado (`estado` vira `carregando`); métrica em calibração não pede atenção (CA-05).
 * `publicados` é a lista só quando o estado é `ok` ou `parcial`; com carga, erro ou sem dado real vale `null`
 * ("ainda não sei", nunca "nada pede atenção").
 */
export function useItensPublicados(
  itensBrutos: readonly ItemAtencao[],
  estadoDaConsulta: EstadoFaixa = 'ok',
): {
  estado: EstadoFaixa
  itens: readonly ItemAtencao[]
  omitidos: number
  publicados: readonly ItemAtencao[] | null
} {
  const emCalibracao = useEmCalibracao()
  const calibracaoPronta = useCalibracaoPronta()
  // Regra única (K-685): havendo cartão sem dado real no painel, a faixa nunca afirma "Nada pede atenção".
  const temSemDado = useCartoesSemDadoReal().size > 0
  const base: EstadoFaixa = estadoDaConsulta === 'ok' && temSemDado ? 'parcial' : estadoDaConsulta
  const estado: EstadoFaixa =
    (base === 'ok' || base === 'parcial') && !calibracaoPronta ? 'carregando' : base
  const itens = itensBrutos.filter((i) => !emCalibracao(i.codigo ?? i.id))
  return {
    estado,
    itens,
    omitidos: itensBrutos.length - itens.length,
    publicados: estado === 'ok' || estado === 'parcial' ? itens : null,
  }
}

/** "Pede atenção": primeiro o que pede ação. Cada item leva ao cartão; ícone + texto, nunca só cor. */
export function FaixaAtencao({
  momento = 'agora',
  fonte,
  titulo = fonte ? `${TITULOS_FAIXA[momento]} · ${fonte}` : TITULOS_FAIXA[momento],
  itens: itensBrutos,
  lacunas = [],
  vazio = 'Nada pede atenção agora com base nas metas publicadas.',
  janela,
  maximo,
  estado: estadoDaConsulta = 'ok',
  onTentarDeNovo,
  reserva,
  nivel = 'h2',
}: Props) {
  const Titulo = nivel
  const idTitulo = useId()
  const prefs = usePreferenciasPainel()
  const { estado, itens, omitidos } = useItensPublicados(itensBrutos, estadoDaConsulta)
  const [todos, setTodos] = useState(false)
  const idLista = useId()
  const reservando = estado === 'carregando' && reserva !== undefined
  const lista = maximo && !todos ? itens.slice(0, maximo) : itens
  return (
    <section
      aria-labelledby={idTitulo}
      className={`rounded-lg border border-borda bg-superficie p-3${reservando ? ' min-h-[var(--fa-m)] lg:min-h-[var(--fa-d)]' : ''}`}
      style={
        reservando
          ? ({ '--fa-m': `${reserva.mobile}px`, '--fa-d': `${reserva.desktop}px` } as CSSProperties)
          : undefined
      }
      data-testid="faixa-atencao"
    >
      <Titulo id={idTitulo} className="text-sm font-bold uppercase tracking-wide text-texto-2">
        {titulo}
      </Titulo>
      {janela && (
        <p className="mt-1 text-xs text-texto-2" data-testid="faixa-atencao-janela">
          {janela}
        </p>
      )}
      {estado === 'carregando' ? (
        <p
          className="mt-2 text-sm text-texto-2"
          aria-busy="true"
          data-testid="faixa-atencao-carregando"
        >
          Verificando o que pede atenção…
        </p>
      ) : estado === 'sem-dado-real' ? (
        <p
          className="mt-2 flex items-center gap-2 text-sm text-texto-2"
          data-testid="faixa-atencao-sem-dado-real"
        >
          <Icone nome="info" /> Sem dado real para verificar o que pede atenção.
        </p>
      ) : estado === 'erro' ? (
        <div role="alert" className="mt-2 text-sm" data-testid="faixa-atencao-erro">
          <p className="flex items-center gap-2 text-alerta">
            <Icone nome="alerta" /> Não foi possível verificar o que pede atenção.
          </p>
          {onTentarDeNovo && (
            <button
              type="button"
              onClick={onTentarDeNovo}
              className="alvo mt-1 rounded text-acento underline"
            >
              Tentar de novo
            </button>
          )}
        </div>
      ) : itens.length === 0 && estado === 'parcial' ? (
        <p
          className="mt-2 flex items-center gap-2 text-sm text-texto-2"
          data-testid="faixa-atencao-sem-dado-real-parcial"
        >
          <Icone nome="info" /> Parte dos cartões está sem dado real; não dá para afirmar que nada
          pede atenção.
        </p>
      ) : itens.length === 0 ? (
        <p className="mt-2 flex items-center gap-2 text-sm text-ok">
          <Icone nome="check" /> {vazio}
        </p>
      ) : (
        <ul id={idLista} className="mt-2 flex flex-wrap gap-2">
          {lista.map((i) => {
            // F7b do 122 (P2 = 2b): o alerta de métrica desabilitada para todos continua aqui; a etiqueta avisa que o
            // destino do link não mostra o cartão, sem depender de a métrica estar oculta ou não.
            const desabilitada = prefs?.desabilitadaParaTodos(i.id) === true
            // Alerta de métrica oculta continua aqui (nunca é filtrado), com selo e volta pontual (CA-8).
            if (prefs?.estaOculto(i.id)) {
              const nomeCod = nomeDoItem(i)
              return (
                <li key={i.id}>
                  <span
                    className="inline-flex flex-wrap items-center gap-2 rounded-md border border-borda bg-superficie-2 px-3 py-1.5 text-sm text-texto"
                    data-testid={`atencao-oculta-${i.id}`}
                  >
                    <Icone nome="alerta" className="size-4 text-alerta" />
                    <span>{i.texto}</span>
                    {i.amostraPequena === true && <SeloItem id={i.id} />}
                    {i.termo && <TermoDica id={i.termo} />}
                    <span className="rounded border border-borda-controle px-1.5 text-xs font-semibold">
                      métrica oculta
                    </span>
                    {desabilitada && <TagDesabilitada id={i.id} />}
                    <button
                      type="button"
                      onClick={() => prefs.mostrar(i.id, 'faixa')}
                      className="alvo rounded text-acento underline [@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11"
                    >
                      {i.rotuloMostrar ?? `Mostrar ${nomeCod} nesta visita`}
                    </button>
                  </span>
                </li>
              )
            }
            const interno = i.para.startsWith('#')
            const conteudo = (
              <>
                <Icone nome="alerta" className="size-4 text-alerta" />
                <span className="min-w-0">{i.texto}</span>
                {i.amostraPequena === true && <SeloItem id={i.id} />}
                <span className="text-acento underline">
                  {i.rotuloLink ?? `Ver ${nomeDoItem(i)}`}
                </span>
              </>
            )
            // `data-atencao-ver`: onde o foco cai quando o botão Mostrar deste item vira este link (K-516).
            const comum = {
              className:
                'alvo inline-flex max-w-full items-center gap-2 rounded-md border border-borda bg-superficie-2 px-3 py-1.5 text-sm text-texto hover:bg-acento-fundo',
              'data-atencao-ver': i.id,
            }
            return (
              <li key={i.id} className="flex min-w-0 max-w-full items-center gap-1">
                {interno ? (
                  <a href={i.para} {...comum}>
                    {conteudo}
                  </a>
                ) : (
                  <Link to={i.para} {...comum}>
                    {conteudo}
                  </Link>
                )}
                {i.termo && <TermoDica id={i.termo} />}
                {desabilitada && <TagDesabilitada id={i.id} />}
              </li>
            )
          })}
        </ul>
      )}
      {(estado === 'ok' || estado === 'parcial') &&
        lacunas.map((l) => (
          <p
            key={l}
            className="mt-2 flex items-center gap-2 text-sm text-texto-2"
            data-testid="faixa-atencao-lacuna"
          >
            <Icone nome="info" /> {l}
          </p>
        ))}
      {(estado === 'ok' || estado === 'parcial') && omitidos > 0 && (
        <p className="mt-2 text-xs text-texto-2" data-testid="atencao-omitidos-calibracao">
          Itens de métricas em calibração não aparecem aqui.
        </p>
      )}
      {(estado === 'ok' || estado === 'parcial') &&
        maximo !== undefined &&
        itens.length > maximo && (
          <button
            type="button"
            aria-expanded={todos}
            aria-controls={idLista}
            onClick={() => setTodos((t) => !t)}
            className="alvo mt-2 rounded text-sm text-acento underline"
          >
            {todos ? 'Mostrar menos alertas' : `Ver todos os alertas (${itens.length})`}
          </button>
        )}
    </section>
  )
}
