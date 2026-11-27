import { VERSOES_DO_APONTAMENTO } from '@metricas-dspd/metricas/core';

export interface CriterioDaAba { id: string; data: string; descricao: string }

/**
 * Junta as versões de critério do apontamento que moram no código (T2.6) às do banco, em ordem de data, sem repetir id. O `id` leva o prefixo da
 * família (`calendario-` para a capacidade, que o front lê nos gráficos de capacidade). A API não lê o ambiente: a ocultação na homologação (42a) é do front, que esconde todo aviso de critério sem
 * `VITE_MARCAS_CRITERIO`; o campo `ocultaNaHomologacao` fica no dado, sem uso aqui.
 */
export function juntarCriteriosDoCodigo(doBanco: readonly CriterioDaAba[]): CriterioDaAba[] {
  const doCodigo = VERSOES_DO_APONTAMENTO
    .map((v) => ({ id: `${v.familia}-${v.id}`, data: v.data, descricao: v.descricao }));
  const vistos = new Set(doBanco.map((c) => c.id));
  return [...doBanco, ...doCodigo.filter((c) => !vistos.has(c.id))]
    .sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
