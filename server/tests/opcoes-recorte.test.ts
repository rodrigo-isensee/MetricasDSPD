import { describe, expect, it } from 'vitest';
import { opcoesFiltroSchema } from '@metricas-dspd/contratos';
import { opcoesFiltro } from '../src/modulos/referencia/servico.js';
import { lerRecorteAC, lerSetoresAC } from '../src/modulos/referencia/repositorio.js';
import type { Consultavel } from '../src/plataforma/db/pool.js';

// K-215: opcoes.recorte (Sustentação) a partir do ref_dominio do Acelerato. Rótulos inventados; nada contra a base real.
type Linha = { campo: string; rotulo: string };
const ORG: Linha = { campo: 'organizacao_recorte', rotulo: 'Organização Alfa - Sustentação' };
const TIPO: Linha = { campo: 'tipo_recorte', rotulo: 'Tipo Beta - SSSC' };
const EQ1: Linha = { campo: 'equipe', rotulo: 'SSSC UM' };
const EQ2: Linha = { campo: 'equipe', rotulo: 'SSSC DOIS' };
const db = (linhas: Linha[], consultas: { texto: string; valores?: unknown[] }[] = []): Consultavel => ({
  query: async (texto: string, valores?: unknown[]) => {
    consultas.push({ texto, valores });
    if (texto.includes('ref_dominio')) return { rows: linhas };
    if (texto.includes('min(')) return { rows: [{ inicio: null }] };
    return { rows: [] };
  },
}) as unknown as Consultavel;
const AGORA = new Date('2026-11-14T12:00:00-03:00');

describe('opcoes.recorte (K-215)', () => {
  it('traz os rótulos vigentes literais das três listas, na ordem do banco, e a resposta é válida no contrato estrito', async () => {
    const o = await opcoesFiltro(db([ORG, TIPO, EQ1, EQ2]), 'acelerato', AGORA);
    expect(o).toMatchObject({ recorte: { organizacoes: ['Organização Alfa - Sustentação'], tipos: ['Tipo Beta - SSSC'], equipes: ['SSSC UM', 'SSSC DOIS'] } });
    expect(opcoesFiltroSchema.safeParse(o).success).toBe(true);
  });

  it('lista de N itens em cada campo (serve ao recorte ampliado)', async () => {
    const o = await opcoesFiltro(db([ORG, { ...ORG, rotulo: 'Org Dois' }, TIPO, EQ1, EQ2, { campo: 'equipe', rotulo: 'SSSC TRES' }]), 'acelerato', AGORA);
    expect((o as { recorte: { organizacoes: string[]; equipes: string[] } }).recorte.organizacoes).toEqual(['Organização Alfa - Sustentação', 'Org Dois']);
    expect((o as { recorte: { equipes: string[] } }).recorte.equipes).toHaveLength(3);
  });

  it.each([
    ['organização', [TIPO, EQ1]],
    ['tipo', [ORG, EQ1]],
    // sonda review dc171ab S1: `repositorio.ts:57` `recorte.equipes.length > 0` trocado por `>= 0` · espera: vermelho (este caso e o do rótulo ruim que esvazia a lista)
    ['equipe', [ORG, TIPO]],
    ['todas', []],
  ])('lista de %s vazia: o campo recorte não vai (nunca lista vazia)', async (_nome, linhas) => {
    const o = await opcoesFiltro(db(linhas as Linha[]), 'acelerato', AGORA);
    expect(o).not.toHaveProperty('recorte');
    expect(opcoesFiltroSchema.safeParse(o).success).toBe(true);
  });

  it('rótulo com arroba, controle, formatação invisível, vazio ou longo demais é ignorado; se a lista esvazia, o campo some', async () => {
    const ruins = ['a@b.com', 'x\ty', 'x​y', '', 'x'.repeat(121)];
    const r = await lerRecorteAC(db([ORG, TIPO, EQ1, ...ruins.map((rotulo) => ({ campo: 'equipe', rotulo }))]));
    expect(r?.equipes).toEqual(['SSSC UM']);
    expect(await lerRecorteAC(db([ORG, TIPO, { campo: 'equipe', rotulo: 'a@b.com' }]))).toBeNull();
    expect((await lerRecorteAC(db([ORG, TIPO, { campo: 'equipe', rotulo: 'x'.repeat(120) }])))?.equipes).toHaveLength(1);
  });

  it('linha de outro campo do ref_dominio não entra em nenhuma lista', async () => {
    const r = await lerRecorteAC(db([ORG, TIPO, EQ1, { campo: 'etapa', rotulo: 'Etapa X' }]));
    expect(r).toEqual({ organizacoes: [ORG.rotulo], tipos: [TIPO.rotulo], equipes: ['SSSC UM'] });
  });

  it('a consulta é parametrizada, só vigentes, lê só campo e rótulo (sem chave nem pessoa) e a resposta não traz chave numérica', async () => {
    const consultas: { texto: string; valores?: unknown[] }[] = [];
    const o = await opcoesFiltro(db([ORG, TIPO, EQ1], consultas), 'acelerato', AGORA);
    const c = consultas.find((x) => x.texto.includes('ref_dominio'));
    expect(c?.texto).toMatch(/SELECT campo, rotulo FROM dspd_ac\.ref_dominio/);
    expect(c?.texto).toContain('vigente_ate IS NULL');
    expect(c?.texto).toContain('ORDER BY campo, ordem, codigo');
    expect(c?.valores).toEqual([['tipo_recorte', 'organizacao_recorte', 'equipe']]);
    expect(JSON.stringify(o)).not.toMatch(/codigo|"3"|"23"/);
  });

  it('o BusinessMap nunca traz recorte (fontes não se misturam)', async () => {
    const consultas: { texto: string; valores?: unknown[] }[] = [];
    const o = await opcoesFiltro(db([], consultas), 'businessmap', AGORA);
    expect(consultas.some((x) => x.texto.includes('dspd_ac'))).toBe(false);
    expect(o).not.toHaveProperty('recorte');
  });
});

// Pedido 116, B2: setores e setorId da Sustentação. Mock distingue a junção `setor_equipe`, a lista de equipes e o recorte.
type Par = { codigo: string; equipe: string; setor: string };
const dbSetor = (pares: Par[], equipes: string[], consultas: string[] = []): Consultavel => ({
  query: async (texto: string) => {
    if (texto.includes('setor_equipe')) { consultas.push(texto); return { rows: pares }; }
    if (texto.includes('DISTINCT equipe')) return { rows: equipes.map((equipe) => ({ equipe })) };
    if (texto.includes('min(')) return { rows: [{ inicio: null }] };
    return { rows: [] };
  },
}) as unknown as Consultavel;
const A: Par = { codigo: '1', equipe: 'SSSC ALFA', setor: 'Sistemas Corporativos' };
const B: Par = { codigo: '2', equipe: 'SSSC BETA', setor: 'Plataformas' };

describe('opcoes da Sustentação: setores e setorId (116, B2)', () => {
  it('3 equipes, 2 mapeadas a setores diferentes: setores em ordem alfabética, a equipe sem setor vem sem setorId', async () => {
    const o = await opcoesFiltro(dbSetor([B, A], ['SSSC ALFA', 'SSSC BETA', 'SSSC GAMA']), 'acelerato', AGORA);
    expect(o).toMatchObject({ setores: [{ id: 'plataformas', nome: 'Plataformas' }, { id: 'sistemas-corporativos', nome: 'Sistemas Corporativos' }] });
    expect((o as { equipes: unknown[] }).equipes).toEqual([
      { id: 'sssc-alfa', nome: 'SSSC ALFA', setorId: 'sistemas-corporativos' },
      { id: 'sssc-beta', nome: 'SSSC BETA', setorId: 'plataformas' },
      { id: 'sssc-gama', nome: 'SSSC GAMA' },
    ]);
    expect(opcoesFiltroSchema.safeParse(o).success).toBe(true);
  });

  it('S1: a equipe do chamado liga ao setor por slug, ignorando caixa (SSSC TOTVS no arquivo, SSSC Totvs no chamado)', async () => {
    const o = await opcoesFiltro(dbSetor([{ codigo: '3', equipe: 'SSSC TOTVS', setor: 'Sistemas Corporativos' }], ['SSSC Totvs']), 'acelerato', AGORA);
    expect((o as { equipes: unknown[] }).equipes).toEqual([{ id: 'sssc-totvs', nome: 'SSSC Totvs', setorId: 'sistemas-corporativos' }]);
    expect((o as { setores: unknown[] }).setores).toEqual([{ id: 'sistemas-corporativos', nome: 'Sistemas Corporativos' }]);
  });

  it('sem par recusado, nenhum aviso é emitido', async () => {
    const avisos: string[] = [];
    const r = await lerSetoresAC(dbSetor([A, B], ['SSSC ALFA']), undefined, (m) => avisos.push(m));
    expect(r).toHaveLength(2);
    expect(avisos).toEqual([]);
  });

  it('setor sem equipe presente nos chamados não aparece', async () => {
    const o = await opcoesFiltro(dbSetor([A, B], ['SSSC ALFA']), 'acelerato', AGORA);
    expect((o as { setores: { id: string }[] }).setores.map((s) => s.id)).toEqual(['sistemas-corporativos']);
  });

  it('par com setor fora da lista fechada é descartado e o aviso cita só o código', async () => {
    const avisos: string[] = [];
    const r = await lerSetoresAC(dbSetor([A, { codigo: '9', equipe: 'SSSC X', setor: 'Setor Novo' }, { codigo: '8', equipe: 'SSSC Y', setor: 'Plataformas - SOBRENOME' }], []), undefined, (m) => avisos.push(m));
    expect(r).toEqual([{ equipe: 'SSSC ALFA', setor: 'Sistemas Corporativos' }]);
    expect(avisos).toEqual(['setor_equipe fora da lista fechada descartado: equipes 9, 8']);
    expect(avisos.join()).not.toMatch(/Setor Novo|SSSC|SOBRENOME/);
  });

  it('sem nenhum mapa: sem setores e sem setorId (igual à resposta de hoje); o esquema aceita a resposta antiga e a nova', async () => {
    const o = await opcoesFiltro(dbSetor([], ['SSSC ALFA']), 'acelerato', AGORA);
    expect(o).not.toHaveProperty('setores');
    expect(o).toMatchObject({ equipes: [{ id: 'sssc-alfa', nome: 'SSSC ALFA' }] });
    expect(JSON.stringify(o)).not.toContain('setorId');
    expect(opcoesFiltroSchema.safeParse(o).success).toBe(true);
  });

  it('a junção é parametrizada pelo código, só vigentes, e não lê coluna de pessoa; o BusinessMap não consulta setor_equipe', async () => {
    const consultas: string[] = [];
    await opcoesFiltro(dbSetor([A], ['SSSC ALFA'], consultas), 'acelerato', AGORA);
    expect(consultas[0]).toContain('e.codigo = s.codigo');
    expect(consultas[0]).toContain('s.vigente_ate IS NULL');
    await opcoesFiltro(dbSetor([A], [], consultas), 'businessmap', AGORA);
    expect(consultas).toHaveLength(1);
  });
});
