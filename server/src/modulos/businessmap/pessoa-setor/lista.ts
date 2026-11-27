import { ErroPessoaSetor } from './arquivo.js';

/** Minúsculas, sem acento e com espaços simples (a regra do dicionário do apontamento, repetida aqui para o módulo não depender dele). */
const normalizar = (t: string): string => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Cabeçalho exato da lista do RH, mais `usuario_bm` opcional (17a). `cadastro` e `setor` são descartados no parse e nunca passam adiante (M3.5). */
const CABECALHO = ['centro_custo', 'setor', 'cadastro', 'nome'] as const;
export interface Linha { centro: string; nome: string; usuarioBm?: string }
export interface Pessoa { pessoaRef: string; responsavelId: string; nome: string }
/** O que há em `ref_pessoa_setor` (todas as linhas, datas AAAA-MM-DD). */
export interface Existente { pessoaRef: string; centro: string; vigenteDe: string; vigenteAte: string | null }
export interface Plano { lidas: number; casadas: number; semPar: number; ambiguas: number; iguais: number; abrir: Array<{ pessoaRef: string; centro: string }>; fechar: string[] }

/** Valida e lê o texto. Linha inválida aborta tudo; a mensagem cita só o número da linha e o nome da coluna (M4.1). `centros` = mapa do domínio (16a), sem zeros à esquerda. */
export function analisarLista(texto: string, centros: ReadonlySet<string>): Linha[] {
  const [cab = '', ...corpo] = texto.replace(/^\uFEFF/, '').split(/\r?\n/);
  const nomes = cab.split(';');
  const colunas = [...CABECALHO, ...(nomes.length === 5 ? ['usuario_bm'] : [])];
  if (nomes.length !== colunas.length || nomes.some((c, i) => c !== colunas[i])) throw new ErroPessoaSetor('cabeçalho inválido (esperado centro_custo;setor;cadastro;nome[;usuario_bm])');
  const linhas: Linha[] = [];
  for (const [i, bruta] of corpo.entries()) {
    if (bruta.trim() === '') continue;
    const n = i + 2;
    const v = bruta.split(';').map((c) => c.trim());
    const falha = (coluna: string): never => { throw new ErroPessoaSetor(`linha ${n}: coluna ${coluna} inválida`); };
    if (v.length !== colunas.length) throw new ErroPessoaSetor(`linha ${n}: número de colunas diferente do cabeçalho`);
    if (!/^\d{1,10}$/.test(v[0]!) || !centros.has(String(Number(v[0])))) falha('centro_custo');
    if (normalizar(v[3]!) === '') falha('nome');
    if (v[4] !== undefined && v[4] !== '' && !/^\d{1,18}$/.test(v[4])) falha('usuario_bm');
    linhas.push({ centro: String(Number(v[0])), nome: normalizar(v[3]!), ...(v[4] ? { usuarioBm: v[4] } : {}) });
  }
  if (linhas.length === 0) throw new ErroPessoaSetor('lista sem nenhuma linha de pessoa');
  return linhas;
}

/**
 * Casa em memória (M4.2) e compara com o que está gravado. Pessoa pelo `usuario_bm` (só com `responsavel_id` existente, M4.5) ou pelo nome normalizado, só com par único (17a).
 * Duas linhas da lista que caem na mesma pessoa contam como ambíguas. `vigenteDe` igual ou anterior ao que já está gravado de quem muda, sai ou volta recusa cedo.
 */
export function planejar(linhas: readonly Linha[], pessoas: readonly Pessoa[], existentes: readonly Existente[], vigenteDe: string): Plano {
  const porNome = new Map<string, Pessoa[]>();
  for (const p of pessoas) porNome.set(normalizar(p.nome), [...(porNome.get(normalizar(p.nome)) ?? []), p]);
  const porId = new Map(pessoas.map((p) => [p.responsavelId, p]));
  const lidas = linhas.length;
  const candidatas = linhas.map((l) => (l.usuarioBm !== undefined ? [porId.get(l.usuarioBm)].flatMap((p) => (p ? [p] : [])) : (porNome.get(l.nome) ?? [])));
  const contagem = new Map<string, number>();
  for (const c of candidatas) if (c.length === 1) contagem.set(c[0]!.pessoaRef, (contagem.get(c[0]!.pessoaRef) ?? 0) + 1);
  const pares = new Map<string, string>();
  let semPar = 0, ambiguas = 0;
  for (const [i, c] of candidatas.entries()) {
    if (c.length === 0) semPar++;
    else if (c.length > 1 || contagem.get(c[0]!.pessoaRef)! > 1) ambiguas++;
    else pares.set(c[0]!.pessoaRef, linhas[i]!.centro);
  }
  const plano: Plano = { lidas, casadas: pares.size, semPar, ambiguas, iguais: 0, abrir: [], fechar: [] };
  if (semPar + ambiguas > 0) return plano;
  const vigentes = new Map(existentes.filter((e) => e.vigenteAte === null).map((e) => [e.pessoaRef, e.centro]));
  const recusa = (ref: string): void => {
    if (existentes.some((e) => e.pessoaRef === ref && (e.vigenteAte ?? e.vigenteDe) >= vigenteDe)) throw new ErroPessoaSetor('a data de vigência da lista não é posterior à vigência já gravada de uma pessoa que muda, sai ou volta');
  };
  for (const [ref, centro] of pares) {
    if (vigentes.get(ref) === centro) { plano.iguais++; continue; }
    recusa(ref);
    if (vigentes.has(ref)) plano.fechar.push(ref);
    plano.abrir.push({ pessoaRef: ref, centro });
  }
  for (const ref of vigentes.keys()) if (!pares.has(ref)) { recusa(ref); plano.fechar.push(ref); }
  return plano;
}
