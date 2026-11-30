import type { InvestimentoCapacidade } from '@metricas-dspd/contratos'
import { Secao } from '@/components/ui'
import { fmtHoras } from '@/features/apontamento/formatar'
import { GOVERNANCA as T, ROTULO_CATEGORIA } from './textos'

const horas = (segundos: number | null) => (segundos === null ? T.traco : fmtHoras(segundos))

/** Bloco Governança × finalidade: valores prontos do DTO; a coluna do Unidesk nunca mostra número; Sustentação vem do Acelerato. */
export function Governanca({ governanca }: { governanca: InvestimentoCapacidade['governanca'] }) {
  return (
    <Secao id="governanca" titulo={T.titulo}>
      <div className="col-span-full flex flex-col gap-3" data-testid="governanca">
        {governanca ? (
          <>
            <table className="w-full text-sm" aria-label={T.tabela}>
              <thead>
                <tr>
                  {T.colunas.map((h) => (
                    <th key={h} scope="col" className="text-left font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {governanca.linhas.map((l) => (
                  <tr key={l.categoria} data-testid="linha-governanca">
                    <th scope="row" className="text-left font-normal">
                      {ROTULO_CATEGORIA[l.categoria] ?? l.categoria}
                    </th>
                    <td>{horas(l.projetoPpm)}</td>
                    <td>{horas(l.categoriaPropria)}</td>
                    <td>{T.semDado}</td>
                    <td>{horas(l.total)}</td>
                  </tr>
                ))}
                <tr data-testid="linha-governanca-sustentacao">
                  <th scope="row" className="text-left font-normal">
                    {T.sustentacao.categoria}
                  </th>
                  <td>{T.traco}</td>
                  <td>{T.traco}</td>
                  <td>{T.semDado}</td>
                  <td>{T.sustentacao.valor}</td>
                </tr>
              </tbody>
            </table>
            {governanca.semProjetoSegundos > 0 && (
              <p className="text-sm text-texto-2" data-testid="governanca-sem-projeto">
                {T.semProjeto(fmtHoras(governanca.semProjetoSegundos))}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-texto-2" data-testid="governanca-sem-dado">
            {T.semDado}
          </p>
        )}
      </div>
    </Secao>
  )
}
