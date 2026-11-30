import type pg from 'pg';
import { criarPool } from '../../plataforma/db/pool.js';

// Pedido 119 (L9, ADR 0020 revisão 12, R12-2): o pool do papel `dspd_api_capacidade` é aberto só aqui. Nenhum outro módulo o importa nem o passa ao módulo `acelerato/`
// (A3); a fronteira real é o privilégio do papel no banco (GRANT por coluna, sem acesso ao schema do Acelerato).
export function abrirPoolCapacidade(url: string, log: (msg: string, contexto: { aplicacao: string; erro: string }) => void): pg.Pool {
  return criarPool(url, { statementTimeoutMs: 10_000, max: 4, aplicacao: 'dspd-api-capacidade', log });
}
