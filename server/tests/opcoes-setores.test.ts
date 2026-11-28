import { describe, expect, it } from 'vitest';
import { opcoesFiltroFluxoSchema } from '@metricas-dspd/contratos';
import { opcoesFiltro } from '../src/modulos/referencia/servico.js';
import { ROTULOS_SETOR, SETORES_FECHADOS } from '../src/modulos/referencia/setor.js';
import { lerSetoresBM } from '../src/modulos/referencia/repositorio.js';
import type { Consultavel } from '../src/plataforma/db/pool.js';

// L10a do pedido 097 (E7): opcoes.setores. Nomes inventados; nada contra a base real.
const SETOR = 'setor_quadro';
const db = (setores: { codigo: string; rotulo: string }[], consultas: string[] = []): Consultavel => ({
  query: async (texto: string, valores?: unknown[]) => {
    consultas.push(texto);
    if (texto.includes('ref_dominio') && valores?.[0] === SETOR) return { rows: setores };
    if (texto.includes('ref_dominio')) return { rows: [] };
    if (texto.includes('min(')) return { rows: [{ inicio: null }] };
    return { rows: [] };
  },
}) as unknown as Consultavel;
const AGORA = new Date('2026-11-12T12:00:00-03:00');

describe('opcoes.setores (097 L10a)', () => {
  it('lista vazia enquanto o dicionário não tem linhas (P-097-9), e a resposta segue válida no contrato', async () => {
    const o = await opcoesFiltro(db([]), 'businessmap', AGORA);
    expect(o).toMatchObject({ setores: [] });
    expect(opcoesFiltroFluxoSchema.safeParse(o).success).toBe(true);
  });

  it('id = slug do nome, ordem alfabética, e a linha repetida do mesmo quadro vira uma opção só', async () => {
    const o = await opcoesFiltro(db([
      { codigo: '27', rotulo: 'Plataformas' }, { codigo: '31', rotulo: 'Ciência de Dados' }, { codigo: '27', rotulo: 'Plataformas' },
    ]), 'businessmap', AGORA);
    expect((o as { setores: unknown }).setores).toEqual([{ id: 'ciencia-de-dados', nome: 'Ciência de Dados' }, { id: 'plataformas', nome: 'Plataformas' }]);
  });

  it('nome cujo slug é vazio (só pontuação) não vira opção, e os demais seguem', async () => {
    const o = await opcoesFiltro(db([{ codigo: '1', rotulo: '???' }, { codigo: '27', rotulo: 'Plataformas' }]), 'businessmap', AGORA);
    expect((o as { setores: unknown }).setores).toEqual([{ id: 'plataformas', nome: 'Plataformas' }]);
  });

  it('a leitura do banco ignora código não numérico, rótulo com sobrenome, com arroba ou vazio', async () => {
    const r = await lerSetoresBM(db([
      { codigo: 'x', rotulo: 'Plataformas' }, { codigo: '1', rotulo: 'Plataformas - SILVA' }, { codigo: '2', rotulo: 'a@b.com' },
      { codigo: '3', rotulo: '  ' }, { codigo: '23', rotulo: 'Sistemas Corporativos' },
    ]), undefined, () => {});
    expect(r).toEqual([{ id: '23', nome: 'Sistemas Corporativos' }]);
  });

  // P-110-50 (K-342): lista fechada na leitura. Fixa os 6 pares do dicionário: um sétimo setor, com qualquer nome, derruba este teste.
  it('SETORES_FECHADOS são exatamente os 6 pares do dicionário, e ROTULOS_SETOR bate com eles', () => {
    expect(SETORES_FECHADOS.map((s) => ({ ...s }))).toEqual([
      { codigo: '23', rotulo: 'Sistemas Corporativos' }, { codigo: '24', rotulo: 'Escritório de Processos e Projetos' },
      { codigo: '25', rotulo: 'Sistemas de Vendas e Operações' }, { codigo: '27', rotulo: 'Plataformas' },
      { codigo: '31', rotulo: 'Ciência de Dados' }, { codigo: '79', rotulo: 'Marketing e Vendas' },
    ]);
    expect([...ROTULOS_SETOR]).toEqual(SETORES_FECHADOS.map((s) => s.rotulo));
  });

  it('aceita os 6 setores da lista fechada', async () => {
    const seis: [string, string][] = [['23', 'Sistemas Corporativos'], ['24', 'Escritório de Processos e Projetos'], ['25', 'Sistemas de Vendas e Operações'], ['27', 'Plataformas'], ['31', 'Ciência de Dados'], ['79', 'Marketing e Vendas']];
    const registros: string[] = [];
    const r = await lerSetoresBM(db(seis.map(([codigo, rotulo]) => ({ codigo, rotulo }))), undefined, (m) => registros.push(m));
    expect(registros).toEqual([]);
    expect(r).toEqual(seis.map(([id, nome]) => ({ id, nome })));
  });

  it('setor fora da lista é descartado e registrado (só o código), sem quebrar a leitura', async () => {
    const registros: string[] = [];
    const r = await lerSetoresBM(db([{ codigo: '35', rotulo: 'Setor Novo' }, { codigo: '23', rotulo: 'Plataformas' }, { codigo: '27', rotulo: 'Plataformas' }]), undefined, (m) => registros.push(m));
    expect(r).toEqual([{ id: '27', nome: 'Plataformas' }]);
    expect(registros).toHaveLength(1);
    expect(registros[0]).toContain('35');
    expect(registros[0]).not.toContain('Setor Novo');
  });

  it('a consulta é parametrizada (campo por parâmetro) e nenhuma resposta traz código de quadro', async () => {
    const consultas: string[] = [];
    const o = await opcoesFiltro(db([{ codigo: '23', rotulo: 'Plataformas' }], consultas), 'businessmap', AGORA);
    expect(JSON.stringify(o)).not.toContain('"23"');
    expect(consultas.some((c) => c.includes('campo = $1'))).toBe(true);
  });

  it('sem mapa do Acelerato, a Sustentação não ganha setores', async () => {
    const o = await opcoesFiltro(db([{ codigo: '23', rotulo: 'Plataformas' }]), 'acelerato', AGORA);
    expect(o).not.toHaveProperty('setores');
  });
});
