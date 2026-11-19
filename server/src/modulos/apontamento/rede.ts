import { isIPv4, type BlockList } from 'node:net';
import { blocoDeFaixas } from '../../plataforma/faixas-ip.js';

// P-110-36 (ADR 0020 revisão 8, R8-2): o nome real só sai se o endereço real do cliente está na rede interna. Falha fechada em todo desvio; nenhum IP vai a log.
export type RedeDaAba = { interna: BlockList; proxies: BlockList };
const MAX_SALTOS = 10;

export const criarRede = (interna: readonly string[], proxies: readonly string[]): RedeDaAba => ({ interna: blocoDeFaixas(interna), proxies: blocoDeFaixas(proxies) });
const normalizar = (ip: string): string => ip.replace(/^::ffff:/i, '');

/**
 * `X-Forwarded-For` lido da direita para a esquerda, pulando só os saltos de `APONTAMENTO_PROXIES`; o primeiro endereço fora deles é o cliente.
 * Cadeia só de proxies, item vazio ou não IPv4 (inclusive IPv6) e mais de 10 itens dão `false`. `X-Real-IP` e congêneres são ignorados.
 */
export function clienteNaRedeInterna(ipDoSocket: string | undefined, xff: string | string[] | undefined, rede: RedeDaAba): boolean {
  const itens = xff === undefined ? [] : (Array.isArray(xff) ? xff.join(',') : xff).split(',').map((i) => normalizar(i.trim()));
  if (ipDoSocket === undefined || itens.length > MAX_SALTOS) return false;
  const cadeia = [normalizar(ipDoSocket), ...itens.reverse()];
  if (!cadeia.every((ip) => isIPv4(ip))) return false;
  const cliente = cadeia.find((ip) => !rede.proxies.check(ip, 'ipv4'));
  return cliente !== undefined && rede.interna.check(cliente, 'ipv4');
}
