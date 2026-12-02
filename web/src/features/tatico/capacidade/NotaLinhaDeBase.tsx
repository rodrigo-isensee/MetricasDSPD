import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { fmtMes } from '@/lib/formatar'
import { MESES_BASE_MAXIMO, SEM_BASE } from './textos'

type Investimento = RespostaCapacidadeV2['businessmap']['investimento']

/** Nota da linha de base, toda do contrato: quantos meses entraram, quais, e "parcial" (base incompleta ou mês parcial). */
export function NotaLinhaDeBase({
  base,
  className = 'text-sm text-texto-2',
}: {
  base: Pick<Investimento, 'mesesBase' | 'mesesDaBase' | 'baseIncompleta'>
  className?: string
}) {
  const texto =
    base.mesesBase === 0
      ? SEM_BASE
      : `Linha de base: média de ${base.mesesBase} de ${MESES_BASE_MAXIMO} meses anteriores no mesmo recorte (${base.mesesDaBase
          .map((m) => `${fmtMes(m.mes)}${m.parcial ? ', mês parcial' : ''}`)
          .join('; ')})${base.baseIncompleta ? '. Base parcial.' : '.'}`
  return (
    <p className={className} data-testid="nota-linha-de-base">
      {texto}
    </p>
  )
}
