import { useId, useState, type ReactNode } from 'react'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import {
  Botao,
  EsqueletoCartao,
  EstadoErro,
  EstadoSemDadoReal,
  TabelaDados,
  celula,
  type ColunaTabela,
  type LinhaTabela,
} from '@/components/ui'
import { SemDadoRealErro, useListaCards, type ListasCards } from '@/data'
import { fmtData, fmtInteiro, fmtMes, plural } from '@/lib/formatar'

type Metrica = keyof ListasCards
type ItemO12 = ListasCards['O12']['itens'][number]
type ItemO10 = ListasCards['O10']['itens'][number]

const SITUACAO_O12: Record<ItemO12['situacao'], string> = {
  'aberto-vencido': 'Aberto e vencido',
  'entregue-com-atraso': 'Entregue com atraso',
  'descartado-apos-prazo': 'Descartado após o prazo',
}

const TEXTOS = {
  O12: {
    botao: 'Ver os cards vencidos',
    titulo: 'Cards vencidos',
    vazioCartao: 'Nenhum acordo vencido neste período.',
    maisAntigos: 'com maior atraso',
    ordemPadrao: 'na ordem do maior atraso',
    legenda: 'cards vencidos, na ordem do maior atraso',
  },
  O10: {
    botao: 'Ver os cards do backlog',
    titulo: 'Cards do backlog da visão do time',
    vazioCartao: 'Nenhum card no backlog da visão do time.',
    maisAntigos: 'mais antigos',
    ordemPadrao: 'na ordem da idade',
    legenda: 'cards do backlog da visão do time, na ordem da idade',
  },
} as const satisfies Record<
  Metrica,
  {
    botao: string
    titulo: string
    vazioCartao: string
    maisAntigos: string
    /** Trecho da `legenda` que diz a ordem do servidor: a tabela o troca quando o usuário ordena uma coluna. */
    ordemPadrao: string
    legenda: string
  }
>

const COLUNAS_O12: readonly ColunaTabela[] = [
  { chave: 'card', titulo: 'Card', ordenar: 'texto' },
  { chave: 'tipo', titulo: 'Tipo', ordenar: 'texto' },
  { chave: 'mes', titulo: 'Mês do acordo', ordenar: 'data' },
  { chave: 'acordado', titulo: 'Acordado em', ordenar: 'data' },
  { chave: 'situacao', titulo: 'Situação', ordenar: 'texto' },
  { chave: 'atraso', titulo: 'Atraso em dias úteis', alinhar: 'direita', ordenar: 'numero' },
]
const COLUNAS_O10: readonly ColunaTabela[] = [
  { chave: 'card', titulo: 'Card', ordenar: 'texto' },
  { chave: 'tipo', titulo: 'Tipo', ordenar: 'texto' },
  { chave: 'corridos', titulo: 'Idade em dias corridos', alinhar: 'direita', ordenar: 'numero' },
  { chave: 'uteis', titulo: 'Idade em dias úteis', alinhar: 'direita', ordenar: 'numero' },
  { chave: 'faixa', titulo: 'Faixa de idade', ordenar: 'numero' },
]

/** O título é o link; o endereço vem pronto do contrato (o front não monta URL). Sem link: só o texto. */
function CelulaCard({
  cardId,
  titulo,
  link,
}: {
  cardId: string
  titulo: string
  link: string | null
}): ReactNode {
  return link ? (
    <>
      <span className="tabular-nums">{cardId}</span>{' '}
      <a href={link} target="_blank" rel="noopener noreferrer" className="break-words underline">
        {titulo} <span className="sr-only">(abre em outra aba)</span>
      </a>
    </>
  ) : (
    <span className="break-words">
      {cardId} {titulo}
    </span>
  )
}

const rotuloFaixa = (f: string) => (/dia/i.test(f) ? f : `${f} dias`)

/** Primeiro número do rótulo da faixa ("91-180" → 91), para ordenar a faixa pela idade e não pelo texto. */
const inicioDaFaixa = (f: string) => Number(/\d+/.exec(f)?.[0] ?? Number.NaN)

function linhasO12(itens: ItemO12[]): LinhaTabela[] {
  return itens.map((i) => ({
    card: celula(<CelulaCard {...i} />, i.cardId),
    tipo: i.tipo,
    mes: celula(fmtMes(i.mesAcordo), i.mesAcordo),
    acordado: celula(fmtData(i.dataAcordada), i.dataAcordada),
    situacao: SITUACAO_O12[i.situacao],
    atraso: celula(fmtInteiro(i.diasAtrasoUteis), i.diasAtrasoUteis),
  }))
}
function linhasO10(itens: ItemO10[]): LinhaTabela[] {
  return itens.map((i) => ({
    card: celula(<CelulaCard {...i} />, i.cardId),
    tipo: i.tipo,
    corridos: celula(fmtInteiro(i.idadeDiasCorridos), i.idadeDiasCorridos),
    uteis: celula(fmtInteiro(i.idadeDiasUteis), i.idadeDiasUteis),
    faixa: celula(rotuloFaixa(i.faixa), inicioDaFaixa(i.faixa)),
  }))
}

interface Props {
  metrica: Metrica
  filtros: FiltrosFluxo
  /** N do cartão (`totais.vencidos` no O12, `time.n` no O10): zero tira o botão e a chamada. */
  total: number
  /** O cartão já mostra o aviso de amostra pequena (regra 4a): o painel só repete a frase, sem estatística nova. */
  amostraPequena?: boolean
}

/**
 * K-620: "Ver os cards" do O12 e do O10, componente único. Painel dentro do cartão, sob demanda (nada é chamado antes
 * de abrir), na ordem do servidor; a ordenação por coluna só liga quando todos os cards estão carregados. Lista de card,
 * nunca de pessoa (ADR 0020): só os campos do contrato, sem posição, barra nem destaque.
 */
export function VerOsCards({ metrica, filtros, total, amostraPequena = false }: Props) {
  const t = TEXTOS[metrica]
  const [aberto, setAberto] = useState(false)
  const idPainel = useId()
  const idTitulo = useId()
  if (total === 0) {
    return (
      <p className="text-sm text-texto-2" data-testid={`ver-cards-vazio-${metrica}`}>
        {t.vazioCartao}
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-2" data-testid={`ver-cards-${metrica}`}>
      <Botao
        className="w-fit min-h-11"
        aria-expanded={aberto}
        aria-controls={idPainel}
        onClick={() => setAberto((a) => !a)}
      >
        {t.botao} ({fmtInteiro(total)})
      </Botao>
      {aberto && (
        <PainelCards
          metrica={metrica}
          filtros={filtros}
          idPainel={idPainel}
          idTitulo={idTitulo}
          amostraPequena={amostraPequena}
        />
      )}
    </div>
  )
}

function PainelCards({
  metrica,
  filtros,
  idPainel,
  idTitulo,
  amostraPequena,
}: {
  metrica: Metrica
  filtros: FiltrosFluxo
  idPainel: string
  idTitulo: string
  amostraPequena: boolean
}) {
  const t = TEXTOS[metrica]
  const q = useListaCards(metrica, filtros)
  const carregados = q.itens.length
  const semLink = q.itens.some((i) => i.link === null)
  const anuncio =
    q.estado === 'carregando'
      ? 'Carregando os cards.'
      : q.estado === 'erro'
        ? 'Não foi possível carregar os cards.'
        : q.estado === 'ok'
          ? q.carregandoMais
            ? 'Carregando mais cards.'
            : q.erroMais
              ? 'Não foi possível carregar mais cards.'
              : `${fmtInteiro(carregados)} ${plural(carregados, 'card carregado', 'cards carregados')}.`
          : ''
  return (
    <section
      id={idPainel}
      aria-labelledby={idTitulo}
      aria-busy={q.estado === 'carregando'}
      className="flex flex-col gap-2 rounded-md border border-borda p-3"
      data-testid={`painel-cards-${metrica}`}
    >
      <h4 id={idTitulo} className="text-sm font-semibold">
        {t.titulo}
        {q.estado === 'ok' && q.dataReferencia && (
          <span className="font-normal text-texto-2">
            {' '}
            · {fmtInteiro(q.total)} · Posição em {fmtData(q.dataReferencia)}
          </span>
        )}
      </h4>
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>
      <p className="text-sm text-texto-2">
        Estes são os cards que formam o número do cartão, com os mesmos filtros da tela.
        {amostraPequena ? ' Poucos cards: ainda não dá para ler tendência.' : ''}
      </p>
      {q.estado === 'carregando' && (
        <EsqueletoCartao codigo={`${metrica}-cards`} titulo={t.titulo} altura={120} />
      )}
      {q.estado === 'sem-dado-real' && (
        <EstadoSemDadoReal
          codigo={`${metrica}-cards`}
          motivo={q.erro instanceof SemDadoRealErro ? q.erro.motivo : ''}
        />
      )}
      {q.estado === 'erro' && (
        <EstadoErro
          codigo={`${metrica}-cards`}
          titulo="Não foi possível carregar os cards."
          texto="Tente de novo."
          onTentarDeNovo={q.recarregar}
        />
      )}
      {q.estado === 'ok' && carregados === 0 && (
        <p className="text-sm text-texto-2">Nenhum card nesta seleção.</p>
      )}
      {q.estado === 'ok' && carregados > 0 && (
        <>
          <TabelaDados
            legenda={t.legenda}
            codigo={`cards-${metrica}`}
            unidade="cards"
            ordemFixa={q.temMais}
            ordemPadrao={t.ordemPadrao}
            colunas={metrica === 'O12' ? COLUNAS_O12 : COLUNAS_O10}
            linhas={
              metrica === 'O12' ? linhasO12(q.itens as ItemO12[]) : linhasO10(q.itens as ItemO10[])
            }
          />
          {semLink && (
            <p className="text-sm text-texto-2">
              Sem link: o endereço do BusinessMap não está configurado.
            </p>
          )}
          {q.temMais && (
            <div className="flex flex-col items-start gap-2">
              <p className="text-sm text-texto-2" data-testid={`cards-${metrica}-mostrando`}>
                Mostrando os {fmtInteiro(carregados)} cards {t.maisAntigos} de {fmtInteiro(q.total)}
                . A ordenação por coluna liga depois de carregar todos.
              </p>
              {q.erroMais ? (
                <EstadoErro
                  codigo={`${metrica}-cards-mais`}
                  titulo="Não foi possível carregar mais cards."
                  texto="Os cards já carregados continuam na tabela."
                  onTentarDeNovo={q.carregarMais}
                />
              ) : (
                <Botao
                  className="min-h-11 aria-disabled:opacity-50"
                  aria-disabled={q.carregandoMais}
                  onClick={() => {
                    if (!q.carregandoMais) q.carregarMais()
                  }}
                >
                  Carregar mais 200
                </Botao>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}
