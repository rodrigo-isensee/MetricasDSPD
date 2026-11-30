export { rotasMetricas, filtrosPadraoDe, type DepsRotasMetricas } from './rotas.js';
export type { ExtensoesMetricas } from '@metricas-dspd/metricas';
export { ServicoMetricas, type ContextosDaCapacidade, type DepsServico } from './servico.js';
export { normalizar, MAX_RESULTADOS, TTL_VERSAO_MS } from './servico.js';
export { type FontePesquisa, type LeituraPesquisa } from './fonte-pesquisa.js';
export { criarFontePesquisaReal, lerBasePesquisa, TTL_PESQUISA_MS } from './repositorio-pesquisa.js';
