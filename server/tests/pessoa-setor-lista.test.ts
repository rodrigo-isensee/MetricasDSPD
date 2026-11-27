import { execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { analisarArgumentosPessoaSetor, analisarLista, ErroPessoaSetor, lerListaPrivada, planejar, TETO_BYTES, type Existente, type Pessoa } from '../src/modulos/businessmap/pessoa-setor/index.js';

// Pedido 113 (K-600 L4): leitura do arquivo (AB1 a AB4, M3.1 a M3.5), validação e casamento (AB5 a AB7, 17a) e diferença de vigência (AB8). SÓ dados sintéticos gerados aqui.
const CAB = 'centro_custo;setor;cadastro;nome';
const CENTROS = new Set(['65302', '65304']);
const pessoas: Pessoa[] = [
  { pessoaRef: '1', responsavelId: '101', nome: 'Pessoa Teste 01' }, { pessoaRef: '2', responsavelId: '102', nome: 'Pessoa Teste 02' },
  { pessoaRef: '3', responsavelId: '103', nome: 'Pessoa Homonima' }, { pessoaRef: '4', responsavelId: '104', nome: 'PESSOA HOMÔNIMA' },
];
const lista = (...linhas: string[]): string => [linhas.some((l) => l.split(';').length === 5) ? `${CAB};usuario_bm` : CAB, ...linhas.map((l) => (l.split(';').length === 5 || !linhas.some((x) => x.split(';').length === 5) ? l : `${l};`))].join('\n');
const mensagem = (f: () => unknown): string => { try { f(); } catch (e) { return e instanceof ErroPessoaSetor ? e.message : 'outro'; } return ''; };

describe('113 K-600 L4: leitura do arquivo privado', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'pessoa-setor-'));
  afterAll(() => { rmSync(raiz, { recursive: true, force: true }); });
  const arquivo = (pasta: string, conteudo = lista('65302;x;000001;Pessoa Teste 01')): string => {
    mkdirSync(pasta, { recursive: true });
    const f = join(pasta, 'lista.csv');
    writeFileSync(f, conteudo, { mode: 0o600 });
    return f;
  };

  it('lê arquivo regular fora de repositório', () => { expect(lerListaPrivada(arquivo(join(raiz, 'ok')), {})).toContain('Pessoa Teste 01'); });
  it('AB1: recusa `.git` como arquivo (worktree) ou diretório, sem o conteúdo na mensagem', () => {
    const wt = join(raiz, 'wt');
    const f = arquivo(join(wt, 'sub'));
    writeFileSync(join(wt, '.git'), 'gitdir: /x');
    expect(mensagem(() => lerListaPrivada(f, {}))).toMatch(/repositório git/);
    const rep = join(raiz, 'rep');
    const g = arquivo(join(rep, 'a', 'b'));
    mkdirSync(join(rep, '.git'));
    const m = mensagem(() => lerListaPrivada(g, {}));
    expect(m).toMatch(/repositório git/);
    expect(m).not.toContain('Pessoa Teste');
    expect(m).not.toContain(raiz);
  });
  it('AB1: o próprio arquivo chamado `.git` (ponteiro de worktree) é recusado', () => {
    const f = join(raiz, 'ponteiro');
    mkdirSync(f);
    const ponteiro = join(f, '.git');
    writeFileSync(ponteiro, 'gitdir: /x');
    expect(mensagem(() => lerListaPrivada(ponteiro, {}))).toMatch(/repositório git/);
  });
  it('AB2: symlink de fora apontando para arquivo dentro de repositório é recusado pelo caminho real', () => {
    mkdirSync(join(raiz, 'rep2', '.git'), { recursive: true });
    const alvo = arquivo(join(raiz, 'rep2', 'dados'));
    const elo = join(raiz, 'elo.csv');
    symlinkSync(alvo, elo);
    expect(mensagem(() => lerListaPrivada(elo, {}))).toMatch(/repositório git/);
  });
  it('GIT_DIR e GIT_WORK_TREE no ambiente recusam', () => {
    const f = arquivo(join(raiz, 'env'));
    expect(mensagem(() => lerListaPrivada(f, { GIT_DIR: '/x' }))).toMatch(/GIT_DIR/);
    expect(mensagem(() => lerListaPrivada(f, { GIT_WORK_TREE: '/x' }))).toMatch(/GIT_DIR/);
  });
  it('AB3: FIFO e /dev/zero são recusados sem travar', () => {
    mkdirSync(join(raiz, 'fifo'));
    const fifo = join(raiz, 'fifo', 'p');
    execFileSync('mkfifo', [fifo]);
    expect(mensagem(() => lerListaPrivada(fifo, {}))).toMatch(/arquivo regular/);
    expect(mensagem(() => lerListaPrivada('/dev/zero', {}))).toMatch(/arquivo regular/);
  });
  it('AB4: arquivo no teto passa; 1 byte acima é recusado', () => {
    const base = `${lista('65302;x;1;Pessoa Teste 01')}\n`;
    const exato = arquivo(join(raiz, 'teto'), base + ' '.repeat(TETO_BYTES - base.length));
    expect(lerListaPrivada(exato, {}).length).toBe(TETO_BYTES);
    const acima = arquivo(join(raiz, 'acima'), `${base}${' '.repeat(TETO_BYTES - base.length + 1)}`);
    expect(mensagem(() => lerListaPrivada(acima, {}))).toMatch(/teto/);
  });
  it('M3.4: arquivo legível por grupo ou outros avisa em stderr, sem o caminho', () => {
    const f = arquivo(join(raiz, 'perm'));
    chmodSync(f, 0o644);
    const escrita = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    try {
      lerListaPrivada(f, {});
      expect(escrita).toHaveBeenCalledWith(expect.stringContaining('legível por grupo'));
      expect(String(escrita.mock.calls[0]![0])).not.toContain(raiz);
    } finally { escrita.mockRestore(); }
  });
  it('socket (a abertura falha) é recusado com texto fixo', async () => {
    const caminho = join(raiz, 's.sock');
    const servidor = createServer();
    await new Promise<void>((ok) => { servidor.listen(caminho, ok); });
    try { expect(mensagem(() => lerListaPrivada(caminho, {}))).toMatch(/ilegível/); } finally { servidor.close(); }
  });
  it('arquivo ausente e fora de UTF-8 recusam com texto fixo', () => {
    expect(mensagem(() => lerListaPrivada(join(raiz, 'nao-existe'), {}))).toMatch(/não encontrado/);
    const f = join(raiz, 'latin1.csv');
    writeFileSync(f, Buffer.from([0xe9, 0x3b]), { mode: 0o600 });
    expect(mensagem(() => lerListaPrivada(f, {}))).toMatch(/UTF-8/);
  });
});

describe('113 K-600 L4: formato, casamento e diferença', () => {
  it('argumentos: só --arquivo, --vigente-de e --gravar; sem opção de contorno, sem eco do valor', () => {
    expect(analisarArgumentosPessoaSetor(['--arquivo', 'a', '--vigente-de', '2026-11-23'])).toEqual({ arquivo: 'a', vigenteDe: '2026-11-23', gravar: false });
    expect(analisarArgumentosPessoaSetor(['--arquivo', 'a', '--vigente-de', '2028-02-29']).vigenteDe).toBe('2028-02-29');
    expect(analisarArgumentosPessoaSetor(['--gravar', '--vigente-de', '2026-11-23', '--arquivo', 'a']).gravar).toBe(true);
    for (const ruim of [['--arquivo', 'a'], ['--arquivo', 'a', '--vigente-de', '23/11/2026'], ['--arquivo', 'a', '--vigente-de', '2026-02-30'], ['--arquivo', 'a', '--vigente-de', '2026-02-31'], ['--arquivo', 'a', '--vigente-de', '2026-13-01'], ['--arquivo', 'a', '--vigente-de', '2026-11-23', '--aceitar-sem-par']])
      expect(mensagem(() => analisarArgumentosPessoaSetor(ruim))).toBe('uso');
  });
  it('AB5: cabeçalho, coluna e centro fora do mapa abortam citando só linha e coluna; o marcador nunca aparece', () => {
    const marcador = 'MARCADOR-SINTETICO-NOME';
    const msgs = [
      mensagem(() => analisarLista(`centro_custo;setor;nome\n65302;x;${marcador}`, CENTROS)),
      mensagem(() => analisarLista(lista(`99999;x;000009;${marcador}`), CENTROS)),
      mensagem(() => analisarLista(lista(`65302;x;000009;${marcador};12abc`), CENTROS)),
      mensagem(() => analisarLista(lista(`65302;x;${marcador}`), CENTROS)),
      mensagem(() => analisarLista(lista('65302;x;000009;   '), CENTROS)),
      mensagem(() => analisarLista(CAB, CENTROS)),
    ];
    expect(msgs).toEqual(expect.arrayContaining([expect.stringContaining('linha 2: coluna centro_custo inválida'), expect.stringContaining('linha 2: coluna nome inválida')]));
    expect(msgs.every((m) => m !== '' && !m.includes(marcador))).toBe(true);
  });
  it('lê com BOM e CRLF, descarta cadastro e setor, normaliza centro e nome', () => {
    const l = analisarLista(`\uFEFF${CAB};usuario_bm\r\n065302;Rótulo;000001;  Pessoa  TESTE 01 ;101\r\n`, CENTROS);
    expect(l).toEqual([{ centro: '65302', nome: 'pessoa teste 01', usuarioBm: '101' }]);
  });
  it('par único por nome normalizado (acento e caixa) e por usuario_bm; centro novo abre', () => {
    const l = analisarLista(lista('65302;x;1;pessoa téste 01', '65304;x;2;Nome Sem Par;102'), CENTROS);
    const p = planejar(l, pessoas, [], '2026-11-23');
    expect(p).toMatchObject({ lidas: 2, casadas: 2, semPar: 0, ambiguas: 0, abrir: [{ pessoaRef: '1', centro: '65302' }, { pessoaRef: '2', centro: '65304' }] });
  });
  it('AB6/AB7: homônimo no BM é ambíguo; nome sem par; usuario_bm inexistente é sem par; nada a gravar no plano', () => {
    const p = planejar(analisarLista(lista('65302;x;1;Pessoa Homonima', '65302;x;2;Ninguem Aqui', '65302;x;3;Pessoa Teste 01;999'), CENTROS), pessoas, [], '2026-11-23');
    expect(p).toMatchObject({ casadas: 0, semPar: 2, ambiguas: 1, abrir: [], fechar: [] });
  });
  it('duas linhas na mesma pessoa (nome repetido ou nome e usuario_bm) contam como ambíguas', () => {
    const p = planejar(analisarLista(lista('65302;x;1;Pessoa Teste 01', '65304;x;2;Pessoa Teste 01', '65302;x;3;Outro;102', '65302;x;4;Pessoa Teste 02'), CENTROS), pessoas, [], '2026-11-23');
    expect(p).toMatchObject({ casadas: 0, semPar: 0, ambiguas: 4 });
  });
  it('AB8: igual não muda; mudou de centro fecha e abre; quem saiu da lista fecha; nunca apaga', () => {
    const ex: Existente[] = [
      { pessoaRef: '1', centro: '65302', vigenteDe: '2026-11-01', vigenteAte: null }, { pessoaRef: '2', centro: '65302', vigenteDe: '2026-11-01', vigenteAte: null },
      { pessoaRef: '3', centro: '65304', vigenteDe: '2026-11-01', vigenteAte: null },
    ];
    const p = planejar(analisarLista(lista('65302;x;1;Pessoa Teste 01', '65304;x;2;Pessoa Teste 02'), CENTROS), pessoas, ex, '2026-12-01');
    expect(p).toMatchObject({ iguais: 1, abrir: [{ pessoaRef: '2', centro: '65304' }], fechar: ['2', '3'] });
  });
  it('vigência nova igual ou anterior à gravada de quem muda ou sai recusa cedo, sem valor de linha; quem não muda não pesa', () => {
    const ex: Existente[] = [{ pessoaRef: '2', centro: '65302', vigenteDe: '2026-12-01', vigenteAte: null }, { pessoaRef: '1', centro: '65302', vigenteDe: '2026-12-01', vigenteAte: null }];
    const muda = analisarLista(lista('65302;x;1;Pessoa Teste 01', '65304;x;2;Pessoa Teste 02'), CENTROS);
    for (const dia of ['2026-12-01', '2026-11-30']) expect(mensagem(() => planejar(muda, pessoas, ex, dia))).toMatch(/não é posterior/);
    expect(mensagem(() => planejar(analisarLista(lista('65302;x;1;Pessoa Teste 01'), CENTROS), pessoas, ex, '2026-12-01'))).toMatch(/não é posterior/); // pessoa 2 saiu
    expect(planejar(analisarLista(lista('65302;x;1;Pessoa Teste 01', '65302;x;2;Pessoa Teste 02'), CENTROS), pessoas, ex, '2026-12-01').iguais).toBe(2);
    const volta: Existente[] = [{ pessoaRef: '1', centro: '65302', vigenteDe: '2026-10-01', vigenteAte: '2026-12-05' }];
    expect(mensagem(() => planejar(analisarLista(lista('65302;x;1;Pessoa Teste 01'), CENTROS), pessoas, volta, '2026-12-05'))).toMatch(/não é posterior/);
  });
});
