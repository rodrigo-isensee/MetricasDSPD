import type { PessoaCapacidade } from '@metricas-dspd/contratos'
import { fmtPct } from '@/lib/formatar'
import { RegiaoRolavel, Secao } from '@/components/ui'
import { PESSOAS } from './textos'

/** Segundos em "h min". Só formata o que veio do DTO. */
const horas = (s: number) =>
  `${Math.floor(s / 3600)} h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')} min`
const pct = (n: number | null) => (n === null ? PESSOAS.semDado : fmtPct(n, 1))

/**
 * Tabela por pessoa no fim da Visão executiva (119 F2e, G1, F = B, G10, decisão H). Números do DTO; a única ordem é a do servidor
 * (alfabética, decisão F = B; o front não reordena nem tem controle de ordenação), sem cor de situação, sem total, sem meta e sem filtro de quem não apontou.
 */
export function TabelaPessoas({
  pessoas,
  nomesReais,
}: {
  pessoas: readonly PessoaCapacidade[]
  nomesReais: boolean
}) {
  return (
    <Secao id="por-pessoa" titulo={PESSOAS.titulo}>
      <div
        className="col-span-full flex flex-col gap-2 text-sm text-texto-2"
        data-testid="tabela-pessoas"
      >
        <p>{PESSOAS.naoEControle}</p>
        <p>{PESSOAS.comoLer}</p>
        {nomesReais && <p data-testid="aviso-nomes-reais">{PESSOAS.nomesReais}</p>}
        <RegiaoRolavel rotulo={PESSOAS.legenda}>
          <table className="w-full text-left text-sm text-texto">
            <caption className="sr-only">{PESSOAS.legenda}</caption>
            <thead>
              <tr>
                {PESSOAS.colunas.map((c) => (
                  <th key={c} scope="col" className="px-2 py-2 font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pessoas.map(({ nome, totais: t }, pos) => (
                <tr key={pos} className="border-t border-borda">
                  <th scope="row" className="px-2 py-2 font-normal">
                    {nome}
                    {t.amostraPequena && (
                      <span className="block text-xs text-texto-2">
                        {PESSOAS.amostra(t.diasNominais)}
                      </span>
                    )}
                  </th>
                  {[t.nominal, t.apontadas, t.extras, t.ausencia, t.disponivel].map((s, i) => (
                    <td key={i} className="px-2 py-2">
                      {horas(s)}
                    </td>
                  ))}
                  <td className="px-2 py-2">{pct(t.disponibilidadePct)}</td>
                  <td className="px-2 py-2">{pct(t.coberturaPct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </RegiaoRolavel>
      </div>
    </Secao>
  )
}
