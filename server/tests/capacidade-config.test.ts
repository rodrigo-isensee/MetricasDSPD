import { describe, expect, it } from 'vitest';
import { carregarConfigApi } from '../src/plataforma/config.js';

// Pedido 119, L9 (E1.103, R12-2 e R12-3): a rota da aba Capacidade só existe com a URL do papel `dspd_api_capacidade`; o nome da pessoa segue o MESMO `APONTAMENTO_NOMES` (sem variável nova).
const BASE = { PG_API_URL: 'postgres://dspd_api:SENHA-SECRETA-119@127.0.0.1:5432/metricas' };

describe('PG_CAPACIDADE_URL', () => {
  it('ausente ou vazia = a rota não existe; com a URL do papel, a partida a aceita', () => {
    expect(carregarConfigApi({ ...BASE }).PG_CAPACIDADE_URL).toBeUndefined();
    expect(carregarConfigApi({ ...BASE, PG_CAPACIDADE_URL: '' }).PG_CAPACIDADE_URL).toBeUndefined();
    expect(carregarConfigApi({ ...BASE, PG_CAPACIDADE_URL: 'postgres://dspd_api_capacidade:x@h/db' }).PG_CAPACIDADE_URL).toContain('dspd_api_capacidade');
  });
  it('URL inválida recusa a partida citando só o nome da variável, nunca o valor', () => {
    let msg = '';
    try {
      carregarConfigApi({ ...BASE, PG_CAPACIDADE_URL: 'nao-e-url-SENHA-SECRETA-119' });
    } catch (e) {
      msg = (e as Error).message;
    }
    expect(msg).toContain('PG_CAPACIDADE_URL');
    expect(msg).not.toContain('SENHA-SECRETA-119');
  });
  it('o nome real continua sendo decidido só pelo APONTAMENTO_NOMES (a aba Capacidade não ganha interruptor próprio)', () => {
    expect(Object.keys(carregarConfigApi({ ...BASE })).filter((k) => /CAPACIDADE/.test(k))).toEqual([]);
    expect(carregarConfigApi({ ...BASE, HOST: '127.0.0.1', APONTAMENTO_NOMES: '1' }).APONTAMENTO_NOMES).toBe('1');
  });
});
