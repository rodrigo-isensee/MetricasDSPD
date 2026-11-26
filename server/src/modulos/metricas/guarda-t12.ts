/**
 * Pedido 113 (E18.188, docs/architecture/113-t12-contrato.md, decisão 1): guarda do T12.
 * Enquanto `NOTA_T12_NA_RESPOSTA` for `false`, a chave `notas` não sai na resposta do T12 (modo real e mock), porque o front
 * fixado em `@metricas-dspd/contratos` 0.6.0 valida o `resultadoT12` fechado sem `notas`. Só publicação: `calcularT12` e a
 * biblioteca não mudam. Reversão: um PR pequeno muda a constante para `true` quando o front fixar a 0.7.0.
 */
import type { MetricaId } from '@metricas-dspd/contratos';

export const NOTA_T12_NA_RESPOSTA = false;

/** Tira a chave `notas` (a chave some do objeto, não vira `undefined`) do resultado do T12; as demais métricas passam intactas. */
export function comGuardaDaNotaT12(id: MetricaId, resultado: unknown, notaNaResposta: boolean): unknown {
  if (id !== 'T12' || notaNaResposta || resultado === null || typeof resultado !== 'object') return resultado;
  const semNotas = { ...(resultado as Record<string, unknown>) };
  delete semNotas.notas;
  return semNotas;
}
