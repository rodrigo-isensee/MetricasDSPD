import { fmtNumero, fmtPct } from '@/lib/formatar'

/** Unidades do indicador do Placar (contrato 0.30.0, O5). O front só formata o número que o DTO já traz: nenhuma conta. */
export type UnidadeIndicador = 'pct' | 'numero' | 'reais' | 'dias' | 'horas'

/** Sem casa decimal quando o valor é inteiro; uma casa nos demais (reais: duas). */
const casas = (v: number, quando: number) => (Number.isInteger(v) ? 0 : quando)

const moeda = (v: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: casas(v, 2),
    maximumFractionDigits: 2,
  }).format(v)

export function formatarValor(unidade: UnidadeIndicador, v: number): string {
  switch (unidade) {
    case 'pct':
      return fmtPct(v, casas(v, 1))
    case 'numero':
      return fmtNumero(v, casas(v, 1))
    case 'reais':
      return moeda(v)
    case 'dias':
      return `${fmtNumero(v, casas(v, 1))} ${v === 1 ? 'dia útil' : 'dias úteis'}`
    case 'horas':
      return `${fmtNumero(v, casas(v, 1))} h`
  }
}
