import { constants, closeSync, fstatSync, lstatSync, openSync, readSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

/** Falha do comando `bm:pessoa-setor-sync`. A mensagem é SEMPRE texto fixo, número de linha e nome de coluna: nunca valor do arquivo, nome nem caminho (M4.1). */
export class ErroPessoaSetor extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'ErroPessoaSetor';
  }
}
/** Teto por bytes (M3.3): a lista do RH cabe folgada; acima disso não é a lista. */
export const TETO_BYTES = 256 * 1024;

const temGit = (pasta: string): boolean => {
  try { lstatSync(join(pasta, '.git')); return true; } catch { return false; }
};

/**
 * Lê a lista privada (K-600 L4, M3.1 a M3.4). Recusa, SEM ler o conteúdo, caminho real dentro de qualquer repositório (`.git` arquivo ou diretório em qualquer nível,
 * `GIT_DIR`, `GIT_WORK_TREE`), o que não é arquivo regular (FIFO, dispositivo; a abertura não bloqueia) e o que passa do teto (lê no máximo teto + 1 byte).
 */
export function lerListaPrivada(caminho: string, env: NodeJS.ProcessEnv): string {
  if (env.GIT_DIR !== undefined || env.GIT_WORK_TREE !== undefined) throw new ErroPessoaSetor('GIT_DIR ou GIT_WORK_TREE definido: a lista não é lida com o ambiente do git ligado');
  let real: string;
  try { real = realpathSync(caminho); } catch { throw new ErroPessoaSetor('arquivo da lista não encontrado ou ilegível'); }
  if (basename(real) === '.git') throw new ErroPessoaSetor('a lista está dentro de um repositório git');
  for (let d = dirname(real); ; d = dirname(d)) {
    if (temGit(d)) throw new ErroPessoaSetor('a lista está dentro de um repositório git (use uma pasta fora de qualquer repositório)');
    if (dirname(d) === d) break;
  }
  let fd: number | undefined;
  try {
    fd = openSync(real, constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOFOLLOW);
    const st = fstatSync(fd);
    const visto = statSync(real);
    if (!st.isFile() || st.dev !== visto.dev || st.ino !== visto.ino) throw new ErroPessoaSetor('o caminho da lista não é um arquivo regular');
    if (st.size > TETO_BYTES) throw new ErroPessoaSetor(`a lista passa do teto de ${TETO_BYTES} bytes`);
    if ((st.mode & 0o077) !== 0) process.stderr.write('aviso: a lista é legível por grupo ou outros; restrinja a permissão (chmod 600)\n');
    const buf = Buffer.alloc(TETO_BYTES + 1);
    let n = 0;
    for (let r = 1; r > 0 && n < buf.length; n += r) r = readSync(fd, buf, n, buf.length - n, null);
    if (n > TETO_BYTES) throw new ErroPessoaSetor(`a lista passa do teto de ${TETO_BYTES} bytes`);
    return new TextDecoder('utf-8', { fatal: true }).decode(buf.subarray(0, n));
  } catch (e) {
    throw e instanceof ErroPessoaSetor ? e : new ErroPessoaSetor('arquivo da lista ilegível ou fora de UTF-8');
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}
