import { Dialog } from 'radix-ui'
import { useId, useRef, useState } from 'react'
import { Botao } from '@/components/ui/Botao'
import { Dica } from '@/components/ui/Dica'
import { Icone } from '@/components/ui/Icone'
import type { FiltrosFluxo, FiltrosSustentacao, OpcaoFiltro } from '@metricas-dspd/contratos'
import { idDoTipo, TIPO_POR_ID } from '@metricas-dspd/contratos'
import { AvisoFiltrosInvalidos } from './AvisoFiltrosInvalidos'
import { ChipsFiltros } from './ChipsFiltros'
import { equipesDoSetor, equipesForaDoSetor } from './cascataSetor'
import { FiltroMulti, escLimpaBuscaFocada } from './FiltroMulti'
import { FiltroPeriodo } from './FiltroPeriodo'
import { ROTULO_FILTRO, rotuloDoFiltro } from './paineis'
import type { UseFiltros } from './useFiltros'

type Uso = UseFiltros<FiltrosFluxo> | UseFiltros<FiltrosSustentacao>

const TEXTO_ESTRATEGICO =
  'O nível estratégico olha projetos, que envolvem várias equipes. Por isso não há filtro por equipe.'
const TEXTO_TIPO =
  'Aqui são cards do BusinessMap. Chamados do Acelerato estão na visão Sustentação do Operacional.'

/** Ids da lista viram o tipo do filtro: o rótulo do tipo fixo ou o nome real da opção (contrato 0.10.0). */
const tiposDe = (ids: readonly string[], opcoes: readonly OpcaoFiltro[]): FiltrosFluxo['tipo'] =>
  ids.map((id) => TIPO_POR_ID.get(id) ?? opcoes.find((o) => o.id === id)?.nome ?? id)

/** Tipo do filtro -> id da opção que a lista marca (o do tipo fixo, ou o da opção de mesmo nome). */
const idDaOpcaoDoTipo = (tipo: string, opcoes: readonly OpcaoFiltro[]): string =>
  opcoes.find((o) => o.nome === tipo)?.id ?? idDoTipo(tipo)

/** Texto da lista sem opções: erro da consulta, ainda carregando, ou nada no recorte. */
const semOpcoes = (
  carregando: boolean,
  erro: boolean,
  plural: string,
  genero: 'm' | 'f' = 'm',
  repetiu = false,
): string => {
  if (erro && repetiu)
    return `Ainda não foi possível carregar ${plural}. Tente de novo em instantes.`
  if (erro) return `Não foi possível carregar ${plural}.`
  return carregando
    ? `Carregando ${plural}...`
    : `${genero === 'm' ? 'Nenhum' : 'Nenhuma'} ${plural.replace(/(?<=r)es$|s$/, '')} disponível neste recorte.`
}

function Controles({ uso, variante }: { uso: Uso; variante: 'popover' | 'lista' }) {
  const { config, opcoes, opcoesErro, opcoesTentando: tentando, opcoesRepetiu: repetiu } = uso
  const aoTentar = opcoesErro ? uso.recarregarOpcoes : undefined
  const sem = (plural: string, genero: 'm' | 'f' = 'm') =>
    semOpcoes(!opcoes, opcoesErro, plural, genero, repetiu)
  const rotuloEquipe = rotuloDoFiltro('equipe', config.dominio)
  const f = uso.filtros as FiltrosFluxo & FiltrosSustentacao
  const definir = uso.definir
  const bm = opcoes?.dominio === 'businessmap' ? opcoes : undefined
  const ac = opcoes?.dominio === 'acelerato' ? opcoes : undefined
  const tiposOpc: OpcaoFiltro[] = bm?.tipos ?? []
  // Setor da Sustentação só aparece quando a resposta traz `setores` (servidor antigo: some e não restringe, 116 F1).
  const mostraSetor =
    config.filtros.includes('setor') && (config.dominio === 'fluxo' || !!opcoes?.setores?.length)
  return (
    <>
      {mostraSetor && (
        <FiltroMulti
          id="setor"
          rotulo={ROTULO_FILTRO.setor}
          genero="m"
          opcoes={opcoes?.setores ?? []}
          vazio={sem('setores')}
          aoTentar={aoTentar}
          tentando={tentando}
          tentarDe="setores"
          selecionados={f.setor ?? []}
          variante={variante}
          onChange={(ids, replace) => definir({ setor: ids }, { replace })}
        />
      )}
      {config.filtros.includes('equipe') && (
        <FiltroMulti
          id="equipe"
          rotulo={rotuloEquipe}
          opcoes={equipesDoSetor(opcoes?.equipes ?? [], f.setor)}
          vazio={sem('equipes', 'f')}
          aoTentar={aoTentar}
          tentando={tentando}
          tentarDe="equipes"
          selecionados={f.equipe}
          variante={variante}
          onChange={(ids, replace) => definir({ equipe: ids }, { replace })}
        />
      )}
      {config.filtros.includes('tipo') && (
        <FiltroMulti
          id="tipo"
          rotulo="Tipo de demanda"
          genero="m"
          opcoes={tiposOpc}
          vazio={sem('tipos')}
          aoTentar={aoTentar}
          tentando={tentando}
          tentarDe="tipos"
          selecionados={f.tipo.map((t) => idDaOpcaoDoTipo(t, tiposOpc))}
          variante={variante}
          dica={<Dica texto={TEXTO_TIPO} rotulo="Sobre o filtro de tipo" />}
          onChange={(ids, replace) => definir({ tipo: tiposDe(ids, tiposOpc) }, { replace })}
        />
      )}
      {config.filtros.includes('sistema') && (
        <FiltroMulti
          id="sistema"
          rotulo="Sistema"
          genero="m"
          opcoes={bm?.sistemas ?? []}
          vazio={sem('sistemas')}
          aoTentar={aoTentar}
          tentando={tentando}
          tentarDe="sistemas"
          selecionados={f.sistema}
          variante={variante}
          onChange={(ids, replace) => definir({ sistema: ids }, { replace })}
        />
      )}
      {config.filtros.includes('prioridade') && (
        <FiltroMulti
          id="prioridade"
          rotulo="Prioridade"
          opcoes={ac?.prioridades ?? []}
          vazio={sem('prioridades', 'f')}
          aoTentar={aoTentar}
          tentando={tentando}
          tentarDe="prioridades"
          selecionados={f.prioridade.map((p) => p.toLowerCase())}
          variante={variante}
          onChange={(ids, replace) =>
            definir(
              { prioridade: ids.map((i) => i.toUpperCase()) as FiltrosSustentacao['prioridade'] },
              { replace },
            )
          }
        />
      )}
      {config.filtros.includes('periodo') && (
        <FiltroPeriodo
          periodo={f.periodo}
          historico={opcoes?.historico}
          periodos={config.periodos}
          personalizado={config.personalizado}
          variante={variante}
          onChange={(periodo, replace) => definir({ periodo }, { replace })}
        />
      )}
    </>
  )
}

/** "A", "A e B", "A, B e C". */
const listaE = (v: readonly string[]): string =>
  v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} e ${v[v.length - 1]}`

/**
 * Barra de filtros do painel (spec 2): só os filtros que se aplicam, aplicação imediata, chips dos
 * ativos, "Limpar filtros", anúncio para leitores de tela e folha em telas estreitas. Rola com o
 * conteúdo em todas as larguras (048-03): ficam fixos só o cabeçalho e o índice.
 */
export function BarraFiltros({
  uso,
  estrategico = false,
  legenda,
  onde,
}: {
  uso: Uso
  estrategico?: boolean
  /** Quando a página tem duas fontes, o nome da fonte dos filtros ("Filtros da Sustentação · Acelerato"). */
  legenda?: string
  /** Onde um valor inválido do link não existe ("na Sustentação"), para o aviso citar a fonte. */
  onde?: string
}) {
  const idLegenda = useId()
  const [folha, setFolha] = useState(false)
  const [interagiu, setInteragiu] = useState(false)
  // Equipes que saíram da seleção ao trocar o setor: entram no anúncio acessível (110, E2.270).
  const [saiuDaSelecao, setSaiuDaSelecao] = useState<string[]>([])
  const barra = useRef<HTMLDivElement>(null)
  // A folha mobile inteira conta como UMA mudança de histórico: a primeira empilha, as demais substituem.
  const mudouNaFolha = useRef(false)
  const conteudoFolha = useRef<HTMLDivElement>(null)
  // "Filtros (n)" conta filtros fora do padrão, não valores (Equipe com 3 valores = 1).
  const n = new Set(uso.chips.map((c) => c.chave)).size
  const f = uso.filtros as FiltrosFluxo & FiltrosSustentacao
  // Setores somados: só a seleção (sem seleção é "Todos", sem aviso); nunca números por setor (CA-45, CA-46).
  const setores = uso.config.filtros.includes('setor') ? (f.setor ?? []).length : 0
  // Equipes somadas no resultado: seleção, ou todas (padrão) quando o painel tem filtro de equipe.
  const reservaAviso = uso.config.filtros.includes('equipe') && f.equipe.length === 0 && !uso.opcoes
  const equipes = uso.config.filtros.includes('equipe')
    ? f.equipe.length || equipesDoSetor(uso.opcoes?.equipes ?? [], f.setor).length
    : 0

  // Anúncio agrupado por filtro: "Equipe: A e B. Período: Últimas 4 semanas."
  const grupos = new Map<string, string[]>()
  for (const c of uso.chips) grupos.set(c.rotulo, [...(grupos.get(c.rotulo) ?? []), c.valor])
  const resumo = [...grupos].map(([rotulo, valores]) => `${rotulo}: ${listaE(valores)}`).join('. ')
  const base = n === 0 ? 'Filtros limpos.' : `Filtros atualizados. ${resumo}.`
  // Texto curto da equipe que saiu da seleção: visível junto da barra e repetido no anúncio (K-886).
  const plural = saiuDaSelecao.length > 1
  const motivo =
    uso.config.dominio === 'fluxo'
      ? `não ${plural ? 'pertencem' : 'pertence'} ao setor escolhido.`
      : `não ${plural ? 'pertencem' : 'pertence'} ao setor escolhido ou ainda não ${plural ? 'têm' : 'tem'} setor definido.`
  const avisoSaiu =
    saiuDaSelecao.length > 0
      ? `${rotuloDoFiltro('equipe', uso.config.dominio)} ${listaE(saiuDaSelecao)} ${plural ? 'saíram' : 'saiu'} da seleção: ${motivo}`
      : ''
  const anuncio = avisoSaiu ? `${base} ${avisoSaiu}` : base

  // Último chip removido: o foco vai ao primeiro controle da barra que o aceite (o oculto pelo CSS não aceita).
  const recuarFoco = () => {
    const controles = barra.current?.querySelectorAll<HTMLElement>(
      '[role="group"] button, [data-testid="abrir-filtros"]',
    )
    for (const el of controles ?? []) {
      el.focus()
      if (document.activeElement === el) return
    }
  }

  const envolver =
    <A extends unknown[]>(fn: (...a: A) => void) =>
    (...a: A) => {
      setInteragiu(true)
      setSaiuDaSelecao([])
      fn(...a)
    }
  // Cascata: a seleção é ajustada em useFiltros (todo caminho); aqui só o aviso de quem saiu (110, E2.270).
  const definirComAviso = (
    parcial: Partial<FiltrosFluxo & FiltrosSustentacao>,
    op?: { replace?: boolean },
  ) => {
    const o = uso.opcoes
    const fora =
      'setor' in parcial && o ? equipesForaDoSetor(o.equipes, f.equipe, parcial.setor) : []
    // Só ids que a leitura já validou contra as opções chegam aqui: o nome vem sempre da própria opção.
    const nomes = o ? o.equipes.filter((e) => fora.includes(e.id)).map((e) => e.nome) : []
    setSaiuDaSelecao(nomes)
    ;(uso.definir as (p: unknown, o?: unknown) => void)(parcial, op)
  }
  const usoA: Uso = {
    ...uso,
    definir: ((parcial: Partial<FiltrosFluxo & FiltrosSustentacao>, op?: { replace?: boolean }) => {
      setInteragiu(true)
      definirComAviso(parcial, op)
    }) as Uso['definir'],
    remover: envolver(uso.remover),
    limpar: envolver(uso.limpar),
  }
  const usoFolha: Uso = {
    ...usoA,
    definir: ((parcial: never, op: { replace: boolean }) => {
      const replace = mudouNaFolha.current || op.replace
      mudouNaFolha.current = true
      ;(usoA.definir as (p: never, o: { replace: boolean }) => void)(parcial, { replace })
    }) as Uso['definir'],
  }

  return (
    // `contents`: a barra fica no fluxo do painel, não presa a este invólucro (bug 003).
    <div className="contents">
      <AvisoFiltrosInvalidos
        invalidos={uso.invalidos}
        onEntendi={uso.dispensarInvalidos}
        {...(onde ? { onde } : {})}
      />
      <div
        ref={barra}
        className="z-30 border-y border-borda bg-fundo py-2"
        data-testid="barra-filtros"
      >
        <div
          className="hidden flex-wrap items-center gap-2 md:flex"
          role="group"
          {...(legenda ? { 'aria-labelledby': idLegenda } : { 'aria-label': 'Filtros' })}
        >
          {legenda && (
            <span id={idLegenda} className="text-sm font-semibold" data-testid="legenda-filtros">
              {legenda}:
            </span>
          )}
          <Controles uso={usoA} variante="popover" />
          {estrategico && (
            <Dica texto={TEXTO_ESTRATEGICO} rotulo="Por que não há filtro de equipe?" />
          )}
          {uso.foraDoPadrao && (
            <Botao variante="fantasma" onClick={usoA.limpar} data-testid="limpar-filtros">
              Limpar filtros
            </Botao>
          )}
        </div>
        <div className="md:hidden">
          <Dialog.Root
            open={folha}
            onOpenChange={(aberta) => {
              if (aberta) mudouNaFolha.current = false
              setFolha(aberta)
            }}
          >
            <Dialog.Trigger asChild>
              <Botao data-testid="abrir-filtros">
                <Icone nome="filtro" /> Filtros ({n})
              </Botao>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
              <Dialog.Content
                className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col overflow-hidden rounded-t-xl border border-borda-controle bg-superficie shadow-xl"
                aria-describedby={undefined}
                ref={conteudoFolha}
                tabIndex={-1}
                onOpenAutoFocus={(e) => {
                  // A1: sem foco no primeiro campo de busca, para não abrir o teclado virtual do celular.
                  e.preventDefault()
                  conteudoFolha.current?.focus()
                }}
                onEscapeKeyDown={(e) => {
                  // Esc com texto no campo da lista focada só limpa o texto (FiltroMulti); senão fecha a folha.
                  if (escLimpaBuscaFocada(e.target)) e.preventDefault()
                }}
              >
                <div className="min-h-0 flex-1 overflow-y-auto p-4" data-testid="filtros-corpo">
                  <Dialog.Title className="mb-3 text-lg font-bold">
                    {legenda ?? 'Filtros'}
                  </Dialog.Title>
                  <div className="flex flex-col gap-4">
                    <Controles uso={usoFolha} variante="lista" />
                    {estrategico && <p className="text-sm text-texto-2">{TEXTO_ESTRATEGICO}</p>}
                  </div>
                </div>
                <div
                  className="flex shrink-0 flex-wrap justify-between gap-2 border-t border-borda bg-superficie p-4"
                  data-testid="filtros-rodape"
                >
                  {uso.foraDoPadrao && (
                    <Botao onClick={usoA.limpar} data-testid="limpar-filtros-folha">
                      Limpar filtros
                    </Botao>
                  )}
                  <Dialog.Close asChild>
                    <Botao variante="primario">Ver resultados</Botao>
                  </Dialog.Close>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
      {equipes < 2 && reservaAviso && (
        // Reserva a altura do aviso enquanto as opções não chegam: evita salto de layout (ADR 0003 F2).
        <p aria-hidden="true" className="invisible text-sm">
          &nbsp;
        </p>
      )}
      {setores >= 2 && (
        <p className="text-sm text-texto-2" data-testid="aviso-consolidado-setor">
          Resultado consolidado de {setores} setores. O sistema não compara setores.
        </p>
      )}
      {equipes >= 2 && (
        <p className="text-sm text-texto-2" data-testid="aviso-consolidado">
          Resultado consolidado de {equipes} equipes. O sistema não compara equipes.
        </p>
      )}
      {uso.guardadosNaoAplicaveis.length > 0 && (
        <p
          className="flex items-center gap-2 text-sm text-texto-2"
          data-testid="aviso-filtros-nao-aplicaveis"
        >
          <Icone nome="info" className="size-4" />
          {listaE(uso.guardadosNaoAplicaveis)}{' '}
          {uso.guardadosNaoAplicaveis.length > 1 ? 'não se aplicam' : 'não se aplica'} ao nível
          estratégico
          {uso.guardadosNaoAplicaveis.length === 1 && uso.periodoGuardadoNaoAplicavel
            ? ', que mostra 6 ou 12 meses'
            : ''}
          .{' '}
          {uso.guardadosNaoAplicaveis.length > 1
            ? 'Seus filtros foram guardados e voltam'
            : 'Seu filtro foi guardado e volta'}{' '}
          quando você abrir outro painel de fluxo.
        </p>
      )}
      {avisoSaiu && (
        <p
          className="flex items-center gap-2 text-sm text-texto-2"
          data-testid="aviso-equipe-saiu-da-selecao"
        >
          <Icone nome="info" className="size-4" />
          {avisoSaiu}
        </p>
      )}
      <ChipsFiltros chips={uso.chips} onRemover={usoA.remover} recuarFoco={recuarFoco} />
      <div role="status" aria-live="polite" className="sr-only">
        {interagiu ? anuncio : ''}
      </div>
    </div>
  )
}
