/**
 * Contas da mesma pessoa juntas na Capacidade (pedido 123, RH-CONTAS, fatia B3a, T2.5). Função pura, só BusinessMap.
 * Recebe uma entrada por conta e o mapa conta -> conta principal do grupo (`pessoa_ref` para `pessoa_ref_principal`), e devolve uma
 * entrada por pessoa, em ordem de chave. Só pseudônimos: sem nome, sem cadastro.
 *
 * `calcularCapacidadeTatico` não muda: com `dias` e `vigencias` concatenados, as regras do dia dão o resultado pedido:
 * - nominal e ausência uma vez só (vigência é `some`: vigências sobrepostas contam um dia útil, não dois);
 * - apontadas somadas (a soma diária junta as entradas da mesma data);
 * - extra pela soma do dia, `max(0, soma - J)` (P-RHC1, provisória até a resposta do dono; ver a versão de critério).
 * Conta fora do mapa fica como está.
 */
import { ordenarNeutro } from '../../core/ordenar'
import type { PessoaCapacidadeEntrada } from './capacidade-tatico'

export function juntarContasDaPessoa(
  pessoas: readonly PessoaCapacidadeEntrada[],
  principalDe: ReadonlyMap<string, string>,
): PessoaCapacidadeEntrada[] {
  const grupos = new Map<string, PessoaCapacidadeEntrada>()
  for (const p of pessoas) {
    const chave = principalDe.get(p.pessoaRef) ?? p.pessoaRef
    const atual = grupos.get(chave)
    grupos.set(chave, {
      pessoaRef: chave,
      dias: atual === undefined ? p.dias : [...atual.dias, ...p.dias],
      vigencias: atual === undefined ? p.vigencias : [...atual.vigencias, ...p.vigencias],
    })
  }
  return ordenarNeutro([...grupos.values()], (p) => [p.pessoaRef])
}
