import type { IndicadorPlacarAcelerato, IndicadorPlacarBusinessMap } from '@metricas-dspd/contratos'
import { formatarValor } from './formatarUnidade'
import { PLACAR as T, SITUACAO } from './textos'

const ID_CICLO = 'ciclo-mediana'

type Indicador = IndicadorPlacarBusinessMap | IndicadorPlacarAcelerato

/** Texto do valor atual e da base, compartilhado com os Cruzamentos (K-1010 review A2): ausente vira "sem dado ainda" e "sem base". */
export function textoValorEBase(i: Indicador): { atual: string; base: string } {
  return {
    atual: i.atual === null ? T.semDado : formatarValor(i.unidade, i.atual),
    base: i.base === null ? T.semBase : formatarValor(i.unidade, i.base),
  }
}

/** Grade de três colunas do protótipo: nome, valor com a base, pílula da situação. */
const GRADE =
  'grid grid-cols-[minmax(150px,1.4fr)_minmax(110px,1fr)_auto] items-center gap-2 py-0.5 text-sm'
const PILULA = 'inline-block whitespace-nowrap rounded-xl px-2 py-0.5 text-[11px] font-bold'
/** Pílula colorida da situação; o texto e o símbolo já dizem o estado (a cor é só apoio). */
const COR_SITUACAO: Record<string, string> = {
  melhor: 'bg-ok-fundo text-ok',
  pior: 'bg-alerta-fundo text-alerta',
  estavel: 'bg-borda text-texto',
  contexto: 'bg-acento-fundo text-acento',
  'sem-base': 'bg-borda text-texto',
}

/**
 * Um indicador do Placar, do BusinessMap ou do Acelerato (nunca somados: cada um vem do seu bloco do DTO).
 * O do Acelerato leva o rótulo da fonte, porque o bloco é do departamento e ignora o filtro de equipe.
 * `semDado` mostra só a linha "sem dado ainda" (P10), nunca número nem etiqueta.
 * O ciclo mostra um valor (a mediana) e escreve a janela. O aviso de amostra pequena vem pronto do DTO, com a quantidade.
 */
export function IndicadorPlacar({ indicador: i }: { indicador: Indicador }) {
  const fonte =
    i.origem === 'acelerato' ? (
      <span
        className="ml-2 rounded-full bg-acento-fundo px-2 py-0.5 text-[11px] font-semibold text-acento"
        data-testid="fonte-indicador"
      >
        {T.fonteAcelerato}
      </span>
    ) : null
  if (i.semDado)
    return (
      <li data-testid="indicador-placar" data-id={i.id} data-origem={i.origem} className={GRADE}>
        <span className="text-texto">
          {i.rotulo}
          {fonte}
        </span>
        <span className="text-texto-2">{T.semDado}</span>
      </li>
    )
  const situacao = SITUACAO[i.situacao]
  const texto = textoValorEBase(i)
  return (
    <li data-testid="indicador-placar" data-id={i.id} data-origem={i.origem} className={GRADE}>
      <span className="text-texto">
        {i.rotulo}
        {fonte}
      </span>
      <span className="text-texto">
        <strong>{texto.atual}</strong>
        <span className="text-texto-2">
          {' · '}
          {T.base}: {texto.base}
        </span>
      </span>
      {situacao ? (
        <span
          className={`${PILULA} ${COR_SITUACAO[i.situacao] ?? COR_SITUACAO.estavel}`}
          data-testid="situacao-indicador"
        >
          <span aria-hidden="true">{situacao.simbolo} </span>
          {situacao.texto}
        </span>
      ) : (
        <span />
      )}
      {i.id === ID_CICLO && (
        <span className="col-span-full text-xs text-texto-2">{T.janelaCiclo}</span>
      )}
      {i.aviso && <span className="col-span-full text-xs text-alerta">{i.aviso}</span>}
    </li>
  )
}
