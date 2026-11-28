export type { FonteMetricas, OpcoesObter } from './FonteMetricas'
export { FonteMetricasProvider, useFonte, useFonteOpcional } from './FonteMetricasProvider'
export {
  useMetrica,
  useOpcoesFiltro,
  useDataReferencia,
  useCriterios,
  useEstadoColeta,
  useHistoricoColetas,
  useMetricasEmCalibracao,
  useModoMock,
  useErroDePainelSimulado,
  type MetricaQuery,
  type EstadoMetrica,
} from './useMetrica'
export { useListaCards, PAGINA_LISTA_CARDS, type ListaCardsQuery } from './useListaCards'
export type { ListasCards, OpcoesListaCards } from './FonteMetricas'
export { lerModoMock, type ModoMock } from './simulacao'
export { HttpFonteMetricas, PAGINA_O2 } from './http/HttpFonteMetricas'
export { ErroApi } from './http/ErroApi'
export { SemDadoRealErro, motivoSemDadoReal } from './http/SemDadoRealErro'
export { filtrosParaQuery } from './http/filtrosParaQuery'
