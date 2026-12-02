import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { Secao } from '@/components/ui'
import { GraficoLinhas, type MesLinha, type SerieLinha } from './GraficoLinhas'
import {
  COR_COBERTURA,
  COR_DISPONIBILIDADE,
  EVOLUCAO as T,
  GRUPOS_SERIE,
  LINHA_SECAO,
} from './textos'

/** Mês `AAAA-MM` de cada versão de critério da resposta (o contrato já entrega só a família `capacidade`), com a descrição (T2.6). */
const criteriosPorMes = (dados: RespostaCapacidadeV2) => {
  const mapa = new Map<string, string>()
  for (const c of dados.criterios) {
    const mes = c.data.slice(0, 7)
    const antes = mapa.get(mes)
    mapa.set(mes, antes === undefined ? c.descricao : `${antes}; ${c.descricao}`)
  }
  return mapa
}

const SemDado = ({ titulo }: { titulo: string }) => (
  <div className="flex flex-col gap-1" data-testid="evolucao-sem-dado">
    <h3 className="text-sm font-semibold text-texto">{titulo}</h3>
    <p className="text-sm text-texto-2">{T.semDado}</p>
  </div>
)

/** Evolução histórica: gráfico 1 pelos `grupos` da série do investimento, gráfico 2 pela `serie` da capacidade. O front só lê. */
export function EvolucaoHistorica({ dados }: { dados: RespostaCapacidadeV2 }) {
  const criterios = criteriosPorMes(dados)
  const marcar = (mes: string, parcial: boolean): MesLinha => ({
    mes,
    parcial,
    criterio: criterios.get(mes),
  })

  const serieInv = dados.businessmap.investimento.serie
  const mesesInv = serieInv.map((p) => marcar(p.mes, p.parcial))
  const seriesGrupos: SerieLinha[] = GRUPOS_SERIE.filter((g) =>
    serieInv.some((p) => p.grupos?.some((x) => x.id === g.id)),
  ).map((g) => ({
    id: g.id,
    rotulo: g.rotulo,
    cor: g.cor,
    valores: serieInv.map((p) => p.grupos?.find((x) => x.id === g.id)?.pct ?? null),
  }))

  const serieCap = dados.businessmap.capacidade.serie
  const mesesCap = (serieCap ?? []).map((p) => marcar(p.mes, p.parcial))
  const seriesCap: SerieLinha[] = [
    {
      id: 'disponibilidade',
      rotulo: T.disponibilidade,
      cor: COR_DISPONIBILIDADE,
      valores: (serieCap ?? []).map((p) => p.disponibilidadePct),
    },
    {
      id: 'cobertura',
      rotulo: T.cobertura,
      cor: COR_COBERTURA,
      valores: (serieCap ?? []).map((p) => p.coberturaPct),
    },
  ]

  return (
    <Secao id="evolucao-historica" titulo={T.titulo} pergunta={LINHA_SECAO.evolucao}>
      <div className="col-span-full flex flex-col gap-3" data-testid="evolucao-historica">
        <p className="text-sm text-texto-2">{T.legenda}</p>
        <div className="cap-par" data-testid="par-evolucao">
          <div className="cap-cartao" data-testid="cartao-evolucao-grupos">
            {seriesGrupos.length === 0 ? (
              <SemDado titulo={T.graficoGrupos.titulo} />
            ) : (
              <GraficoLinhas
                titulo={T.graficoGrupos.titulo}
                tabela={T.graficoGrupos.tabela}
                meses={mesesInv}
                series={seriesGrupos}
                eixo={{ min: 0, max: 80 }}
                testid="grafico-grupos"
              />
            )}
          </div>
          <div className="cap-cartao" data-testid="cartao-evolucao-capacidade">
            {serieCap === undefined || serieCap.length === 0 ? (
              <SemDado titulo={T.graficoCapacidade.titulo} />
            ) : (
              <>
                <GraficoLinhas
                  titulo={T.graficoCapacidade.titulo}
                  tabela={T.graficoCapacidade.tabela}
                  meses={mesesCap}
                  series={seriesCap}
                  eixo={{ min: 80, max: 100 }}
                  testid="grafico-capacidade"
                />
                <p className="text-xs text-texto-2">{T.graficoCapacidade.eixo}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </Secao>
  )
}
