import type { InvestimentoCapacidade } from '@metricas-dspd/contratos'
import { Secao } from '@/components/ui'
import { fmtHoras } from '@/features/apontamento/formatar'
import { GOVERNANCA as T, LINHA_SECAO, ROTULO_CATEGORIA } from './textos'

const horas = (segundos: number | null) => (segundos === null ? T.traco : fmtHoras(segundos))

type Prova = NonNullable<NonNullable<InvestimentoCapacidade['governanca']>['provaReal']>

/** Prova real (GV-F2): só comparação, fora de qualquer soma; a marca "menos de X h" (X vem de limiteSegundos) é texto. Sem `provaReal` ou sem projetos, nada aparece. */
function ProvaReal({ prova }: { prova: Prova }) {
  const P = T.prova
  const limite = fmtHoras(prova.limiteSegundos, 0)
  return (
    <section className="flex flex-col gap-2" data-testid="prova-real" aria-label={P.rotulo}>
      <h3 className="text-sm font-semibold">{P.rotulo}</h3>
      <table className="w-full text-sm" aria-label={P.tabela}>
        <thead>
          <tr>
            {P.colunas.map((h) => (
              <th key={h} scope="col" className="text-left font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {prova.projetos.map((p) => (
            <tr key={p.cardId} data-testid="linha-prova-real">
              <th scope="row" className="text-left font-normal">
                {p.titulo ?? P.projeto(p.cardId)}
              </th>
              <td>{fmtHoras(p.segundosMes)}</td>
              <td>{fmtHoras(p.segundosAcumulados)}</td>
              <td>{p.abaixoDoLimite ? P.abaixo(limite) : P.naoAbaixo(limite)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-texto-2">{P.nota}</p>
    </section>
  )
}

/** Bloco Governança × finalidade: valores prontos do DTO; a coluna do Unidesk nunca mostra número; Sustentação vem do Acelerato. */
export function Governanca({ governanca }: { governanca: InvestimentoCapacidade['governanca'] }) {
  return (
    <Secao id="governanca" titulo={T.titulo} pergunta={LINHA_SECAO.governanca}>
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
                      {ROTULO_CATEGORIA[l.categoria]}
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
            {governanca.provaReal && governanca.provaReal.projetos.length > 0 && (
              <ProvaReal prova={governanca.provaReal} />
            )}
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
