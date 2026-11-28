import { describe, expect, it } from 'vitest';
import { GRUPOS_DE_LISTA, exigirVersaoDasListas, hashesDoCodigo, type ParametrosColeta } from '../src/modulos/acelerato/controle.js';
import { coletarAcelerato, type DepsColeta } from '../src/modulos/acelerato/index.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { CONFIG, LISTAS_BANCO, TLS, criarBancoMemoria, criarMysqlFalso, linha } from './acelerato-duble.js';

/** E10 (pedido 073), Lote 2: reconhecer mudança de lista exige vigência nova e versão `056:ref-dominio:` na data (opção C, P-E10-1). */
const AGORA = new Date('2026-11-05T12:00:00Z');
const L = (campo: string, codigo: string, rotulo = codigo) => ({ campo, codigo, rotulo });
type Vigencias = NonNullable<Parameters<typeof criarBancoMemoria>[0]>['vigencias'];

const cenario = async (vigencias?: Vigencias) => {
  const primeiro = criarBancoMemoria();
  const mysql = criarMysqlFalso([linha()]);
  const deps = (banco: ReturnType<typeof criarBancoMemoria>, extra: Partial<DepsColeta> = {}): DepsColeta => ({
    pool: banco.pool, config: CONFIG, tls: TLS, S: montarEsquemas(''), agora: () => AGORA, log: { info: () => undefined, error: () => undefined, warn: () => undefined },
    cliente: { conectar: mysql.conectar }, dormir: () => Promise.resolve(), ...extra,
  });
  await coletarAcelerato(deps(primeiro), 'incremental');
  const comListas = (listas: Record<string, unknown>[]) => {
    const novo = criarBancoMemoria({ listas, ...(vigencias ? { vigencias } : {}) });
    novo.estado.ctl.push(...primeiro.estado.ctl);
    novo.estado.stgChamado.push(...primeiro.estado.stgChamado);
    return novo;
  };
  return { primeiro, mysql, deps, comListas };
};
const MUDADAS = [
  ['recorte_sha256', [...LISTAS_BANCO, L('equipe', '999', 'Valor secreto')]],
  ['vocabulario_sha256', [...LISTAS_BANCO, L('prioridade', 'Valor secreto')]],
  ['fluxo_sha256', [...LISTAS_BANCO, { ...L('etapa_fluxo', '99', '99'), ordem: 1 }]],
] as const;

describe('E10 Lote 2: recusa do reconhecimento sem versão ou com sobrescrita', () => {
  it.each(MUDADAS)('%s mudou, vigência nova sem versão: recusa com reconhecimento-sem-versao, sem conexão, falha sem marca e só o nome da chave', async (chave, listas) => {
    const { mysql, deps, comListas } = await cenario(() => [{ tem_versao: true }, { tem_versao: false }]);
    const antes = mysql.reg.conexoes;
    const banco = comListas([...listas]);
    const erro = await coletarAcelerato(deps(banco, { reconhecerMudanca: true }), 'incremental').catch((e: unknown) => e);
    expect(erro).toMatchObject({ codigo: 'reconhecimento-sem-versao', coluna: chave });
    expect(JSON.stringify(erro)).not.toContain('secreto');
    expect(mysql.reg.conexoes).toBe(antes);
    expect(banco.estado.ctl.at(-1)).toMatchObject({ status: 'falha', marcaAte: null, erro: `reconhecimento-sem-versao (${chave})` });
  });

  it.each(MUDADAS)('%s mudou sem vigência nova (sobrescrita): recusa com lista-sobrescrita', async (chave, listas) => {
    const { deps, comListas } = await cenario(() => []);
    await expect(coletarAcelerato(deps(comListas([...listas]), { reconhecerMudanca: true }), 'incremental'))
      .rejects.toMatchObject({ codigo: 'lista-sobrescrita', coluna: chave });
  });

  it('com versão na data o reconhecimento passa; a consulta usa só os campos do grupo e o dia civil em -03:00 do último sucesso', async () => {
    const consultas: { campos: string[]; dia: string }[] = [];
    const { deps, comListas } = await cenario((campos, dia) => { consultas.push({ campos, dia }); return [{ tem_versao: true }]; });
    const banco = comListas([...LISTAS_BANCO, L('prioridade', 'Crítica')]);
    banco.estado.ctl[0]!.finalizadoEm = new Date('2026-11-05T01:00:00Z'); // 22:00 do dia 4 em -03:00
    expect((await coletarAcelerato(deps(banco, { reconhecerMudanca: true }), 'incremental')).estado).toBe('ok');
    expect(consultas).toEqual([{ campos: GRUPOS_DE_LISTA.vocabulario_sha256, dia: '2026-11-04' }]);
    expect(GRUPOS_DE_LISTA.vocabulario_sha256).toContain('cpe_motivo_escalacao');
    expect(GRUPOS_DE_LISTA.vocabulario_sha256).not.toContain('cpe_justificativa_informada');
  });

  it.each([
    ['recorte_sha256', [...LISTAS_BANCO, L('equipe', '999', 'Outra')], ['tipo_recorte', 'organizacao_recorte', 'equipe']],
    ['fluxo_sha256', [...LISTAS_BANCO, { ...L('etapa_fluxo', '99', '99'), ordem: 1 }], ['etapa_fluxo']],
  ])('%s: a consulta de vigência recebe exatamente os campos do grupo, escritos aqui (não lidos da constante do código)', async (chave, listas, campos) => {
    const recebidos: string[][] = [];
    const { deps, comListas } = await cenario((c) => { recebidos.push(c); return [{ tem_versao: true }]; });
    const resultado = await coletarAcelerato(deps(comListas([...listas]), { reconhecerMudanca: true }), 'incremental');
    expect(resultado.estado, chave).toBe('ok');
    expect(recebidos).toEqual([campos]);
  });

  it('chave ausente na linha anterior não é conferida (isenção); sem mudança não consulta nada', async () => {
    const consultas: unknown[] = [];
    const { deps, comListas } = await cenario(() => { consultas.push(1); return []; });
    const sem = comListas([...LISTAS_BANCO]);
    expect((await coletarAcelerato(deps(sem, { reconhecerMudanca: true }), 'incremental')).estado).toBe('ok');
    expect(consultas).toHaveLength(0);
    const banco = comListas([...LISTAS_BANCO, L('equipe', '999', 'Outra')]);
    delete banco.estado.ctl[0]!.parametros!.recorte_sha256;
    expect((await coletarAcelerato(deps(banco, { reconhecerMudanca: true }), 'incremental')).estado).toBe('ok');
    expect(consultas).toHaveLength(0);
  });

  it('sem último sucesso datado (finalizado_em nulo) a data de corte é a época', async () => {
    const dias: unknown[] = [];
    const db = { query: (_t: string, v: unknown[]) => { dias.push(v[1]); return Promise.resolve({ rows: [{ tem_versao: true }] }); } };
    const p = { recorte_sha256: 'a' } as ParametrosColeta;
    await exigirVersaoDasListas(db as never, montarEsquemas(''), { recorte_sha256: 'b' } as ParametrosColeta, p, null);
    expect(dias).toEqual(['1970-01-01']);
  });
});

describe('E10 Lote 3: reconhecer mudança de SQL, colunas ou campos exige a versão da entrada de critério', () => {
  const ENTRADA = [{ referencia: '073:E10-linha-de-base-d1a', codigo: hashesDoCodigo() }];
  // A consulta do código passa a referência (texto) em v[0]; as das listas passam a lista de campos.
  const comVersao = (tem: boolean) => ((c: unknown) => (typeof c === 'string' ? (tem ? [{ tem_versao: true }] : []) : [{ tem_versao: true }])) as never;
  it.each(['sql_sha256', 'colunas_sha256', 'campos_sha256'] as const)('%s mudou, entrada sem versão gravada: recusa com reconhecimento-sem-versao e só o nome da chave', async (chave) => {
    const { mysql, deps, comListas } = await cenario(comVersao(false));
    const antes = mysql.reg.conexoes;
    const banco = comListas([...LISTAS_BANCO]);
    banco.estado.ctl[0]!.parametros![chave] = 'hash-antigo';
    const erro = await coletarAcelerato(deps(banco, { reconhecerMudanca: true, criteriosDoCodigo: ENTRADA }), 'incremental').catch((e: unknown) => e);
    expect(erro).toMatchObject({ codigo: 'reconhecimento-sem-versao', coluna: chave });
    expect(mysql.reg.conexoes).toBe(antes);
    expect(banco.estado.ctl.at(-1)).toMatchObject({ status: 'falha', marcaAte: null, erro: `reconhecimento-sem-versao (${chave})` });
  });
  it('sql_sha256 mudou e nenhuma entrada traz os hashes atuais: recusa', async () => {
    const { deps, comListas } = await cenario(comVersao(true));
    const banco = comListas([...LISTAS_BANCO]);
    banco.estado.ctl[0]!.parametros!.sql_sha256 = 'hash-antigo';
    const outra = [{ referencia: 'x', codigo: { ...hashesDoCodigo(), sql_sha256: 'outro' } }];
    for (const criteriosDoCodigo of [undefined, [], outra]) {
      await expect(coletarAcelerato(deps(banco, { reconhecerMudanca: true, ...(criteriosDoCodigo ? { criteriosDoCodigo } : {}) }), 'incremental'))
        .rejects.toMatchObject({ codigo: 'reconhecimento-sem-versao', coluna: 'sql_sha256' });
    }
  });
  it('sql_sha256 mudou, entrada com versão gravada: o reconhecimento passa', async () => {
    const { deps, comListas } = await cenario(comVersao(true));
    const banco = comListas([...LISTAS_BANCO]);
    banco.estado.ctl[0]!.parametros!.sql_sha256 = 'hash-antigo';
    expect((await coletarAcelerato(deps(banco, { reconhecerMudanca: true, criteriosDoCodigo: ENTRADA }), 'incremental')).estado).toBe('ok');
  });
  it('a consulta recebe a referência da última entrada com os hashes atuais; entrada antiga repetida não vale (código que volta a estado antigo)', async () => {
    const recebidas: unknown[] = [];
    const gravadas = new Set(['antiga']);
    const { deps, comListas } = await cenario(((c: unknown) => {
      if (typeof c !== 'string') return [{ tem_versao: true }];
      recebidas.push(c);
      return gravadas.has(c) ? [{ tem_versao: true }] : [];
    }) as never);
    const banco = comListas([...LISTAS_BANCO]);
    banco.estado.ctl[0]!.parametros!.sql_sha256 = 'hash-antigo';
    const repetidas = [{ referencia: 'antiga', codigo: hashesDoCodigo() }, { referencia: 'nova', codigo: hashesDoCodigo() }];
    await expect(coletarAcelerato(deps(banco, { reconhecerMudanca: true, criteriosDoCodigo: repetidas }), 'incremental'))
      .rejects.toMatchObject({ codigo: 'reconhecimento-sem-versao', coluna: 'sql_sha256' });
    expect(recebidas).toEqual(['nova']);
    gravadas.add('nova');
    expect((await coletarAcelerato(deps(banco, { reconhecerMudanca: true, criteriosDoCodigo: repetidas }), 'incremental')).estado).toBe('ok');
    expect(recebidas).toEqual(['nova', 'nova']);
  });
  it('chave de código ausente na linha anterior não é conferida: reconhecido, sem entrada nem versão, passa', async () => {
    const { deps, comListas } = await cenario(comVersao(false));
    const banco = comListas([...LISTAS_BANCO]);
    delete banco.estado.ctl[0]!.parametros!.sql_sha256;
    expect((await coletarAcelerato(deps(banco, { reconhecerMudanca: true }), 'incremental')).estado).toBe('ok');
    const outro = comListas([...LISTAS_BANCO]);
    outro.estado.ctl[0]!.parametros!.colunas_sha256 = 'hash-antigo';
    await expect(coletarAcelerato(deps(outro, { reconhecerMudanca: true }), 'incremental'))
      .rejects.toMatchObject({ codigo: 'reconhecimento-sem-versao', coluna: 'colunas_sha256' });
  });
  it('host mudado e reconhecido passa sem versão do código', async () => {
    const { deps, comListas } = await cenario(comVersao(false));
    const banco = comListas([...LISTAS_BANCO]);
    banco.estado.ctl[0]!.parametros!.host_sha256 = 'host-antigo';
    expect((await coletarAcelerato(deps(banco, { reconhecerMudanca: true }), 'incremental')).estado).toBe('ok');
  });
});

describe('K-235 natureza_prefixo (21a): só a sincronização oficial muda a natureza sem parar a coleta', () => {
  const NATUREZA = [...LISTAS_BANCO, L('natureza_prefixo', 'SSSC-I', 'incidente')];
  it('natureza mudou com vigência e versão do ac:ref-sync: a coleta segue SEM reconhecimento; a consulta usa só o grupo natureza_prefixo', async () => {
    const recebidos: string[][] = [];
    const { deps, comListas } = await cenario((c) => { recebidos.push(c); return [{ tem_versao: true }]; });
    expect((await coletarAcelerato(deps(comListas(NATUREZA)), 'incremental')).estado).toBe('ok');
    expect(recebidos).toEqual([['natureza_prefixo']]);
  });
  it.each([
    ['sem versão na data', () => [{ tem_versao: false }], 'reconhecimento-sem-versao'],
    ['edição direta sem vigência nova', () => [], 'lista-sobrescrita'],
  ] as const)('natureza mudou %s (edição direta no banco): recusa sem conexão, falha sem marca e só o nome da chave, com ou sem reconhecimento', async (_n, vigencias, codigo) => {
    for (const reconhecerMudanca of [false, true]) {
      const { mysql, deps, comListas } = await cenario(vigencias);
      const antes = mysql.reg.conexoes;
      const banco = comListas([...LISTAS_BANCO, L('natureza_prefixo', 'SSSC-I', 'valor secreto')]);
      const erro = await coletarAcelerato(deps(banco, { reconhecerMudanca }), 'incremental').catch((e: unknown) => e);
      expect(erro).toMatchObject({ codigo, coluna: 'natureza_sha256' });
      expect(JSON.stringify(erro)).not.toContain('secreto');
      expect(mysql.reg.conexoes).toBe(antes);
      expect(banco.estado.ctl.at(-1)).toMatchObject({ status: 'falha', marcaAte: null, erro: `${codigo} (natureza_sha256)` });
    }
  });
  it('natureza sem mudança, ou chave ausente na linha anterior (primeira coleta após o deploy): não consulta nada', async () => {
    const consultas: unknown[] = [];
    const { deps, comListas } = await cenario(() => { consultas.push(1); return []; });
    expect((await coletarAcelerato(deps(comListas([...LISTAS_BANCO])), 'incremental')).estado).toBe('ok');
    const banco = comListas(NATUREZA);
    delete banco.estado.ctl[0]!.parametros!.natureza_sha256;
    expect((await coletarAcelerato(deps(banco), 'incremental')).estado).toBe('ok');
    expect(consultas).toHaveLength(0);
  });
  it('exigirVersaoDasListas (caminho do reconhecimento) não confere a natureza: ela tem a conferência própria, uma vez só', async () => {
    const consultas: unknown[] = [];
    const db = { query: (_t: string, v: unknown[]) => { consultas.push(v[0]); return Promise.resolve({ rows: [] }); } };
    await exigirVersaoDasListas(db as never, montarEsquemas(''), { natureza_sha256: 'b' } as ParametrosColeta, { natureza_sha256: 'a' } as ParametrosColeta, null);
    expect(consultas).toEqual([]);
  });
  it('natureza não é chave comparada: o reconhecimento de outra lista não a deixa passar sem versão', async () => {
    const { deps, comListas } = await cenario((c) => (c.includes('natureza_prefixo') ? [] : [{ tem_versao: true }]));
    const banco = comListas([...NATUREZA, L('prioridade', 'Crítica')]);
    await expect(coletarAcelerato(deps(banco, { reconhecerMudanca: true }), 'incremental')).rejects.toMatchObject({ codigo: 'lista-sobrescrita', coluna: 'natureza_sha256' });
  });
});
