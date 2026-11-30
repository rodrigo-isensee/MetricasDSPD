/**
 * Cálculos da aba Apontamento (pedido 059, plano §3.7), todos pela biblioteca T2.5: nenhum na rota nem no front.
 * Exceção à regra de métrica individual aprovada pelo dono (2026-11-01), com as cláusulas o1 a o4: ordem neutra das
 * pessoas, utilização sem semáforo nem média por pessoa, percentual por pessoa só com 20 apontamentos ou mais. As
 * horas servem a capacidade, utilização e distribuição do tempo, nunca a esforço de entrega, velocidade, custo de
 * card ou meta. Não há percentil nem Monte Carlo aqui. Só BusinessMap.
 */
import type { PessoaRef, RespostaApontamento } from '@metricas-dspd/contratos'
import { gerarAchados } from './achados'
import { calcularCapacidade, jornadaDaCapacidadeNoDia } from './capacidade'
import { doTime, ordenarPorPessoa, somaSegundos } from './comum'
import { calcularDiario } from './diario'
import { calcularDistribuicao } from './distribuicao'
import { diasAtipicos, ehAtipico, filtrar } from './filtros'
import { calcularMatriz } from './matriz'
import { calcularQualidade } from './qualidade'
import type { EntradaApontamento } from './tipos'

export {
  gerarAchados,
  LIMIARES_ACHADO_PADRAO,
  LIMITE_ATIPICO_HORAS_PADRAO,
  LIMITE_ATIPICO_SEGUNDOS_PADRAO,
} from './achados'
export {
  calcularCapacidade,
  capacidadeDosDiasUteis,
  capacidadeMensal,
  capacidadePessoa,
  horasPorDiaSegundos,
  jornadaDaCapacidadeNoDia,
  utilizacao,
} from './capacidade'
export {
  calcularCapacidadeTatico,
  type CapacidadePessoaDia,
  type DiaCapacidade,
  type EntradaCapacidadeTatico,
  type ParametrosCapacidadeTatico,
  type PessoaCapacidadeEntrada,
  type ResultadoCapacidadeTatico,
  type TotaisCapacidade,
  type VigenciaRh,
} from './capacidade-tatico'
export { juntarContasDaPessoa } from './juntar-contas'
export {
  calcularSerieCapacidade,
  type BaseCapacidadeTatico,
  type EntradaSerieCapacidade,
  type MesCapacidade,
  type PontoSerieCapacidade,
  type ResultadoSerieCapacidade,
} from './capacidade-tatico-serie'
export { horas, ordenarPorPessoa, pctComPiso, somaSegundos } from './comum'
export { calcularDiario, faixaDoDia } from './diario'
export { calcularDistribuicao } from './distribuicao'
export {
  calcularGovernanca,
  calcularProvaReal,
  CATEGORIAS_PROPRIAS_GOVERNANCA,
  FINALIDADES_GOVERNANCA,
  type LinhaDaGovernanca,
  type ItemProvaReal,
  type LinhaGovernanca,
  type LinhaProvaReal,
  type ResultadoGovernanca,
  type ResultadoProvaReal,
} from './governanca'
export { diasAtipicos, ehAtipico, filtrar, flagsEfetivas } from './filtros'
export { entregasDoMes, type EntregaDoMes } from './entregas'
export {
  calcularGrupos,
  CATEGORIAS_DOS_GRUPOS,
  IDS_GRUPOS,
  type GrupoInvestimento,
  type IdGrupoInvestimento,
  type ResultadoGrupos,
} from './grupos'
export {
  calcularCruzamentos,
  IDS_CRUZAMENTOS,
  type EntradaCruzamentos,
  type EstadoCruzamento,
  type IdCruzamento,
  type IndicadorDoCruzamento,
  type ResultadoCruzamento,
} from './cruzamentos'
export { calcularMatriz } from './matriz'
export {
  calcularInvestimento,
  mesAnterior,
  NAO_CLASSIFICADO,
  type CategoriaInvestimento,
  type EntradaInvestimento,
  type LinhaInvestimento,
  type MesDaSerie,
  type MovimentoEsforco,
  type ResultadoInvestimento,
} from './investimento'
export {
  calcularPlacar,
  leituraDaLinha,
  situacaoDoIndicador,
  type DirecaoIndicador,
  type EntradaPlacar,
  type IndicadorEntrada,
  type IndicadorPlacar,
  type LinhaPlacar,
  type ResultadoPlacar,
  type SituacaoIndicador,
  type UnidadeIndicador,
} from './placar'
export { calcularQualidade } from './qualidade'
export {
  calcularRetrabalho,
  CATEGORIAS_CORRECAO,
  type EntradaRetrabalho,
  type LinhaRetrabalho,
  type ResultadoRetrabalho,
  type RetrabalhoEquipe,
  type RetrabalhoMes,
  type RetrabalhoRecorte,
} from './retrabalho'
export {
  CLASSES_REGULARIDADE,
  classeDoDia,
  periodoAtivoDe,
  regularidadeMensal,
  VERSAO_REGULARIDADE,
} from './regularidade'
export type {
  ClasseDoMes,
  ClasseRegularidade,
  DiaRegularidade,
  EntradaRegularidade,
  EstadoMesRegularidade,
  ParametrosRegularidade,
  RegularidadeMes,
} from './regularidade'
export type {
  DimApontamento,
  EntradaApontamento,
  FiltrosApontamento,
  LimiaresAchado,
  LinhaApontamento,
} from './tipos'

export type CalculoApontamento = Pick<
  RespostaApontamento,
  'kpis' | 'distribuicao' | 'qualidade' | 'matriz' | 'capacidade' | 'diario' | 'achados'
>

/** Capacidade do recorte por equipe (K-743): sem mês nem pessoa, logo sem utilização e sem o achado dela. */
const capacidadeSemUtilizacao = (e: EntradaApontamento): CalculoApontamento['capacidade'] => ({
  horasPorDiaSegundos: jornadaDaCapacidadeNoDia(e.periodo.ate, e.calendario),
  mensal: [],
  porPessoa: [],
  leituraRelativa: true,
})

/**
 * Calcula os blocos da resposta de `GET /api/apontamento` a partir das linhas sem filtro. O recorte principal é o
 * período com todos os filtros; o mapa diário usa a própria janela e só os filtros de pessoa, equipe e setor (CA-4, K-286, K-337); o valor atípico é
 * decidido sobre o dia inteiro da pessoa, antes dos filtros. Moldura da resposta (versão, frescor, opções, critérios)
 * é da rota.
 */
export function calcularApontamento(e: EntradaApontamento): CalculoApontamento {
  const atipicos = diasAtipicos(e.linhas, e.limiteAtipicoSegundos)
  const rotulos = new Map(e.pessoas.map((p) => [p.pessoaRef, p.rotulo]))
  const emOrdem = <T extends { pessoaRef: PessoaRef }>(itens: readonly T[]) =>
    ordenarPorPessoa(itens, rotulos, e.nomesReais)

  const noPeriodo = e.linhas.filter((l) => l.data >= e.periodo.de && l.data <= e.periodo.ate)
  const recorte = filtrar(noPeriodo, e.filtros, atipicos)
  const naJanela = e.linhas.filter((l) => l.data >= e.diario.de && l.data <= e.diario.ate)
  const doDiario = filtrar(naJanela, e.filtros, atipicos, 'diario')

  const distribuicao = calcularDistribuicao(recorte)
  const qualidade = calcularQualidade(recorte, atipicos)
  const matriz = calcularMatriz(recorte, e.nivelMatriz)
  // K-743 (decisão do dono P-118-B): com equipe escolhida a tela mostra só horas apontadas; capacidade e utilização
  // ficam no consolidado e no recorte por setor, onde a pessoa conta uma vez (por equipe ela contaria em dobro)
  const porEquipe = (e.filtros.equipe?.length ?? 0) > 0
  const capacidade = porEquipe
    ? capacidadeSemUtilizacao(e)
    : calcularCapacidade(recorte, e.calendario, e.periodo, e.ultimaColetaOk)
  const diario = calcularDiario(doDiario, e.calendario, e.diario, e.limiteAtipicoSegundos, atipicos)

  const marcadas = recorte.filter((l) => ehAtipico(l, atipicos))
  const kpis = {
    segundos: somaSegundos(recorte),
    apontamentos: recorte.length,
    // só o time: `outra-area` soma várias pessoas e não é uma pessoa ativa
    pessoasAtivas: new Set(doTime(recorte).map((l) => l.pessoaRef)).size,
    completos: qualidade.geral.completos,
    atipicos: marcadas.length,
  }
  const diasAtipicosNoRecorte = new Set(doTime(marcadas).map((l) => `${l.pessoaRef}|${l.data}`))
    .size

  return {
    kpis,
    distribuicao,
    qualidade: { ...qualidade, porPessoa: emOrdem(qualidade.porPessoa) },
    matriz: { ...matriz, linhas: emOrdem(matriz.linhas) },
    capacidade: { ...capacidade, porPessoa: emOrdem(capacidade.porPessoa) },
    diario: { ...diario, linhas: emOrdem(diario.linhas) },
    achados: gerarAchados(
      {
        distribuicao,
        qualidade,
        capacidade,
        diasAtipicos: diasAtipicosNoRecorte,
        limiteAtipicoSegundos: e.limiteAtipicoSegundos,
      },
      e.limiares,
    ),
  }
}
export {
  CATEGORIA_REGULATORIO,
  calcularIndicadoresCategoria,
  type CategoriaDeCard,
  type IndicadoresCategoria,
  type IndicadoresDaCategoria,
} from './indicadores-categoria'
export { indicadoresParaPlacar, itensEntregues, type ExtrasDoPlacar } from './indicadores-placar'
export {
  ESCALA_PADRAO_ESFORCO,
  FAIXAS,
  calcularPorFaixa,
  faixaDoEsforco,
  type EntregaParaFaixa,
  type EscalaEsforco,
  type Faixa,
  type ResultadoDaFaixa,
  type ResultadoFaixa,
  type ResultadoPorFaixa,
} from './faixa'
export {
  esforcoNaEntrega,
  inicioDaLeituraDoEsforco,
  type EsforcoNaEntrega,
  type OrigemDoEsforco,
  type VersaoDoEsforco,
} from './esforco-na-entrega'
export {
  calcularCusto,
  type CustoAdministrativo,
  type CustoPorEntrega,
  type CustoPorFaixa,
  type EntradaCusto,
  type EntregaComHoras,
  type MotivoSemDado,
  type ResultadoCusto,
} from './custo'
