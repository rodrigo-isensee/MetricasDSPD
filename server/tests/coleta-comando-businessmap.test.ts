import { afterEach, describe, expect, it } from 'vitest';
import { analisarArgumentos, AVISO_RELEITURA, etapaReferencia, executarColeta, MENSAGEM_RELEITURA, type DepsComando } from '../src/modulos/businessmap/coleta-comando.js';
import { ErroColetaBm } from '../src/modulos/businessmap/coleta.js';
import { lerConferencia } from '../src/modulos/businessmap/conferencia.js';
import { hashesDaColeta } from '../src/modulos/businessmap/controle-coleta.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarClienteHttp } from '../src/plataforma/http.js';
import { bancoFalso, subirServidorBm, type Cenario, type OpcoesBanco, type ServidorBm } from './businessmap-coleta-duble.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// F3 do plano 052: o comando manual. Servidor falso (nenhuma chamada ao BusinessMap real) e bancos falsos por papel.
const S = montarEsquemas('');
const AGORA = new Date('2026-11-02T12:00:00Z');
const conf = lerConferencia();
const abertos: ServidorBm[] = [];
afterEach(async () => {
  for (const s of abertos.splice(0)) await s.fechar();
});

describe('analisarArgumentos', () => {
  it('--projetar (F4): vale nos dois modos, uma vez só', () => {
    expect(analisarArgumentos(['incremental', '--projetar'])).toEqual({ modo: 'incremental', projetar: true });
    expect(analisarArgumentos(['carga-inicial', '--inicio=2024-11-02', '--projetar', '--motivo=processo'])).toEqual({ modo: 'carga-inicial', inicio: '2024-11-02', motivo: 'processo', projetar: true });
    expect(() => analisarArgumentos(['incremental', '--projetar', '--projetar'])).toThrow(/^uso: bm:coleta .*\[--projetar\] \[--reconhecer-mudanca\]$/);
  });

  it('--reconhecer-mudanca (K-234): vale nos dois modos, uma vez só', () => {
    expect(analisarArgumentos(['incremental', '--reconhecer-mudanca'])).toEqual({ modo: 'incremental', reconhecerMudanca: true });
    expect(analisarArgumentos(['carga-inicial', '--reconhecer-mudanca', '--projetar'])).toEqual({ modo: 'carga-inicial', projetar: true, reconhecerMudanca: true });
    expect(() => analisarArgumentos(['incremental', '--reconhecer-mudanca', '--reconhecer-mudanca'])).toThrow(ErroColetaBm);
  });

  it('modo, início da carga e motivo global', () => {
    expect(analisarArgumentos(['incremental'])).toEqual({ modo: 'incremental' });
    expect(analisarArgumentos(['carga-inicial'])).toEqual({ modo: 'carga-inicial' });
    expect(analisarArgumentos(['carga-inicial', '--inicio=2024-11-02', '--motivo=processo'])).toEqual({ modo: 'carga-inicial', inicio: '2024-11-02', motivo: 'processo' });
  });

  it('motivo por chave (A2 do review da F2): `tabela:chave=motivo`, repetível', () => {
    const a = analisarArgumentos(['incremental', '--motivo-chave=ref_coluna:25|2532=processo', '--motivo-chave=ref_tipo_card:7=correcao']);
    expect(a.motivo).toEqual(new Map([['ref_coluna 25|2532', 'processo'], ['ref_tipo_card 7', 'correcao']]));
  });

  it.each([
    [[]], [['outro']], [['incremental', '--inicio=2024-11-02']], [['carga-inicial', '--inicio=2024-13-45']], [['carga-inicial', '--inicio=ontem']],
    [['carga-inicial', '--inicio=2024-11-02', '--inicio=2024-11-03']], [['incremental', '--motivo=talvez']], [['incremental', '--motivo=processo', '--motivo=correcao']],
    [['incremental', '--motivo-chave=ref_outra:1=processo']], [['incremental', '--motivo-chave=ref_coluna:1=talvez']], [['incremental', '--tudo']],
    [['incremental', '--motivo=processo', '--motivo-chave=ref_coluna:1=correcao']],
  ])('recusa %j com a linha de uso, sem eco do valor', (argv) => {
    expect(() => analisarArgumentos(argv)).toThrow(ErroColetaBm);
    try {
      analisarArgumentos(argv);
    } catch (e) {
      expect((e as ErroColetaBm).codigo).toBe('uso');
      expect((e as Error).message).toContain('uso: bm:coleta');
      expect((e as Error).message).not.toContain(argv.slice(1).join(' ') || '\0');
    }
  });
});

const estruturaDoQuadro35 = {
  data: {
    columns: {
      '3001': { name: 'Fazendo', section: 3, flow_type: 1, parent_column_id: 0, workflow_id: 300, limit: 0 },
      '3002': { name: 'Feito', section: 4, flow_type: 1, parent_column_id: 0, workflow_id: 300, limit: 0 },
    },
    child_columns: {},
    workflows: { '300': { name: 'WF', top_columns: [3001, 3002], bottom_columns: [3001, 3002] } },
  },
};
const corposRef = {
  '/boards/35/currentStructure': estruturaDoQuadro35,
  '/boards/35/workflows': { data: [{ workflow_id: 300, name: 'Projetos', type: 0 }] },
  '/cardTypes': { data: [{ type_id: 1, name: 'Story' }] },
};
const cenario = (extra: Partial<Cenario> = {}): Cenario => ({
  cards: { '35|active': [{ card_id: 1, title: 'Card 1', owner_user_id: 5, last_modified: '2026-10-30T10:00:00Z' }] },
  porPagina: 100, users: { '5': { user_id: 5, realname: 'NOME-MARCADOR', email: 'pessoa@exemplo.com' } }, status: {}, corpos: corposRef, ...extra,
});

/** Banco do papel de referência: sem vigências abertas; falha se `falharEm` aparecer no SQL. */
const bancoRef = (vigentes: Record<string, unknown[]> = {}, falharEm?: string) =>
  criarDublePg((c: Chamada): Resposta => {
    if (falharEm !== undefined && c.texto.includes(falharEm)) return new Error('falha simulada: Fazendo e Feito não podem aparecer na saída');
    const t = /FROM \S*\.(ref_\w+) WHERE vigente_ate IS NULL/.exec(c.texto)?.[1];
    if (t !== undefined) return (vigentes[t] ?? []) as unknown[];
    if (/ref_versao_criterio WHERE/.test(c.texto)) return [];
    if (/INSERT INTO \S*ref_versao_criterio \(/.test(c.texto)) return [{ versao_id: '7' }];
    return [];
  });

async function montar(c: Cenario, banco: OpcoesBanco = {}, ref = bancoRef(), quadros = [35]) {
  const servidor = await subirServidorBm(c);
  abertos.push(servidor);
  const coletor = bancoFalso(banco);
  const cliente = criarClienteHttp({ urlBase: servidor.url, apikey: 'chave-f3-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
  const deps: DepsComando = { cliente, poolColetor: coletor.pool, poolRef: ref.pool, conf, quadros, hostBase: 'bm.exemplo.test', agora: () => AGORA, S };
  return { servidor, coletor, ref, deps };
}
const comandos = (cs: Chamada[]): string[] => cs.map((c) => c.texto).filter((t) => /^(BEGIN|COMMIT|ROLLBACK)$/.test(t));
const insertsRef = (cs: Chamada[]): Chamada[] => cs.filter((c) => /^INSERT INTO dspd_bm\.ref_/.test(c.texto));

describe('executarColeta: trava, referência em transação do papel de referência, cards', () => {
  it('carga inicial completa: referência numa transação do dspd_ref; o dspd_coletor só escreve a contagem; cards no staging', async () => {
    const m = await montar(cenario());
    const r = await executarColeta(m.deps, { modo: 'carga-inicial' });
    expect(r).toMatchObject({ estado: 'sucesso', modo: 'carga_inicial', inicioCarga: '2025-11-02' });
    expect(comandos(m.ref.chamadas)).toEqual(['BEGIN', 'COMMIT']);
    expect(insertsRef(m.ref.chamadas).map((c) => c.texto.split(' ')[2])).toEqual(['dspd_bm.ref_quadro', 'dspd_bm.ref_workflow', 'dspd_bm.ref_coluna', 'dspd_bm.ref_coluna', 'dspd_bm.ref_tipo_card']);
    expect(insertsRef(m.coletor.chamadas)).toEqual([]);
    expect(m.coletor.chamadas.some((c) => /ref_versao_criterio/.test(c.texto))).toBe(false);
    expect(m.coletor.estado.contagens.find((c) => c.entidade === 'folha_sem_conferencia')).toMatchObject({ lidos: 0 });
    expect(m.coletor.chamadas.some((c) => c.texto.includes('pg_try_advisory_lock'))).toBe(true);
    expect(m.coletor.estado.stg.map((s) => s.idOrigem)).toEqual(['1']);
    expect(r.referencia).toMatchObject({ fechadas: 0, marca: false, semConferencia: 0 });
    expect(m.servidor.pedidos.every((p) => p.metodo === 'GET')).toBe(true);
    expect(m.servidor.pedidos.slice(0, 3).map((p) => p.caminho)).toEqual(['/boards/35/currentStructure', '/boards/35/workflows', '/cardTypes']);
  });

  it('a estrutura lida não é logada nem sai no resultado: nenhum nome de coluna na saída', async () => {
    const m = await montar(cenario());
    const r = await executarColeta(m.deps, { modo: 'carga-inicial' });
    const saida = JSON.stringify(r);
    for (const n of ['Fazendo', 'Feito', 'Projetos', 'currentStructure']) expect(saida).not.toContain(n);
    expect(m.coletor.estado.falhas).toEqual([]);
  });

  it('A2 da segurança: se um INSERT da referência falha, a transação do dspd_ref é desfeita (ROLLBACK, sem COMMIT) e os cards seguem, com só o código da falha', async () => {
    const m = await montar(cenario(), {}, bancoRef({}, 'INSERT INTO dspd_bm.ref_coluna'));
    const r = await executarColeta(m.deps, { modo: 'carga-inicial' });
    expect(comandos(m.ref.chamadas)).toEqual(['BEGIN', 'ROLLBACK']);
    expect(r).toMatchObject({ estado: 'parcial', referencia: null, falhas: { 'erro-interno': 1 } });
    expect(m.coletor.estado.falhas).toEqual([{ entidade: 'referencia', idOrigem: null, erro: 'erro-interno' }]);
    expect(m.coletor.estado.contagens.some((c) => c.entidade === 'folha_sem_conferencia')).toBe(false);
    expect(m.coletor.estado.stg).toHaveLength(1);
    const saida = JSON.stringify([r, m.coletor.estado]);
    expect(saida).not.toMatch(/Fazendo|Feito|falha simulada/);
  });

  it('mudança de significado: sem motivo nada é gravado; --motivo vale para todas; --motivo-chave vale só para a chave dita', async () => {
    const vigentes = { ref_tipo_card: [{ tipo_id: '1', nome: 'Story', eh_item: true, categoria: 'bug_interno', vigente_de: '2025-11-02', vigente_ate: null, motivo: null }] };
    const sem = await montar(cenario(), {}, bancoRef(vigentes));
    const rSem = await executarColeta(sem.deps, { modo: 'carga-inicial' });
    expect(rSem.falhas).toEqual({ 'referencia-motivo': 1 });
    // A1 do review da F3: a chave pendente sai no resultado, no formato do --motivo-chave, e a linha de volta é aceita pelo analisador
    expect(rSem.motivosPendentes).toEqual(['ref_tipo_card:1']);
    expect(analisarArgumentos(['carga-inicial', `--motivo-chave=${rSem.motivosPendentes[0]}=processo`]).motivo).toEqual(new Map([['ref_tipo_card 1', 'processo']]));
    expect(JSON.stringify(rSem)).not.toMatch(/Story|NOME-MARCADOR|pessoa@exemplo.com/);
    expect(insertsRef(sem.ref.chamadas)).toEqual([]);
    expect(comandos(sem.ref.chamadas)).toEqual(['BEGIN', 'ROLLBACK']);

    const global = await montar(cenario(), {}, bancoRef(vigentes));
    const rg = await executarColeta(global.deps, { modo: 'carga-inicial', motivo: 'correcao' });
    expect(rg.falhas).toEqual({});
    expect(rg.motivosPendentes).toEqual([]);
    expect(rg.referencia).toMatchObject({ fechadas: 1, marca: false });

    const chave = await montar(cenario(), {}, bancoRef(vigentes));
    const rc = await executarColeta(chave.deps, { modo: 'carga-inicial', motivo: new Map([['ref_tipo_card 1', 'processo']]) });
    expect(rc.falhas).toEqual({});
    expect(rc.referencia).toMatchObject({ fechadas: 1, marca: true });

    const outra = await montar(cenario(), {}, bancoRef(vigentes));
    const ro = await executarColeta(outra.deps, { modo: 'carga-inicial', motivo: new Map([['ref_tipo_card 99', 'processo']]) });
    expect(ro.falhas).toEqual({ 'referencia-motivo': 1 });
    expect(ro.motivosPendentes).toEqual(['ref_tipo_card:1']);
  });

  it('K-650 (caso da coleta 62): --motivo-chave sem mudança pendente não derruba a coleta e sai em aviso, só com a chave de referência', async () => {
    const vigentes = { ref_tipo_card: [{ tipo_id: '1', nome: 'Story', eh_item: true, categoria: 'bug_interno', vigente_de: '2025-11-02', vigente_ate: null, motivo: null }] };
    const avisados: string[] = [];
    const codigos: string[] = [];
    const m = await montar(cenario(), {}, bancoRef(vigentes));
    const motivo = new Map<string, 'processo'>([['ref_tipo_card 1', 'processo'], ['ref_coluna 25|2532', 'processo']]);
    const r = await executarColeta({ ...m.deps, avisar: (cod, msg) => { codigos.push(cod); avisados.push(msg); } }, { modo: 'carga-inicial', motivo });
    expect(r.falhas).toEqual({});
    expect(r.avisos).toEqual(['motivo-chave-sem-pendencia']);
    expect(avisados).toHaveLength(1);
    // A1 da segurança (PN-3): o código do aviso segue com a mensagem; a etiqueta do sal não pode rotular o aviso do K-650
    expect(codigos).toEqual(['motivo-chave-sem-pendencia']);
    expect(avisados[0]).toContain('ref_coluna:25|2532');
    expect(avisados[0]).not.toContain('ref_tipo_card');
    const certa = await montar(cenario(), {}, bancoRef(vigentes));
    const rc = await executarColeta({ ...certa.deps, avisar: (_cod, msg) => avisados.push(msg) }, { modo: 'carga-inicial', motivo: new Map([['ref_tipo_card 1', 'processo']]) });
    expect(rc.avisos).toEqual([]);
    expect(avisados).toHaveLength(1);
  });

  it('K-573 (A, review E1.494): a releitura por campo novo sai em aviso de texto fixo (sem entrar em avisos do JSON); sem campo novo, nenhum aviso', async () => {
    const campo = { campo: 'campo_customizado', codigo: '101', rotulo: 'sistema' };
    const velha = { ...hashesDaColeta('bm.exemplo.test', [35], []), dominio_sha256: 'z'.repeat(64) };
    const banco: OpcoesBanco = {
      refDominio: [campo], base: velha, historico: [{ ...campo, vigenteDe: '2026-11-05' }], versoes: ['2026-11-05'], marca: new Date('2026-11-01T12:00:00Z'), menorInicio: '2025-03-01',
    };
    const codigos: string[] = [];
    const textos: string[] = [];
    const m = await montar(cenario(), banco);
    const r = await executarColeta({ ...m.deps, avisar: (cod, msg) => { codigos.push(cod); textos.push(msg); } }, { modo: 'incremental', reconhecerMudanca: true });
    expect(r).toMatchObject({ estado: 'sucesso', releitura: true, avisos: [] });
    expect(codigos).toEqual([AVISO_RELEITURA]);
    expect(textos).toEqual([MENSAGEM_RELEITURA]);
    expect(MENSAGEM_RELEITURA).toContain('RELEITURA');
    const sem = await montar(cenario());
    await executarColeta({ ...sem.deps, avisar: (cod) => codigos.push(cod) }, { modo: 'carga-inicial' });
    expect(codigos).toEqual([AVISO_RELEITURA]);
  });

  it('A6 do review da F3: na retomada a referência recebe o início da carga retomada, não o de hoje', async () => {
    const parametros = { inicio_carga: '2025-08-15', iniciada_em: '2026-11-01T06:00:00Z', paginas: {} };
    const m = await montar(cenario(), { ultimaCarga: { status: 'parcial', parametros } });
    const r = await executarColeta(m.deps, { modo: 'carga-inicial' });
    expect(r).toMatchObject({ retomada: true, inicioCarga: '2025-08-15' });
    const vigencias = insertsRef(m.ref.chamadas).map((c) => c.valores.at(-1));
    expect(vigencias.length).toBeGreaterThan(0);
    expect(vigencias.every((v) => v === '2025-08-15')).toBe(true);
    // carga nova (sem carga anterior) continua com o início de hoje menos 12 meses; incremental ignora o contexto (a tabela já tem vigência)
    const nova = await montar(cenario());
    await executarColeta(nova.deps, { modo: 'carga-inicial' });
    expect(insertsRef(nova.ref.chamadas).every((c) => c.valores.at(-1) === '2025-11-02')).toBe(true);
  });

  it('F4, --projetar: projeta na mesma execução e sob a mesma trava, levando os responsáveis lidos em memória; sem a opção ou com coleta em falha, não projeta', async () => {
    const card = { card_id: 1, title: 'Card 1', created_at: '2026-10-01T10:00:00Z', owner_user_id: 5, co_owner_ids: [6], last_modified: '2026-10-30T10:00:00Z' };
    const m = await montar(cenario({ cards: { '35|active': [card] } }));
    const r = await executarColeta(m.deps, { modo: 'carga-inicial', projetar: true });
    expect(r.projecao).toMatchObject({ coletaId: 88, cards: 1, semCriacao: 0 });
    const dim = m.coletor.chamadas.find((c) => c.texto.startsWith('INSERT INTO dspd_bm.dim_card '))!;
    expect(dim.valores).toContainEqual(['5', '6']);
    // os ids de responsável não saem no resultado do comando
    expect(JSON.stringify(r)).not.toMatch(/"5"|"6"/);
    const ordem = m.coletor.chamadas.map((c) => c.texto);
    expect(ordem.findIndex((t) => t.startsWith('INSERT INTO dspd_bm.stg_card'))).toBeLessThan(ordem.findIndex((t) => t.startsWith('INSERT INTO dspd_bm.dim_card ')));
    expect(ordem.findIndex((t) => t.startsWith('INSERT INTO dspd_bm.dim_card '))).toBeLessThan(ordem.findIndex((t) => t.includes('pg_advisory_unlock')));

    // sem esquema informado, a coleta e o projetor usam o do ambiente
    const doAmbiente = await montar(cenario({ cards: { '35|active': [card] } }));
    const depsSemS: DepsComando = { ...doAmbiente.deps, S: undefined };
    expect((await executarColeta(depsSemS, { modo: 'carga-inicial', projetar: true })).projecao).toMatchObject({ cards: 1 });
    const sem = await montar(cenario({ cards: { '35|active': [card] } }));
    expect((await executarColeta(sem.deps, { modo: 'carga-inicial' })).projecao).toBeNull();
    expect(sem.coletor.chamadas.some((c) => c.texto.includes("'projecao'"))).toBe(false);

    const falha = await montar(cenario({ status: { '35|active': 404, '35|archived': 404, '35|discarded': 404 } }));
    const rf = await executarColeta(falha.deps, { modo: 'carga-inicial', projetar: true });
    expect(rf).toMatchObject({ estado: 'falha', projecao: null });
  });

  it('113 (P-113-TIPOS = 2a): a coleta com --projetar grava a categoria agregada sem a chave e o nome real só com tiposNomeReal true (a chave chega à projeção)', async () => {
    const card = { card_id: 1, type_id: 11, title: 'Card 1', created_at: '2026-10-01T10:00:00Z', owner_user_id: 5, last_modified: '2026-10-30T10:00:00Z' };
    const tipoRef = [{ tipo_id: '11', nome: 'História', eh_item: true, categoria: 'produto', vigente_de: '2020-01-01', vigente_ate: null, motivo: null }];
    const tiposGravados = async (extra: Partial<DepsComando>): Promise<unknown[]> => {
      const m = await montar(cenario({ cards: { '35|active': [card] } }));
      const desvia = <T extends { query: (t: string, v?: unknown[]) => Promise<unknown> }>(o: T): T => {
        const consulta = o.query.bind(o);
        return { ...o, query: (t: string, v?: unknown[]) => (t.includes('FROM dspd_bm.ref_tipo_card') ? Promise.resolve({ rows: tipoRef, rowCount: 1 }) : consulta(t, v)) };
      };
      const base = m.coletor.pool;
      const pool = { ...base, query: desvia(base).query, connect: async () => desvia(await base.connect()) } as unknown as DepsComando['poolColetor'];
      await executarColeta({ ...m.deps, poolColetor: pool, ...extra }, { modo: 'carga-inicial', projetar: true });
      return m.coletor.chamadas.filter((c) => c.texto.startsWith('INSERT INTO dspd_bm.dim_card ')).flatMap((c) => c.valores);
    };
    const sem = await tiposGravados({});
    expect(sem).toContain('Trabalho de produto');
    expect(sem).not.toContain('História');
    const falsa = await tiposGravados({ tiposNomeReal: false });
    expect(falsa).toContain('Trabalho de produto');
    const ligada = await tiposGravados({ tiposNomeReal: true });
    expect(ligada).toContain('História');
    expect(ligada).not.toContain('Trabalho de produto');
  });

  it('a etapa devolve o resultado e conta as folhas sem conferência só pelo dspd_coletor', async () => {
    const m = await montar(cenario());
    const r = await etapaReferencia(m.deps, '2026-11-02', '2025-11-02', undefined)(77);
    expect(r.inseridas).toBeGreaterThan(0);
    expect(comandos(m.ref.chamadas)).toEqual(['BEGIN', 'COMMIT']);
  });

  it('trava da fonte ocupada: recusa sem abrir coleta nem chamar o BusinessMap', async () => {
    const m = await montar(cenario(), { travaOcupada: true });
    await expect(executarColeta(m.deps, { modo: 'carga-inicial' })).rejects.toMatchObject({ name: 'ErroColetaBm', codigo: 'trava' });
    expect(m.coletor.estado.aberta).toBeUndefined();
    expect(m.servidor.pedidos).toEqual([]);
  });

  it('sem quadros configurados: recusa antes de qualquer coisa', async () => {
    const m = await montar(cenario(), {}, bancoRef(), []);
    await expect(executarColeta(m.deps, { modo: 'incremental' })).rejects.toMatchObject({ codigo: 'configuracao' });
    expect(m.coletor.chamadas).toEqual([]);
    expect(m.servidor.pedidos).toEqual([]);
  });

  it('K-234, --reconhecer-mudanca chega à coleta: com o endereço diferente da base, sem a opção recusa; com a opção segue', async () => {
    const base = { host_sha256: 'x'.repeat(64) };
    const marca = new Date('2026-11-01T06:00:00Z');
    const sem = await montar(cenario(), { base, marca });
    await expect(executarColeta(sem.deps, { modo: 'incremental' })).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    const com = await montar(cenario(), { base, marca });
    expect((await executarColeta(com.deps, { modo: 'incremental', reconhecerMudanca: true })).estado).toBe('sucesso');
  });

  it('incremental com marca: usa a data de hoje na referência, o tamanho de página e o esquema configurados', async () => {
    const m = await montar(cenario(), { marca: new Date('2026-11-01T06:00:00Z') });
    m.deps.paginaTamanho = 50;
    delete (m.deps as { S?: unknown }).S;
    const r = await executarColeta(m.deps, { modo: 'incremental', motivo: 'processo' });
    expect(r.estado).toBe('sucesso');
    expect(m.servidor.pedidos.find((p) => p.caminho === '/cards')!.consulta.get('per_page')).toBe('50');
  });
});
