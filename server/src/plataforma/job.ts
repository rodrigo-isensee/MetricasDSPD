// Contrato dos jobs (lote 3, F0; docs/architecture/110-lote3-jobs.md, seções 2 e 3.3): sinais, códigos de saída e execução de entrada.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { descarregarApm } from './apm.js';

/** Códigos de saída de todo job. Nunca 0 em falha. */
export const CODIGO = { OK: 0, ERRO: 1, USO: 2, PARCIAL: 3, RECUSA: 4, SIGTERM: 143 } as const;

const DIR_SERVIDOR = fileURLToPath(new URL('../../', import.meta.url));

/** Compilado (o próprio módulo é `.js`, em `dist`) ou em desenvolvimento (`.ts`, via tsx). O teste passa `compilado` à mão. */
const EM_DIST = import.meta.url.endsWith('.js');

/**
 * O comando do filho fica aqui, num lugar só. Compilado (imagem, lote 5c): `dist/entradas/<x>.js`, sem tsx.
 * Em desenvolvimento: `--import tsx src/entradas/<x>.ts`. O filho não carrega o APM (entradas sem o `--import` do APM
 * rodam sem ele, por decisão de escopo; ver `entradas/apm-partida.ts`).
 */
export const comandoDoFilho = (entrada: string, compilado: boolean = EM_DIST): string[] =>
  compilado ? [arquivoDaEntrada(entrada, true)] : ['--import', 'tsx', arquivoDaEntrada(entrada, false)];

/**
 * O arquivo da entrada, relativo a `server/`, nos dois modos: `dist/entradas/<x>.js` (compilado; a imagem não tem `src`) ou
 * `src/entradas/<x>.ts` (desenvolvimento). Mesma validação do nome nos dois modos.
 */
export const arquivoDaEntrada = (entrada: string, compilado: boolean = EM_DIST): string => {
  if (!/^[a-z0-9-]+$/.test(entrada)) throw new Error(`nome de entrada inválido: ${JSON.stringify(entrada)} (só letras minúsculas, dígitos e hífen)`);
  return compilado ? `dist/entradas/${entrada}.js` : `src/entradas/${entrada}.ts`;
};

/** A entrada existe neste modo? `dir` é `server/` com a barra final (o teste passa uma pasta de teste). */
export const entradaExiste = (entrada: string, compilado: boolean = EM_DIST, dir: string = DIR_SERVIDOR): boolean =>
  existsSync(dir + arquivoDaEntrada(entrada, compilado));

/** Passos do preparo que valem nesta versão: o passo opcional só entra se o arquivo da sua entrada existir (nos dois modos). */
export const passosPresentes = <T extends { entrada: string; opcional?: boolean }>(
  passos: readonly T[],
  existe: (entrada: string) => boolean = (e) => entradaExiste(e),
): T[] => passos.filter((p) => !p.opcional || existe(p.entrada));

/** Teto do flush do APM no sinal (seção 3.6): próprio e fixo, independente do teto do sinal. */
const TETO_FLUSH_MS = 2000;

/** Filhos de `executarEntrada` ainda vivos; `esperarFilho` espera por eles (nunca rejeita). */
const filhosVivos = new Set<Promise<unknown>>();

/**
 * Para o `aoSair` de um agregador: espera o filho corrente sair (por SIGTERM repassado ou, no teto de `executarEntrada`, SIGKILL).
 * O `tetoMs` do `instalarSinais` do agregador tem de ficar ACIMA do teto do filho (20 s): `instalarSinais('agg', esperarFilho, { tetoMs: 25_000 })`.
 * Com `aoSair` vazio e teto de 2 s o pai sai 143 em ms e deixa o filho órfão (review A2).
 */
export const esperarFilho = (): Promise<unknown> => Promise.allSettled([...filhosVivos]);

export interface DepsSinais {
  alvo: Pick<NodeJS.Process, 'once'>;
  sair: (codigo: number) => void;
  escrever: (linha: string) => void;
  tetoMs: number;
  /** Flush do APM com o teto recebido (injetável para o teste). */
  descarregar: (tetoMs: number) => Promise<unknown>;
}

/**
 * Registra SIGTERM e SIGINT uma vez. No sinal: escreve `{evento:"sigterm", job}`, aborta o `AbortSignal` devolvido (para repassar ao filho),
 * roda `aoSair` e descarrega o APM (teto próprio de 2 s) e sai com 143 ao fim do teto ou antes. Sai por `process.exit`, não por `exitCode`:
 * o fluxo principal pode terminar e pôr `exitCode = 0` antes da saída. Agregador com filho: `aoSair = esperarFilho` e `tetoMs` acima de 20 s.
 */
export function instalarSinais(nome: string, aoSair: () => Promise<unknown>, deps?: Partial<DepsSinais>): AbortSignal {
  const d: DepsSinais = {
    alvo: process,
    sair: (c) => process.exit(c),
    escrever: (l) => void process.stdout.write(l),
    tetoMs: 2000,
    descarregar: (t) => descarregarApm(undefined, undefined, t),
    ...deps,
  };
  const controle = new AbortController();
  let tratado = false;
  const tratar = (sinal: NodeJS.Signals): void => {
    if (tratado) return;
    tratado = true;
    d.escrever(`${JSON.stringify({ evento: sinal.toLowerCase(), job: nome })}\n`);
    controle.abort();
    let timer: NodeJS.Timeout | undefined;
    const teto = new Promise<void>((resolver) => { timer = setTimeout(resolver, d.tetoMs); });
    const feito = Promise.allSettled([Promise.resolve().then(aoSair), d.descarregar(Math.min(d.tetoMs, TETO_FLUSH_MS))]);
    void Promise.race([feito, teto]).finally(() => { clearTimeout(timer); d.sair(CODIGO.SIGTERM); });
  };
  d.alvo.once('SIGTERM', tratar);
  d.alvo.once('SIGINT', tratar);
  return controle.signal;
}

/**
 * Roda `src/entradas/<entrada>.ts` num filho assíncrono (herda stdio e ambiente). No aborto do `sinal` repassa SIGTERM ao filho e,
 * se ele não sair em `tetoMs` (20 s), SIGKILL. Devolve o código de saída do filho: 143 só se o filho morreu por sinal depois do repasse;
 * morto por outro sinal (OOM, SIGSEGV) devolve 1. `entrada` só com `[a-z0-9-]`. `comando` é a costura do teste.
 */
export function executarEntrada(
  entrada: string,
  args: readonly string[] = [],
  sinal?: AbortSignal,
  tetoMs = 20_000,
  comando: (entrada: string) => string[] = (e) => comandoDoFilho(e),
): Promise<number> {
  const fim = new Promise<number>((resolver, rejeitar) => {
    const filho = spawn(process.execPath, [...comando(entrada), ...args], { cwd: DIR_SERVIDOR, stdio: 'inherit', env: process.env });
    let matar: NodeJS.Timeout | undefined;
    let repassado = false;
    const repassar = (): void => {
      repassado = true;
      filho.kill('SIGTERM');
      matar = setTimeout(() => filho.kill('SIGKILL'), tetoMs);
    };
    if (sinal?.aborted) repassar();
    else sinal?.addEventListener('abort', repassar, { once: true });
    filho.once('error', rejeitar);
    filho.once('close', (codigo) => {
      clearTimeout(matar);
      sinal?.removeEventListener('abort', repassar);
      resolver(codigo ?? (repassado ? CODIGO.SIGTERM : CODIGO.ERRO));
    });
  });
  const sai = (): void => void filhosVivos.delete(fim);
  filhosVivos.add(fim);
  fim.then(sai, sai);
  return fim;
}
