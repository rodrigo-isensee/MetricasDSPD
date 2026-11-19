import { describe, expect, it } from 'vitest';
import { clienteNaRedeInterna, criarRede } from '../src/modulos/apontamento/rede.js';

// P-110-36 (ADR 0020 revisão 8, R8-2): função pura de origem. Rede interna 10.0.0.0/8, proxies 10.244.0.0/16. Falha fechada em todo desvio.
const rede = criarRede(['10.0.0.0/8'], ['10.244.0.0/16']);
const dentro = (socket: string | undefined, xff?: string | string[]): boolean => clienteNaRedeInterna(socket, xff, rede);

describe('clienteNaRedeInterna', () => {
  it('cliente interno atrás de um proxy declarado', () => { expect(dentro('10.244.1.7', '10.20.1.5')).toBe(true); });
  it('cliente de fora forjando um IP interno à esquerda do X-Forwarded-For', () => {
    expect(dentro('10.244.1.7', '10.20.1.5, 200.1.2.3')).toBe(false);
  });
  it('dois saltos nossos: vale o primeiro fora de APONTAMENTO_PROXIES', () => {
    expect(dentro('10.244.1.7', '200.1.2.3, 10.244.3.3')).toBe(false);
    expect(dentro('10.244.1.7', '10.20.1.5, 10.244.3.3')).toBe(true);
  });
  it('sem X-Forwarded-For (front sem repassar) a cadeia só tem proxies: false', () => {
    expect(dentro('10.244.1.7')).toBe(false);
    expect(dentro('10.244.1.7', '10.244.2.2')).toBe(false);
  });
  it('cliente direto na API: vale o socket e o X-Forwarded-For é ignorado', () => {
    expect(dentro('10.20.1.5', '10.30.0.1')).toBe(true);
    expect(dentro('200.1.2.3', '10.20.1.5')).toBe(false);
    expect(dentro('10.20.1.5', '200.1.2.3')).toBe(true);
  });
  it('IPv4 mapeado em IPv6 é normalizado; outro IPv6, texto, item vazio e mais de 10 itens dão false', () => {
    expect(dentro('::ffff:10.244.1.7', '::ffff:10.20.1.5')).toBe(true);
    for (const xff of ['fd00::1', 'abc', '10.20.1.5,,', '', ' ', Array.from({ length: 11 }, () => '10.20.1.5').join(',')]) expect(dentro('10.244.1.7', xff), xff).toBe(false);
    expect(dentro('fd00::1', '10.20.1.5')).toBe(false);
    expect(dentro(undefined, '10.20.1.5')).toBe(false);
  });
  it('lixo à esquerda no X-Forwarded-For (A1 do QA): o nome fica oculto', () => {
    for (const xff of ['abc, 10.20.1.5', 'fd00::1, 10.20.1.5']) expect(dentro('10.244.1.7', xff), xff).toBe(false);
  });
  it('cabeçalho repetido (lista) vale como a junção na ordem', () => {
    expect(dentro('10.244.1.7', ['200.1.2.3', '10.20.1.5'])).toBe(true);
    expect(dentro('10.244.1.7', ['10.20.1.5', '200.1.2.3'])).toBe(false);
  });
});
