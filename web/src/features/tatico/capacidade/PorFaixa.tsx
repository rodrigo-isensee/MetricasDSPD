import type { RespostaCapacidade } from '@metricas-dspd/contratos'
import { RegiaoRolavel, Secao } from '@/components/ui'
import { fmtData, fmtInteiro, fmtUmaCasa } from '@/lib/formatar'
import {
  acimaDeXg,
  amostraInsuficiente,
  criterioDaFaixa,
  marcaDeCriterio,
  nomeDaFaixa,
  notaCusto,
  POR_FAIXA as T,
  primeiroLido,
  semEsforco,
} from './textosFaixa'

/**
 * Bloco "Por faixa de esforço" (K916-F1): mediana do ciclo e custo médio estimado por faixa de tamanho, só stories do BusinessMap.
 * Linhas na ordem do contrato (a escala PP a XG, que o schema garante), sem ordenar, sem cor, sem pessoa. Faixa `semDado` mostra o
 * texto de amostra insuficiente, nunca 0 nem célula vazia. O front não calcula nada: tudo vem do contrato.
 */
export function PorFaixa({
  bloco,
  valorHoraReais,
}: {
  bloco: RespostaCapacidade['businessmap']['porFaixa']
  valorHoraReais?: number | undefined
}) {
  if (!bloco || bloco.faixas.length === 0)
    return (
      <Secao id="por-faixa" titulo={T.titulo}>
        <p className="col-span-full text-sm text-texto-2" data-testid="por-faixa-sem-dado">
          {T.semDado}
        </p>
      </Secao>
    )
  const data = fmtData(bloco.vigenteDesde)
  const limite = (faixa: string) => bloco.escala.find((e) => e.faixa === faixa)?.ateHoras
  return (
    <Secao id="por-faixa" titulo={T.titulo}>
      <div className="col-span-full flex flex-col gap-3" data-testid="por-faixa">
        <p className="text-sm text-texto-2">{T.subtitulo}</p>
        <p className="text-sm text-texto" data-testid="por-faixa-criterio">
          {criterioDaFaixa(bloco.escala)}
        </p>
        <p className="text-xs text-texto-2" data-testid="por-faixa-ajuda">
          {T.ajuda}
        </p>
        <RegiaoRolavel rotulo={T.titulo} testid="por-faixa-rolagem">
          <table className="w-full text-sm">
            <caption className="sr-only">{T.titulo}</caption>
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
              {bloco.faixas.map((f) => (
                <tr key={f.faixa} data-testid="linha-faixa">
                  <th scope="row" className="text-left font-normal">
                    {nomeDaFaixa(f.faixa, limite(f.faixa))}
                  </th>
                  <td>{fmtInteiro(f.n)}</td>
                  {f.semDado || f.cicloMedianaDias === null ? (
                    <td colSpan={2} data-testid="faixa-sem-dado">
                      {amostraInsuficiente(f.n)}
                    </td>
                  ) : (
                    <>
                      <td>{fmtUmaCasa(f.cicloMedianaDias)} dias</td>
                      {f.custoMedioReais === null ? (
                        <td data-testid="faixa-sem-valor-hora">{T.semValorHora}</td>
                      ) : (
                        <td>R$ {fmtInteiro(Math.round(f.custoMedioReais))}</td>
                      )}
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </RegiaoRolavel>
        <p className="text-sm text-texto" data-testid="por-faixa-acima">
          {acimaDeXg(bloco.acimaDeXg)}
        </p>
        <p className="text-sm text-texto" data-testid="por-faixa-sem-esforco">
          {semEsforco(bloco.semEsforco)}
        </p>
        {bloco.esforcoPrimeiroLido > 0 && (
          <p className="text-sm text-texto" data-testid="por-faixa-primeiro-lido">
            {primeiroLido(bloco.esforcoPrimeiroLido)}
          </p>
        )}
        <p className="text-xs text-texto-2" data-testid="por-faixa-marca">
          {marcaDeCriterio(data)}
        </p>
        <p className="text-xs text-texto-2" data-testid="por-faixa-nota-custo">
          {notaCusto(valorHoraReais)}
        </p>
      </div>
    </Secao>
  )
}
