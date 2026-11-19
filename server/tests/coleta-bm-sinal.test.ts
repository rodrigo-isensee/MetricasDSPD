import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CODIGO } from '../src/plataforma/job.js';

// Pedido 110 (E2.136, F3): contrato de job na entrada da coleta do BusinessMap. Teste de contrato sobre a fonte (a prova de comportamento
// com banco está em `coleta-bm-sinal.pg.test.ts`): sinais instalados com o `aoSair` que só fecha os pools, e trava ocupada saindo 3.
const fonte = readFileSync(new URL('../src/entradas/coleta-businessmap.ts', import.meta.url), 'utf8');
const linhaSinais = fonte.split('\n').find((l) => l.includes("instalarSinais('")) ?? '';

describe('entrada coleta-businessmap: contrato de job', () => {
  it('instala os sinais depois de criar os pools, e o aoSair fecha os pools sem drenar a outbox', () => {
    expect(fonte.indexOf("instalarSinais('coleta-businessmap'")).toBeGreaterThan(fonte.indexOf('poolRef = criarPool('));
    expect(linhaSinais).toContain('poolColetor?.end()');
    expect(linhaSinais).toContain('poolRef?.end()');
    expect(linhaSinais).not.toMatch(/drenarOutboxBusinessMap\(|await drenar\?\.\(\)/);
  });

  it('trava ocupada sai 3 (PARCIAL), uso 2 e o resto 1', () => {
    expect(fonte).toContain("e.codigo === 'uso' ? CODIGO.USO : e instanceof ErroColetaBm && e.codigo === 'trava' ? CODIGO.PARCIAL : CODIGO.ERRO");
    expect([CODIGO.USO, CODIGO.PARCIAL, CODIGO.ERRO]).toEqual([2, 3, 1]);
  });
});
