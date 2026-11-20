import { BlockList, isIPv4 } from 'node:net';

// P-110-36 (ADR 0020 revisão 8, R8-1): faixas CIDR IPv4 só privadas, para `APONTAMENTO_REDE_INTERNA` e `APONTAMENTO_PROXIES`.
const aInteiro = (ip: string): number => ip.split('.').reduce((a, o) => a * 256 + Number(o), 0);
// p vai de 0 a 32: em JS `<< 32` não zera (o deslocamento é módulo 32), então o prefixo 0 tem ramo próprio.
const mascara = (p: number): number => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
const BLOCOS_PRIVADOS: readonly [number, number][] = [[aInteiro('10.0.0.0'), 8], [aInteiro('172.16.0.0'), 12], [aInteiro('192.168.0.0'), 16]];
const CIDR = /^(\d{1,3}(?:\.\d{1,3}){3})\/(0|[1-9]\d?)$/;

/** `{ ip, prefixo }` se a faixa está INTEIRA dentro de 10/8, 172.16/12 ou 192.168/16, o prefixo é >= `prefixoMin` e o endereço não tem bits de host ligados; senão `null`. */
export function faixaPrivada(item: string, prefixoMin: number): { ip: string; prefixo: number } | null {
  const m = CIDR.exec(item);
  if (m === null || !isIPv4(m[1]!)) return null;
  const prefixo = Number(m[2]);
  if (prefixo > 32 || prefixo < prefixoMin) return null;
  // K-449 (A3): bits de host ligados (a máscara do próprio prefixo não zera o endereço) são recusados, em vez de aceitos em silêncio como a rede inteira.
  if (((aInteiro(m[1]!) & mascara(prefixo)) >>> 0) !== aInteiro(m[1]!)) return null;
  const dentro = BLOCOS_PRIVADOS.some(([base, p]) => prefixo >= p && ((aInteiro(m[1]!) & mascara(p)) >>> 0) === base);
  return dentro ? { ip: m[1]!, prefixo } : null;
}

/** Lista já validada por `faixaPrivada` (a configuração recusa a partida antes). */
export function blocoDeFaixas(itens: readonly string[]): BlockList {
  const lista = new BlockList();
  for (const item of itens) { const f = faixaPrivada(item, 0)!; lista.addSubnet(f.ip, f.prefixo, 'ipv4'); }
  return lista;
}
