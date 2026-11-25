import type { FaixaHistograma } from '@metricas-dspd/contratos'
import { Barras, type CategoriaBarra, type MarcaNaCategoria, type SerieBarra } from './Barras'
import { PADROES, corNaPosicao, type Padrao } from './tema'

interface Props {
  faixas: readonly FaixaHistograma[]
  /** Unidade do eixo x ("dias úteis", "dias"). */
  unidadeX: string
  /** O que cada item é ("itens", "frentes"). */
  unidadeY?: string
  /** Título visível do eixo X. */
  tituloX?: string
  /** Título visível do eixo Y. */
  tituloY?: string
  descricao: string
  altura?: number
  /** Linhas verticais nas faixas indicadas pelo servidor (O3: tempo típico e prazo seguro). */
  marcas?: readonly MarcaNaCategoria[]
  /** Rótulo da faixa a partir da qual vem a cauda (as faixas à direita dela) e o texto da legenda. */
  cauda?: { apos: string; rotulo: string }
}

/**
 * Histograma de UMA granularidade e UMA classe (nunca story, frente e projeto juntos). As faixas
 * já vêm calculadas pela biblioteca: este componente só desenha. Com `empilhado`, uma série por classe
 * (cor + padrão + legenda).
 */
export function Histograma({
  faixas,
  unidadeX,
  unidadeY = 'itens',
  tituloX,
  tituloY,
  descricao,
  altura = 220,
  marcas,
  cauda,
}: Props) {
  const iCauda = cauda ? faixas.findIndex((f) => f.rotulo === cauda.apos) : -1
  const classes = [...new Set(faixas.flatMap((f) => (f.empilhado ?? []).map((e) => e.classe)))]
  const empilhado = classes.length > 0
  const series: SerieBarra[] = empilhado
    ? classes.map((c, i) => ({
        chave: c,
        rotulo: c,
        cor: corNaPosicao(i),
        padrao: PADROES[i % PADROES.length] as Padrao,
      }))
    : [{ chave: 'contagem', rotulo: unidadeY, cor: 1 }]
  const categorias: CategoriaBarra[] = faixas.map((f, i) => ({
    rotulo: f.rotulo,
    ...(iCauda >= 0 && i > iCauda ? { cauda: true } : {}),
    valores: empilhado
      ? Object.fromEntries(
          classes.map((c) => [c, f.empilhado?.find((e) => e.classe === c)?.contagem ?? 0]),
        )
      : { contagem: f.contagem },
  }))
  return (
    <Barras
      categorias={categorias}
      series={series}
      modo={empilhado ? 'empilhado' : 'agrupado'}
      somaTotal={empilhado}
      unidade={unidadeY}
      {...(tituloX ? { tituloX } : {})}
      {...(tituloY ? { tituloY } : {})}
      todosRotulos
      descricao={`${descricao} (faixas em ${unidadeX})`}
      altura={altura}
      espaco={2}
      semLegenda={!empilhado && !marcas?.length && iCauda < 0}
      {...(marcas ? { marcasNaCategoria: marcas } : {})}
      {...(cauda && iCauda >= 0 ? { rotuloCauda: cauda.rotulo } : {})}
    />
  )
}
