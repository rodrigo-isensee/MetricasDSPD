import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { coletarAcelerato, type AmbienteColeta, type DepsColeta, type ResultadoColeta } from '../src/modulos/acelerato/index.js';
import { hashesDoCodigo } from '../src/modulos/acelerato/controle.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { CONFIG, LISTAS_BANCO, TLS, criarBancoMemoria, criarMysqlFalso, linha } from './acelerato-duble.js';

/** K-593 L3 (decisões 23a e 24a), T3 a T9 contra o banco em memória: a trava de mudança de critério só vale na produção. */
const AGORA = new Date('2026-11-05T12:00:00Z');
const L = (campo: string, codigo: string, rotulo = codigo) => ({ campo, codigo, rotulo });
type Banco = ReturnType<typeof criarBancoMemoria>;
type Vigencias = NonNullable<Parameters<typeof criarBancoMemoria>[0]>['vigencias'];
const ok = (r: ResultadoColeta) => { if (r.estado !== 'ok') throw new Error('esperava ok'); return r; };
const NOVA_PRIORIDADE = [...LISTAS_BANCO, L('prioridade', 'Crítica')];

function montar() {
  const avisos: { obj: Record<string, unknown>; msg: string }[] = [];
  const mysql = criarMysqlFalso([linha()]);
  const deps = (banco: Banco, extra: Partial<DepsColeta> = {}): DepsColeta => ({
    pool: banco.pool, config: CONFIG, tls: TLS, S: montarEsquemas(''), agora: () => AGORA, cliente: { conectar: mysql.conectar }, dormir: () => Promise.resolve(),
    log: { info: () => undefined, error: () => undefined, warn: (obj, msg) => avisos.push({ obj, msg }) }, ...extra,
  });
  /** Banco novo com as listas dadas e o histórico (controle e staging) do anterior: simula o ac:ref-sync entre duas coletas. */
  const comListas = (antes: Banco, listas: Record<string, unknown>[], vigencias?: Vigencias): Banco => {
    const novo = criarBancoMemoria({ listas, ...(vigencias ? { vigencias } : {}) });
    novo.estado.ctl.push(...antes.estado.ctl);
    novo.estado.stgChamado.push(...antes.estado.stgChamado);
    novo.estado.stgEtapa.push(...antes.estado.stgEtapa);
    return novo;
  };
  const primeira = async () => { const b = criarBancoMemoria(); await coletarAcelerato(deps(b), 'incremental'); return b; };
  return { avisos, mysql, deps, comListas, primeira };
}
/** Retrato do staging (sk, id, hash, payload) para provar que só se acrescenta. */
const impressao = (b: Banco) => b.estado.stgChamado.map((x) => [x.sk, x.id, x.sha.toString('hex'), JSON.stringify(x.payload)].join('|'));
const falhas = (b: Banco) => b.estado.ctl.filter((c) => c.status === 'falha').length;
const reconhecimento = (b: Banco) => b.estado.ctl.at(-1)!.parametros!.reconhecimento;

describe('K-593 T3: produção trava', () => {
  it.each([[undefined], ['producao' as AmbienteColeta]])('ambiente %j: vocabulário mudou sem a opção, recusa, registra falha e não toca o staging nem abre conexão', async (ambiente) => {
    const { mysql, deps, comListas, primeira } = montar();
    const base = await primeira();
    const banco = comListas(base, NOVA_PRIORIDADE);
    const [chamados, etapas, conexoes] = [banco.estado.stgChamado.length, banco.estado.stgEtapa.length, mysql.reg.conexoes];
    await expect(coletarAcelerato(deps(banco, ambiente ? { ambiente } : {}), 'incremental')).rejects.toMatchObject({ codigo: 'parametros-mudaram', coluna: 'vocabulario_sha256' });
    expect(banco.estado.ctl.at(-1)).toMatchObject({ status: 'falha', erro: 'parametros-mudaram (vocabulario_sha256)' });
    expect([banco.estado.stgChamado.length, banco.estado.stgEtapa.length, mysql.reg.conexoes]).toEqual([chamados, etapas, conexoes]);
  });
});

describe('K-593 T4: homologação reconhece sozinha (listas, origem e consulta)', () => {
  it('vocabulário mudou: sucesso, sem falha nova, staging antigo intacto, reconhecimento registrado e aviso sem valor de hash', async () => {
    const { avisos, deps, comListas, primeira } = montar();
    const base = await primeira();
    const banco = comListas(base, NOVA_PRIORIDADE);
    const antes = impressao(banco);
    const r = ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental'));
    expect(r.estado).toBe('ok');
    expect(reconhecimento(banco)).toEqual({ modo: 'automatico-homologacao', chaves: ['vocabulario_sha256'] });
    expect(falhas(banco)).toBe(0);
    expect(impressao(banco).slice(0, antes.length)).toEqual(antes);
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toEqual({ obj: { ambiente: 'homologacao', chaves: ['vocabulario_sha256'] }, msg: 'mudança de critério reconhecida automaticamente (homologação)' });
    const p = banco.estado.ctl.at(-1)!.parametros!;
    expect(JSON.stringify(avisos)).not.toContain(String(p.vocabulario_sha256));
    expect(JSON.stringify(p.reconhecimento)).not.toMatch(/[0-9a-f]{64}/);
  });

  it('origem mudou (host_sha256): reconhece sozinha', async () => {
    const { deps, comListas, primeira } = montar();
    const banco = comListas(await primeira(), LISTAS_BANCO);
    ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao', config: { ...CONFIG, host: 'outro-host.invalido' } }), 'incremental'));
    expect(reconhecimento(banco)).toEqual({ modo: 'automatico-homologacao', chaves: ['host_sha256'] });
  });

  it('consulta/SQL mudou (sql_sha256 de uma linha anterior): na produção recusa, na homologação reconhece só essa chave', async () => {
    const { deps, comListas, primeira } = montar();
    const base = await primeira();
    base.estado.ctl[0]!.parametros!.sql_sha256 = 'f'.repeat(64);
    await expect(coletarAcelerato(deps(comListas(base, LISTAS_BANCO)), 'incremental')).rejects.toMatchObject({ codigo: 'parametros-mudaram', coluna: 'sql_sha256' });
    const banco = comListas(base, LISTAS_BANCO);
    // 23a: a trava de versão do código (E10, Lote 3) segue em todo ambiente; sem a entrada de critério com os hashes atuais, a homologação também recusa.
    await expect(coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental')).rejects.toMatchObject({ codigo: 'reconhecimento-sem-versao', coluna: 'sql_sha256' });
    const criteriosDoCodigo = [{ referencia: '073:E10-linha-de-base-d1a', codigo: hashesDoCodigo() }];
    const aceito = comListas(base, LISTAS_BANCO);
    ok(await coletarAcelerato(deps(aceito, { ambiente: 'homologacao', criteriosDoCodigo }), 'incremental'));
    expect(reconhecimento(aceito)).toEqual({ modo: 'automatico-homologacao', chaves: ['sql_sha256'] });
  });

  it('nada mudou: não grava a chave reconhecimento e não avisa', async () => {
    const { avisos, deps, comListas, primeira } = montar();
    const banco = comListas(await primeira(), LISTAS_BANCO);
    ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental'));
    expect(banco.estado.ctl.at(-1)!.parametros).not.toHaveProperty('reconhecimento');
    expect(avisos).toHaveLength(0);
  });

  it('a seguinte (mesma homologação) passa sem nova mudança; a chave não entra na comparação', async () => {
    const { deps, comListas, primeira } = montar();
    const banco = comListas(await primeira(), NOVA_PRIORIDADE);
    ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental'));
    ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental'));
    expect(banco.estado.ctl.at(-1)!.parametros).not.toHaveProperty('reconhecimento');
  });
});

describe('K-593 T5: lista-sobrescrita e reconhecimento-sem-versao travam também na homologação', () => {
  it.each([
    ['lista-sobrescrita (sem vigência nova)', () => [] as { tem_versao: boolean }[], 'lista-sobrescrita'],
    ['reconhecimento-sem-versao (vigência nova sem a versão de critério)', () => [{ tem_versao: true }, { tem_versao: false }], 'reconhecimento-sem-versao'],
  ])('%s', async (_n, vigencias, codigo) => {
    const { mysql, deps, comListas, primeira } = montar();
    const base = await primeira();
    const banco = comListas(base, NOVA_PRIORIDADE, vigencias);
    const conexoes = mysql.reg.conexoes;
    await expect(coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental')).rejects.toMatchObject({ codigo, coluna: 'vocabulario_sha256' });
    expect(banco.estado.ctl.at(-1)).toMatchObject({ status: 'falha', marcaAte: null });
    expect(mysql.reg.conexoes).toBe(conexoes);
    expect(banco.estado.stgChamado).toEqual(base.estado.stgChamado);
  });
});

describe('K-593 T6: homologação com recorte mudado relê o recorte', () => {
  it('varredura sem marca d\'água, reconhecimento automático com a chave do recorte, só acrescenta versões', async () => {
    const { deps, comListas, primeira } = montar();
    const base = await primeira();
    await coletarAcelerato(deps(base), 'incremental'); // a segunda já parte da marca d'água
    const banco = comListas(base, [...LISTAS_BANCO, L('equipe', '999', 'Outra')]);
    const antes = impressao(banco);
    expect(ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental')).modo).toBe('releitura');
    expect(banco.estado.ctl.at(-1)).toMatchObject({ tarefa: 'varredura', marcaAte: null });
    expect(reconhecimento(banco)).toEqual({ modo: 'automatico-homologacao', chaves: ['recorte_sha256'] });
    expect(impressao(banco).slice(0, antes.length)).toEqual(antes);
  });
});

describe('K-593 T7: a produção ignora como base a linha reconhecida na homologação', () => {
  it('sucesso automático da homologação seguido de coleta de produção: parametros-mudaram; sem o filtro passaria', async () => {
    const { deps, comListas, primeira } = montar();
    const banco = comListas(await primeira(), NOVA_PRIORIDADE);
    ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental'));
    expect(reconhecimento(banco)).toMatchObject({ modo: 'automatico-homologacao' });
    await expect(coletarAcelerato(deps(banco, { ambiente: 'producao' }), 'incremental')).rejects.toMatchObject({ codigo: 'parametros-mudaram', coluna: 'vocabulario_sha256' });
    await expect(coletarAcelerato(deps(banco), 'incremental')).rejects.toMatchObject({ codigo: 'parametros-mudaram' }); // ausente = produção
  });

  it('segunda coleta da homologação sem mudança: a linha leva ambiente homologacao e a produção segue recusando', async () => {
    const { deps, comListas, primeira } = montar();
    const banco = comListas(await primeira(), NOVA_PRIORIDADE);
    ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental'));
    ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental')); // sem mudança: sem reconhecimento
    expect(reconhecimento(banco)).toBeUndefined();
    expect(banco.estado.ctl.at(-1)!.parametros!.ambiente).toBe('homologacao');
    await expect(coletarAcelerato(deps(banco, { ambiente: 'producao' }), 'incremental')).rejects.toMatchObject({ codigo: 'parametros-mudaram', coluna: 'vocabulario_sha256' });
  });

  it('reconhecimento por pessoa na produção continua valendo como base (o filtro é só do automático)', async () => {
    const { deps, comListas, primeira } = montar();
    const banco = comListas(await primeira(), NOVA_PRIORIDADE);
    ok(await coletarAcelerato(deps(banco, { ambiente: 'producao', reconhecerMudanca: true }), 'incremental'));
    ok(await coletarAcelerato(deps(banco, { ambiente: 'producao' }), 'incremental'));
  });
});

describe('K-593 T8: reconhecimento por pessoa', () => {
  it.each([['producao' as const], ['homologacao' as const]])('--reconhecer-mudanca em %s registra modo pessoa e o aviso automático não sai', async (ambiente) => {
    const { avisos, deps, comListas, primeira } = montar();
    const banco = comListas(await primeira(), NOVA_PRIORIDADE);
    ok(await coletarAcelerato(deps(banco, { ambiente, reconhecerMudanca: true }), 'incremental'));
    expect(reconhecimento(banco)).toEqual({ modo: 'pessoa', chaves: ['vocabulario_sha256'] });
    expect(avisos).toHaveLength(0);
  });
});

describe('K-593 T9: alcance da variável (teste estático)', () => {
  const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const listar = (dir: string, acc: string[] = []): string[] => {
    for (const n of readdirSync(dir)) {
      const c = join(dir, n);
      if (statSync(c).isDirectory()) listar(c, acc); else if (/\.(ts|tsx|js|mjs|yml|yaml|json|env\.example)$/.test(n)) acc.push(c);
    }
    return acc;
  };
  const codigo = (f: string) => readFileSync(f, 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
  const src = listar(join(RAIZ, 'server', 'src'));

  it('em server/src só config.ts do Acelerato e entradas/coleta.ts usam DSPD_AMBIENTE (comentários fora)', () => {
    expect(src.length).toBeGreaterThan(100);
    const usam = src.filter((f) => codigo(f).includes('DSPD_AMBIENTE')).map((f) => relative(RAIZ, f));
    expect(usam).toContain('server/src/modulos/acelerato/config.ts');
    expect(usam.filter((f) => f !== 'server/src/modulos/acelerato/config.ts' && f !== 'server/src/entradas/coleta.ts')).toEqual([]);
  });

  it('o carregador do ambiente só é chamado dentro do módulo do Acelerato (nunca a API, o worker nem o BusinessMap)', () => {
    const usam = src.filter((f) => codigo(f).includes('carregarAmbienteColeta')).map((f) => relative(RAIZ, f));
    expect(usam).toEqual(['server/src/modulos/acelerato/config.ts']);
  });

  it('a entrada da coleta lê o ambiente da configuração e o passa ao coletor (sem isso a homologação nunca reconheceria)', () => {
    const entrada = codigo(join(RAIZ, 'server', 'src', 'entradas', 'coleta.ts'));
    expect(entrada).toMatch(/const \{[^}]*\bambiente\b[^}]*\} = carregarConfigColetaAcelerato\(/);
    expect(entrada).toMatch(/coletarAcelerato\(\{[\s\S]*?\bambiente\b[\s\S]*?\}, releitura/);
  });

  it('não aparece em docker-compose.prod.yml, nem em docker-compose.yml, deploy/ ou docker/', () => {
    const alvos = [join(RAIZ, 'docker-compose.prod.yml'), join(RAIZ, 'docker-compose.yml'), ...listar(join(RAIZ, 'deploy')), ...listar(join(RAIZ, 'docker'))];
    expect(alvos.length).toBeGreaterThanOrEqual(2);
    expect(alvos.filter((f) => readFileSync(f, 'utf8').includes('DSPD_AMBIENTE'))).toEqual([]);
  });
});

describe('K-235 (21a): a natureza editada direto no banco recusa a coleta também na homologação', () => {
  const NATUREZA_ANTES = [...LISTAS_BANCO, L('natureza_prefixo', 'SSSC-I', 'incidente')];
  const NATUREZA_EDITADA = [...LISTAS_BANCO, L('natureza_prefixo', 'SSSC-I', 'requisicao')];
  it.each([
    ['sem vigência nova (edição direta)', () => [] as { tem_versao: boolean }[], 'lista-sobrescrita'],
    ['vigência nova sem versão de critério', () => [{ tem_versao: false }], 'reconhecimento-sem-versao'],
  ])('reconhecimento automático não libera a natureza: %s', async (_n, vigencias, codigo) => {
    const { mysql, deps, comListas, primeira } = montar();
    const base = comListas(await primeira(), NATUREZA_ANTES);
    await coletarAcelerato(deps(base, { ambiente: 'homologacao' }), 'incremental');
    const banco = comListas(base, NATUREZA_EDITADA, vigencias);
    const conexoes = mysql.reg.conexoes;
    await expect(coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental')).rejects.toMatchObject({ codigo, coluna: 'natureza_sha256' });
    expect(banco.estado.ctl.at(-1)).toMatchObject({ status: 'falha', marcaAte: null });
    expect(mysql.reg.conexoes).toBe(conexoes);
  });
  it('natureza mudada pelo ac:ref-sync (vigência com versão): a homologação segue sem registrar reconhecimento', async () => {
    const { deps, comListas, primeira } = montar();
    const base = comListas(await primeira(), NATUREZA_ANTES);
    await coletarAcelerato(deps(base, { ambiente: 'homologacao' }), 'incremental');
    const banco = comListas(base, NATUREZA_EDITADA, () => [{ tem_versao: true }]);
    ok(await coletarAcelerato(deps(banco, { ambiente: 'homologacao' }), 'incremental'));
    expect(reconhecimento(banco)).toBeUndefined();
  });
});
