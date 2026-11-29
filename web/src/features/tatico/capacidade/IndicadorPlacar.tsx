import type { IndicadorPlacarBusinessMap } from '@metricas-dspd/contratos'
import { formatarValor } from './formatarUnidade'
import { PLACAR as T, SITUACAO } from './textos'

const ID_CICLO = 'ciclo-mediana'

/**
 * Um indicador do BusinessMap no Placar. `semDado` mostra só o cartão "sem dado ainda" (P10), nunca número nem etiqueta.
 * O ciclo mostra um valor (a mediana) e escreve a janela. O aviso de amostra pequena vem pronto do DTO, com a quantidade.
 */
export function IndicadorPlacar({ indicador: i }: { indicador: IndicadorPlacarBusinessMap }) {
  if (i.semDado)
    return (
      <li data-testid="indicador-placar" data-id={i.id} className="text-sm">
        <span className="text-texto">{i.rotulo}</span>{' '}
        <span className="text-texto-2">{T.semDado}</span>
      </li>
    )
  const situacao = SITUACAO[i.situacao]
  return (
    <li data-testid="indicador-placar" data-id={i.id} className="flex flex-col text-sm">
      <span className="text-texto">{i.rotulo}</span>
      <span className="text-texto">
        <strong>{i.atual === null ? T.semDado : formatarValor(i.unidade, i.atual)}</strong>
        <span className="text-texto-2">
          {' · '}
          {T.base}: {i.base === null ? T.semBase : formatarValor(i.unidade, i.base)}
        </span>
        {situacao && (
          <span className="ml-2 font-semibold" data-testid="situacao-indicador">
            <span aria-hidden="true">{situacao.simbolo} </span>
            {situacao.texto}
          </span>
        )}
      </span>
      {i.id === ID_CICLO && <span className="text-xs text-texto-2">{T.janelaCiclo}</span>}
      {i.aviso && <span className="text-xs text-alerta">{i.aviso}</span>}
    </li>
  )
}
