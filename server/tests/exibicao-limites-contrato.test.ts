import { describe, expect, it } from 'vitest';
import * as limite from '../src/modulos/exibicao/limite.js';

// Pedido 122, B3b-2 (QA E1.111; ADR 0040, S5; decisão do dono de 10:26: sem código de edição, então sem limite de falhas de código): o número do contrato do limite de gravações,
// fixado por literal. Os testes de exibicao-escrita usam as constantes do código nos laços, e então mudar `MAX_GRAVACOES` mudaria o teste junto; aqui o número é escrito à mão.
describe('limite de gravações da marcação (S5): o número do contrato, não o da constante', () => {
  it('60 gravações por hora esgotam', () => {
    expect(limite.MAX_GRAVACOES).toBe(60);
    expect(limite.JANELA_GRAVACOES_MS).toBe(60 * 60 * 1000);
  });

  it('a 60.ª gravação esgota e a 59.ª não (comportamento, com o número escrito à mão)', () => {
    const g = limite.criarLimites();
    for (let i = 0; i < 59; i++) g.registrarGravacao(1000 + i);
    expect(g.gravacoesEsgotadas(2000)).toBe(false);
    g.registrarGravacao(1059);
    expect(g.gravacoesEsgotadas(2000)).toBe(true);
  });
});
