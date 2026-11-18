export { estadoColeta, historicoColetas, ultimaColetaOk } from './servico.js';
export { consumidorColetaConcluida, fecharColeta, TIPO_COLETA_CONCLUIDA, type AvisoColeta, type StatusFinal } from './concluida.js';
export { lerVersoes, lerMarcaDagua as marcaDagua } from './repositorio.js';
export { consumidoresBusinessMap, drenarOutboxBusinessMap, type OpcoesDrenar } from './drenar.js';
export { rotasOperacao, type DepsOperacao } from './rotas.js';
