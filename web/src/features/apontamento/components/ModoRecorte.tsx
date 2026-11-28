import clsx from 'clsx'
import { Botao, Icone, SeletorCadencia } from '@/components/ui'
import { AvisoCriterio } from '@/components/ui/AvisoCriterio'
import type { AtivoApontamento, UsoFiltrosApontamento } from '../filtros'
import {
  DESCRICAO_CRITERIO_SETOR,
  FAMILIA_CRITERIO_SETOR,
  MODOS,
  NOTA_EQUIPE_PELO_CARD,
} from '../textos'
import type { ModoApontamento, OpcoesApontamento, RespostaApontamento } from '../types'
import type { useTrocaModo } from '../useTrocaModo'

/** Campo do modo que está de fora: continua no teclado (`aria-disabled`, não `disabled`), não abre lista e aponta a frase de trava (CA-6). */
export function CampoTravado({ rotulo, idTrava }: { rotulo: string; idTrava: string }) {
  return (
    <button
      type="button"
      aria-disabled="true"
      aria-describedby={idTrava}
      data-testid={`campo-travado-${rotulo.toLowerCase()}`}
      className={clsx(
        'alvo cursor-not-allowed rounded-md border border-dashed border-borda-controle bg-superficie-2 px-3 py-1.5 text-sm text-texto-2',
      )}
    >
      {rotulo} {MODOS.indisponivel}
    </button>
  )
}

/** Seletor "Recortar por": fica fora do recolhimento do celular, porque define o sentido de tudo (CA-19). */
export function SeletorModo({
  modo,
  onTrocar,
}: {
  modo: ModoApontamento
  onTrocar: (m: ModoApontamento) => void
}) {
  return (
    <div className="flex flex-col gap-1" data-testid="seletor-modo">
      <SeletorCadencia
        rotulo={MODOS.rotulo}
        valor={modo}
        onChange={onTrocar}
        opcoes={MODOS.opcoes}
      />
      <p className="text-xs text-texto-2">{MODOS.ajuda[modo]}</p>
    </div>
  )
}

/** Frase que explica a trava dos campos do outro modo; os campos travados apontam para ela (CA-6). */
export function FraseTrava({ modo, idTrava }: { modo: ModoApontamento; idTrava: string }) {
  return (
    <p
      id={idTrava}
      className="m-0 rounded-md bg-acento-fundo px-3 py-1.5 text-xs text-texto"
      data-testid="frase-trava"
    >
      {MODOS.trava[modo]}
    </p>
  )
}

/**
 * Aviso da troca de modo, com o que saiu e o Desfazer de um nível (CA-4, CA-5). O `role="status"` fica sempre no DOM
 * (vazio e fora da vista, `sr-only`) e só o conteúdo muda: o leitor de tela anuncia o que entra num status que já existia.
 */
export function AvisoTroca({ t }: { t: ReturnType<typeof useTrocaModo> }) {
  return (
    <p
      role="status"
      className={t.troca ? 'm-0 flex flex-wrap items-center gap-2 text-sm' : 'sr-only'}
      data-testid="status-troca-modo"
    >
      {t.troca && (
        <>
          {t.troca.texto}
          <Botao className="text-xs" onClick={t.desfazer}>
            Desfazer
          </Botao>
        </>
      )}
    </p>
  )
}

/** Só os projetos que as opções conhecem: o id cru não é texto para a pessoa (K-739 A2). */
const nomesDosProjetos = (opcoes: OpcoesApontamento, ids: string[]) =>
  ids
    .map((id) => opcoes.projetos.find((p) => p.id === id)?.rotulo)
    .filter((r): r is string => Boolean(r))
    .join(', ')

/**
 * Faixa do link antigo (projeto junto de equipe ou setor, sem `modo`): diz o que saiu e oferece trocar ou fixar (CA-10, CA-11).
 * O `role="status"` fica sempre no DOM (vazio e fora da vista) e só o conteúdo entra e sai (K-739 A1).
 */
export function FaixaLinkAntigo({
  t,
  uso,
  ativos,
  opcoes,
}: {
  t: ReturnType<typeof useTrocaModo>
  uso: UsoFiltrosApontamento
  ativos: readonly AtivoApontamento[]
  opcoes: OpcoesApontamento
}) {
  const projetos = uso.linkAntigo ? nomesDosProjetos(opcoes, uso.linkAntigo) : ''
  const recorte = ativos
    .filter((a) => a.chave === 'equipe' || a.chave === 'setor')
    .map((a) => a.valor)
    .join(', ')
  return (
    <div
      role="status"
      className={clsx(
        uso.linkAntigo
          ? 'flex flex-col items-start gap-1 rounded-md border border-atencao bg-atencao-fundo px-3 py-2 text-sm'
          : 'sr-only',
      )}
      data-testid="faixa-link-antigo"
    >
      {uso.linkAntigo && (
        <>
          <p className="m-0">
            <Icone nome="alerta" className="mr-1 inline size-4" />
            Este link tinha projeto e equipe juntos, e os dois não valem ao mesmo tempo. Mostramos o
            recorte Por setor e equipe{recorte ? ` (${recorte})` : ''} e retiramos o projeto{' '}
            {projetos || 'do link'}.
          </p>
          <span className="flex flex-wrap gap-2">
            <Botao onClick={() => t.trocar('projeto')}>
              Ver por projeto{projetos ? ` (${projetos})` : ''}
            </Botao>
            <Botao onClick={() => t.fixar('equipe')}>Entendi</Botao>
          </span>
        </>
      )}
    </div>
  )
}

/** Notas do modo Por setor e equipe: a equipe vale pelo card (CA-15) e a marca da mudança de critério do setor (CA-16, T2.6). */
export function NotasDoModo({
  modo,
  uso,
  opcoes,
  criterios,
}: {
  modo: ModoApontamento
  uso: UsoFiltrosApontamento
  opcoes: OpcoesApontamento
  criterios: RespostaApontamento['criterios'] | undefined
}) {
  if (modo !== 'equipe') return null
  const inicio = uso.consulta.de ?? opcoes.historico.inicio
  const fim = uso.consulta.ate ?? opcoes.historico.fim
  const marcas = (criterios ?? [])
    .filter((m) => m.id.startsWith(FAMILIA_CRITERIO_SETOR) && inicio < m.data && m.data <= fim)
    .map((m) => ({ ...m, descricao: DESCRICAO_CRITERIO_SETOR }))
  return (
    <>
      <p className="m-0 text-xs text-texto-2" data-testid="nota-equipe-card">
        {NOTA_EQUIPE_PELO_CARD}
      </p>
      <AvisoCriterio marcacoes={marcas} />
    </>
  )
}
