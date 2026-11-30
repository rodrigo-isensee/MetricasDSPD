import { CATEGORIAS_SEM_HORAS_BUSINESSMAP, type RespostaCapacidade } from '@metricas-dspd/contratos'
import { Secao } from '@/components/ui'
import { fmtNumero, fmtPct } from '@/lib/formatar'
import { IndicadorPlacar } from './IndicadorPlacar'
import {
  COR_CATEGORIA,
  MOVIMENTO_ESFORCO,
  PLACAR as T,
  ROTULO_CATEGORIA,
  SEM_HORAS_SUSTENTACAO,
} from './textos'

type Aceleratos = RespostaCapacidade['acelerato']['indicadores']
type Linha = RespostaCapacidade['businessmap']['placar']['linhas'][number]

const semHoras = (id: string) =>
  (CATEGORIAS_SEM_HORAS_BUSINESSMAP as readonly string[]).includes(id)

/** Esforço: % das horas e variação em p.p. como vêm do DTO. Sustentação não tem horas: traço e o texto da fonte, nunca 0% nem barra. */
export function Esforco({ linha }: { linha: Linha }) {
  if (semHoras(linha.categoria))
    return (
      <>
        <span aria-hidden="true">—</span>
        <span className="block text-xs text-texto-2">{SEM_HORAS_SUSTENTACAO}</span>
      </>
    )
  if (linha.pct === null) return <span>—</span>
  const mov = MOVIMENTO_ESFORCO[linha.movimento]
  return (
    <>
      <strong>{fmtPct(linha.pct, 1)}</strong>
      <span className="block text-xs text-texto-2">
        {linha.variacaoPp === null || !mov ? (
          T.semBase
        ) : (
          <>
            <span aria-hidden="true">{mov.simbolo} </span>
            {linha.variacaoPp > 0 ? '+' : ''}
            {fmtNumero(linha.variacaoPp, 1)} p.p. ({mov.texto})
          </>
        )}
      </span>
    </>
  )
}

/** Aba Placar: uma linha por categoria na ordem do DTO, com a frase da Leitura vinda do DTO (o front não calcula nada). */
export function Placar({ dados }: { dados: RespostaCapacidade }) {
  const frases = new Map(dados.leitura.linhas.map((l) => [l.categoria, l.frase]))
  // Os indicadores do Acelerato vêm do bloco `acelerato` e caem na linha indicada por `linhaPlacar`; nada é somado com o BusinessMap.
  const doAcelerato = new Map<string, Aceleratos>()
  for (const i of dados.acelerato.indicadores)
    doAcelerato.set(i.linhaPlacar, [...(doAcelerato.get(i.linhaPlacar) ?? []), i])
  return (
    <Secao id="placar" titulo={T.titulo}>
      <div className="col-span-full flex flex-col gap-3" data-testid="placar-capacidade">
        <p className="text-sm text-texto-2">{T.legenda}</p>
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
            {dados.businessmap.placar.linhas.map((l) => {
              const acelerato = doAcelerato.get(l.categoria) ?? []
              return (
                <tr key={l.categoria} data-testid="linha-placar" className="align-top">
                  <th scope="row" className="text-left font-normal">
                    <span
                      aria-hidden="true"
                      className="mr-2 inline-block size-3 rounded-sm"
                      style={{ background: COR_CATEGORIA[l.categoria] ?? '#94a3b8' }}
                    />
                    {ROTULO_CATEGORIA[l.categoria] ?? l.categoria}
                  </th>
                  <td data-testid="esforco-placar">
                    <Esforco linha={l} />
                  </td>
                  <td>
                    {l.indicadores.length > 0 && (
                      <ul className="flex flex-col gap-2">
                        {l.indicadores.map((i) => (
                          <IndicadorPlacar key={i.id} indicador={i} />
                        ))}
                      </ul>
                    )}
                    {acelerato.length > 0 && (
                      <ul
                        className="mt-2 flex flex-col gap-2"
                        aria-label={T.listaAcelerato}
                        data-testid="indicadores-acelerato"
                      >
                        {acelerato.map((i) => (
                          <IndicadorPlacar key={i.id} indicador={i} />
                        ))}
                      </ul>
                    )}
                  </td>
                  <td data-testid="leitura-placar">{frases.get(l.categoria) ?? T.semLeitura}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <ul className="text-xs text-texto-2" data-testid="notas-placar">
          {T.notas.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </Secao>
  )
}
