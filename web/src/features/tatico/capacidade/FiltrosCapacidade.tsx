import type { ReactNode } from 'react'
import { Botao } from '@/components/ui'
import { fmtMes } from '@/lib/formatar'
import { FILTROS } from './textos'

export interface EquipeCapacidade {
  equipe: string
  rotulo: string
}

interface Props {
  /** Meses `AAAA-MM` oferecidos (do mais novo ao mais antigo). */
  meses: readonly string[]
  /** Equipes além de "Todas as equipes" (que vem sempre primeiro e é o padrão): uma por vez, nunca lado a lado (G3). */
  equipes: readonly EquipeCapacidade[]
  mes: string
  equipe: string
  onMes: (mes: string) => void
  onEquipe: (equipe: string) => void
  onRestaurar: () => void
  onImprimir: () => void
  /** Botões de exportar, entre Restaurar e Imprimir (protótipo: tudo numa linha). */
  exportar?: ReactNode
  /** Nota da linha de base, à direita da linha, em letra pequena. */
  nota?: ReactNode
}

const CLASSE_CAMPO = 'alvo rounded-md border border-borda-controle bg-superficie px-2 font-normal'

/** Filtros da aba Capacidade/Tático: período em lista de meses, equipe (uma por vez), Restaurar e Imprimir. */
export function FiltrosCapacidade({
  meses,
  equipes,
  mes,
  equipe,
  onMes,
  onEquipe,
  onRestaurar,
  onImprimir,
  exportar,
  nota,
}: Props) {
  return (
    <div
      role="group"
      aria-label={FILTROS.rotulo}
      className="cap-filtros"
      data-testid="filtros-capacidade"
    >
      <label className="flex flex-col gap-1 text-sm font-medium">
        {FILTROS.mes}
        <select value={mes} onChange={(e) => onMes(e.target.value)} className={CLASSE_CAMPO}>
          {meses.map((m) => (
            <option key={m} value={m}>
              {fmtMes(m)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        {FILTROS.equipe}
        <select value={equipe} onChange={(e) => onEquipe(e.target.value)} className={CLASSE_CAMPO}>
          <option value="todas">{FILTROS.todas}</option>
          {equipes.map((q) => (
            <option key={q.equipe} value={q.equipe}>
              {q.rotulo}
            </option>
          ))}
        </select>
      </label>
      <Botao onClick={onRestaurar}>{FILTROS.restaurar}</Botao>
      {exportar}
      <Botao onClick={onImprimir}>{FILTROS.imprimir}</Botao>
      {nota}
    </div>
  )
}
