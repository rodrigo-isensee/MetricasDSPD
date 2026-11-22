import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Pedido 110 (E2.22, volta 1): as 3 entradas de coleta do BusinessMap drenam a outbox no `finally`, antes de fechar o pool, para rodar também
// quando a coleta fecha como falha e relança (erro interno). Teste de contrato sobre a fonte: apagar a drenagem, tirá-la do `finally`, ordená-la
// depois do `pool.end` ou trocar o pool do coletor pelo de referência derruba o teste.
const fonte = (nome: string): string => readFileSync(new URL(`../src/entradas/${nome}.ts`, import.meta.url), 'utf8');
const finalmente = (s: string): string => s.slice(s.lastIndexOf('} finally {'));

describe.each([
  ['coleta-businessmap', 'poolColetor', 'poolColetor?.end()'],
  ['apontamento-businessmap', 'pool', 'pool?.end()'],
  ['carga-toque-businessmap', 'pool', 'pool?.end()'],
  ['varredura-businessmap', 'pool', 'pool?.end()'],
])('entrada %s drena a outbox no finally', (nome, nomePool, fechar) => {
  const s = fonte(nome);
  const f = finalmente(s);

  it('importa e chama drenarOutboxBusinessMap uma única vez, com o pool do coletor', () => {
    expect(s.match(/drenarOutboxBusinessMap\(/g)).toHaveLength(1);
    expect(s).toContain(`drenarOutboxBusinessMap({ pool: ${nomePool}!,`);
    expect(s).not.toMatch(/poolRef!/);
  });

  it('a drenagem roda no finally (caminho de sucesso e de erro interno), antes de fechar o pool', () => {
    expect(f).toContain('await drenar?.()');
    expect(f.indexOf('await drenar?.()')).toBeLessThan(f.indexOf(fechar));
  });

  it('o try não drena (só o finally), para não drenar duas vezes', () => {
    const corpo = s.slice(0, s.lastIndexOf('} finally {'));
    expect(corpo).not.toContain('await drenar');
    expect(corpo).not.toMatch(/await drenarOutboxBusinessMap/);
  });
});

describe('entrada worker', () => {
  it('usa consumidoresBusinessMap (um só registro, o mesmo da drenagem dos jobs)', () => {
    const s = fonte('worker');
    expect(s).toContain('consumidoresBusinessMap(log)');
    expect(s).not.toContain('new RegistroConsumidores');
    expect(s).not.toContain('consumidorColetaConcluida');
  });
});
