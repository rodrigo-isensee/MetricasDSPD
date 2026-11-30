import { ErroPessoaSetor } from './arquivo.js';

/** Minúsculas, sem acento e com espaços simples (a regra do dicionário do apontamento, repetida aqui para o módulo não depender dele). */
const normalizar = (t: string): string => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Cabeçalho exato da lista do RH, mais `usuario_bm` opcional (17a). M3.5 (forma A, P-RHC-M35): o `cadastro` é lido só para igualdade entre linhas do mesmo arquivo, dentro de `analisarLista`.
 * Sai dali só `grupo`, o número da primeira linha do arquivo com o mesmo cadastro, nunca o posto do valor, hash, prefixo ou tamanho. `grupo` não sai de `planejar`. O `setor` continua descartado no parse.
 */
const CABECALHO = ['centro_custo', 'setor', 'cadastro', 'nome'] as const;
export interface Linha { centro: string; nome: string; grupo: number; usuarioBm?: string }
export interface Pessoa { pessoaRef: string; responsavelId: string; nome: string }
/** O que há em `ref_pessoa_setor` (todas as linhas, datas AAAA-MM-DD). */
export interface Existente { pessoaRef: string; centro: string; vigenteDe: string; vigenteAte: string | null }
/** O que há em `ref_pessoa_grupo` (todas as linhas, datas AAAA-MM-DD). */
export interface ExistenteGrupo { pessoaRef: string; principal: string; vigenteDe: string; vigenteAte: string | null }
/** Entrada opcional do grupo de contas. `ultimoApontamento` (pessoa_ref -> AAAA-MM-DD) só escolhe a principal e fica em memória: não entra no `Plano` (A4). */
export interface EntradaGrupo { existentes?: readonly ExistenteGrupo[]; ultimoApontamento?: ReadonlyMap<string, string> }
export interface Plano {
  lidas: number; casadas: number; semPar: number; ambiguas: number; iguais: number; abrir: Array<{ pessoaRef: string; centro: string }>; fechar: string[];
  /** Grupos de duas ou mais contas e quantas contas eles juntam (contagens da saída; o número do grupo no arquivo não sai daqui). */
  grupos: number; contasAgrupadas: number; iguaisGrupo: number; abrirGrupo: Array<{ pessoaRef: string; principal: string }>; fecharGrupo: string[];
}

const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Valida e lê o texto. Linha inválida aborta tudo; a mensagem cita só o número da linha e o nome da coluna (M4.1). `centros` = mapa do domínio (16a), sem zeros à esquerda. */
export function analisarLista(texto: string, centros: ReadonlySet<string>): Linha[] {
  const [cab = '', ...corpo] = texto.replace(/^\uFEFF/, '').split(/\r?\n/);
  const nomes = cab.split(';');
  const colunas = [...CABECALHO, ...(nomes.length === 5 ? ['usuario_bm'] : [])];
  if (nomes.length !== colunas.length || nomes.some((c, i) => c !== colunas[i])) throw new ErroPessoaSetor('cabeçalho inválido (esperado centro_custo;setor;cadastro;nome[;usuario_bm])');
  const linhas: Linha[] = [];
  /** Só dentro desta função: cadastro (valor) -> primeira linha com ele. O valor nunca é guardado fora deste mapa nem citado em mensagem. */
  const primeira = new Map<string, { n: number; centro: string; nome: string }>();
  for (const [i, bruta] of corpo.entries()) {
    if (bruta.trim() === '') continue;
    const n = i + 2;
    const v = bruta.split(';').map((c) => c.trim());
    const falha = (coluna: string): never => { throw new ErroPessoaSetor(`linha ${n}: coluna ${coluna} inválida`); };
    if (v.length !== colunas.length) throw new ErroPessoaSetor(`linha ${n}: número de colunas diferente do cabeçalho`);
    if (!/^\d{1,10}$/.test(v[0]!) || !centros.has(String(Number(v[0])))) falha('centro_custo');
    if (normalizar(v[3]!) === '') falha('nome');
    if (v[4] !== undefined && v[4] !== '' && !/^\d{1,18}$/.test(v[4])) falha('usuario_bm');
    const centro = String(Number(v[0])), nome = normalizar(v[3]!);
    let grupo = n; // cadastro vazio não junta: a linha forma um grupo sozinha
    if (v[2] !== '') {
      const antes = primeira.get(v[2]!);
      if (antes === undefined) primeira.set(v[2]!, { n, centro, nome });
      else if (antes.centro !== centro || antes.nome !== nome) throw new ErroPessoaSetor(`linha ${n}: cadastro repetido com centro ou nome diferente`);
      else grupo = antes.n;
    }
    linhas.push({ centro, nome, grupo, ...(v[4] ? { usuarioBm: v[4] } : {}) });
  }
  if (linhas.length === 0) throw new ErroPessoaSetor('lista sem nenhuma linha de pessoa');
  return linhas;
}

/**
 * Casa em memória (M4.2) e compara com o que está gravado. Pessoa pelo `usuario_bm` (só com `responsavel_id` existente, M4.5) ou pelo nome normalizado, só com par único (17a).
 * Duas linhas da lista que caem na mesma pessoa contam como ambíguas. `vigenteDe` igual ou anterior ao que já está gravado de quem muda, sai ou volta recusa cedo.
 * Grupo de contas (pedido 123): as pessoas casadas das linhas com o mesmo `grupo` formam uma equipe de contas da mesma pessoa; a principal é a de apontamento ativo mais recente
 * e, no empate (inclusive sem nenhum), a de menor `pessoa_ref`. A principal só é escolhida de novo quando o conjunto de contas do grupo muda; enquanto é o mesmo, vale a gravada (P-RHC2, A: fixa).
 * Grupo de uma conta não gera linha.
 */
export function planejar(linhas: readonly Linha[], pessoas: readonly Pessoa[], existentes: readonly Existente[], vigenteDe: string, entradaGrupo: EntradaGrupo = {}): Plano {
  const porNome = new Map<string, Pessoa[]>();
  for (const p of pessoas) porNome.set(normalizar(p.nome), [...(porNome.get(normalizar(p.nome)) ?? []), p]);
  const porId = new Map(pessoas.map((p) => [p.responsavelId, p]));
  const lidas = linhas.length;
  const candidatas = linhas.map((l) => (l.usuarioBm !== undefined ? [porId.get(l.usuarioBm)].flatMap((p) => (p ? [p] : [])) : (porNome.get(l.nome) ?? [])));
  const contagem = new Map<string, number>();
  for (const c of candidatas) if (c.length === 1) contagem.set(c[0]!.pessoaRef, (contagem.get(c[0]!.pessoaRef) ?? 0) + 1);
  const pares = new Map<string, string>();
  const grupoDe = new Map<string, number>();
  let semPar = 0, ambiguas = 0;
  for (const [i, c] of candidatas.entries()) {
    if (c.length === 0) semPar++;
    else if (c.length > 1 || contagem.get(c[0]!.pessoaRef)! > 1) ambiguas++;
    else { pares.set(c[0]!.pessoaRef, linhas[i]!.centro); grupoDe.set(c[0]!.pessoaRef, linhas[i]!.grupo); }
  }
  const membros = new Map<number, string[]>();
  for (const [ref, g] of grupoDe) membros.set(g, [...(membros.get(g) ?? []), ref]);
  const ultimo = entradaGrupo.ultimoApontamento ?? new Map<string, string>();
  const principalDe = new Map<string, string>();
  const gravados = entradaGrupo.existentes ?? [];
  const vigentesG = new Map(gravados.filter((e) => e.vigenteAte === null).map((e) => [e.pessoaRef, e.principal]));
  let grupos = 0;
  for (const refs of membros.values()) {
    if (refs.length < 2) continue;
    grupos++;
    // P-RHC2 (A: fixa): com o mesmo conjunto de contas já gravado (todas com a mesma principal, que é uma delas, e nenhuma conta de fora apontando para ela), a principal gravada fica.
    const gravada = vigentesG.get(refs[0]!);
    const fixa = gravada !== undefined && refs.includes(gravada) && refs.every((r) => vigentesG.get(r) === gravada) && [...vigentesG.values()].filter((q) => q === gravada).length === refs.length;
    const [principal] = fixa ? [gravada] : [...refs].sort((a, b) => cmp(ultimo.get(b) ?? '', ultimo.get(a) ?? '') || (BigInt(a) < BigInt(b) ? -1 : BigInt(a) > BigInt(b) ? 1 : 0));
    for (const ref of refs) principalDe.set(ref, principal!);
  }
  const plano: Plano = { lidas, casadas: pares.size, semPar, ambiguas, iguais: 0, abrir: [], fechar: [], grupos, contasAgrupadas: principalDe.size, iguaisGrupo: 0, abrirGrupo: [], fecharGrupo: [] };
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
  const recusaG = (ref: string): void => {
    if (gravados.some((e) => e.pessoaRef === ref && (e.vigenteAte ?? e.vigenteDe) >= vigenteDe)) throw new ErroPessoaSetor('a data de vigência da lista não é posterior à vigência já gravada de uma conta que muda de grupo, sai dele ou volta');
  };
  for (const [ref, principal] of principalDe) {
    if (vigentesG.get(ref) === principal) { plano.iguaisGrupo++; continue; }
    recusaG(ref);
    if (vigentesG.has(ref)) plano.fecharGrupo.push(ref);
    plano.abrirGrupo.push({ pessoaRef: ref, principal });
  }
  for (const ref of vigentesG.keys()) if (!principalDe.has(ref)) { recusaG(ref); plano.fecharGrupo.push(ref); }
  return plano;
}
