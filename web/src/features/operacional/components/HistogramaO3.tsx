import type { ResultadoO3 } from '@metricas-dspd/contratos'
import { Histograma, REGUA, type MarcaNaCategoria } from '@/components/charts'
import { SeloAmostraPequena } from '@/components/ui'
import { NIVEIS_PERCENTIL, type PercentilPublicado } from '@/content/termos-base'
import { fmtDiasUteis, fmtInteiro } from '@/lib/formatar'

type Classe = ResultadoO3['classes'][number]
type Valor = { p50: number; p85: number; p95: number }

const traco = (n: PercentilPublicado): MarcaNaCategoria['traco'] =>
  REGUA.find((r) => r.nivel === n)?.traco === 'tracejado' ? 'tracejado' : 'solido'

/** Histograma do O3 de UM tipo. Faixas e a faixa de cada linha vêm do servidor; aqui só se desenha (CA-11). */
export function HistogramaO3({ classe: c, valor }: { classe: Classe; valor: Valor | undefined }) {
  const pequena = c.faixasDiasAmostraPequena
  const dasFaixas = c.faixasDias ?? pequena?.valor
  const linhas = c.faixasDasLinhas ?? c.faixasDasLinhasAmostraPequena?.valor
  if (!dasFaixas)
    return valor ? (
      <p className="text-sm text-texto-2" data-testid="o3-histograma-sem-dado" role="status">
        Sem dado para desenhar o histograma deste tipo.
      </p>
    ) : null
  const base = pequena?.n ?? c.n
  const faixas = dasFaixas.map(({ rotulo, de, ate, contagem }) => ({
    rotulo,
    min: de,
    max: ate,
    contagem,
  }))
  const marcas: MarcaNaCategoria[] =
    linhas && valor
      ? (['p50', 'p85'] as const).map((n) => ({
          categoria: linhas[n],
          rotulo: `${NIVEIS_PERCENTIL[n].nome}: ${fmtDiasUteis(valor[n], 0)}`,
          traco: traco(n),
        }))
      : []
  return (
    <div className="flex flex-col gap-2" data-testid="o3-histograma">
      {pequena && !valor && <SeloAmostraPequena n={pequena.n} />}
      <Histograma
        faixas={faixas}
        unidadeX="dias úteis"
        tituloX="Dias úteis até ficar pronto"
        tituloY="Itens"
        descricao={`Quantos itens ficaram prontos em cada faixa de dias úteis (${c.tipo})`}
        marcas={marcas}
        {...(linhas
          ? { cauda: { apos: linhas.p85, rotulo: 'Demoraram mais que o prazo seguro' } }
          : {})}
      />
      <p className="text-sm text-texto-2" data-testid="o3-base">
        Base: {fmtInteiro(base)} {base === 1 ? 'item entregue' : 'itens entregues'}, janela de 12
        semanas.
      </p>
    </div>
  )
}
