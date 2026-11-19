import { pathToFileURL } from 'node:url';
import { dataCivilValida } from '../modulos/referencia/index.js';
import { CODIGO, esperarFilho, executarEntrada, instalarSinais } from '../plataforma/job.js';
import { executarPassos, type Passo, type ResultadoPreparo } from '../plataforma/db/vm-preparar.js';

// Entrada `ref:sync-tudo [AAAA-MM-DD]` (lote 3, F2; docs/architecture/110-lote3-jobs.md, 3.2): as quatro referências semanais num comando só,
// em ordem e parando no primeiro código diferente de 0 (nomeia o passo). A data opcional vai aos quatro passos. Fora daqui: `bm:ref-sync-sle`
// (só no preparo da versão), reprojeções e critérios. Cada passo é idempotente e usa o papel `dspd_ref`; o filho herda o ambiente.
// A ordem é a do preparo (o calendário antes dos alvos em dias úteis), não a do systemd.
export const PASSOS_SEMANAIS: readonly Passo[] = [
  { nome: 'ref:sync-calendario', entrada: 'ref-sync-calendario' },
  { nome: 'bm:ref-sync', entrada: 'ref-sync-businessmap' },
  { nome: 'ac:ref-sync', entrada: 'ref-sync-ac' },
  { nome: 'bm:ref-sync-apontamento', entrada: 'ref-sync-apontamento' },
];

/** Roda os passos semanais com `rodar` (código de saída do passo); para no primeiro que falhar. */
export const executarSemanais = (rodar: (p: Passo) => Promise<number>): Promise<ResultadoPreparo> => executarPassos(PASSOS_SEMANAIS, rodar);

/** Teto do sinal do agregador: acima dos 20 s do SIGKILL do filho (doc de `instalarSinais`; review A2 da F0). */
export const TETO_SINAL_MS = 25_000;

/** Instala os sinais do agregador: o pai espera o filho sair antes do 143, em vez de deixá-lo órfão. `instalar` é a costura do teste. */
export const instalarSinaisDoAgregador = (instalar: typeof instalarSinais = instalarSinais): AbortSignal =>
  instalar('ref-sync-tudo', esperarFilho, { tetoMs: TETO_SINAL_MS });

/** Costuras do teste: o que roda um passo e a instalação dos sinais. */
export interface DepsPrincipal {
  executar: typeof executarEntrada;
  instalar: typeof instalarSinais;
}

export async function principal(args: readonly string[], deps: Partial<DepsPrincipal> = {}): Promise<number> {
  const executar = deps.executar ?? executarEntrada;
  if (args.length > 1 || (args[0] !== undefined && !dataCivilValida(args[0]))) {
    process.stderr.write('uso: ref:sync-tudo [AAAA-MM-DD]\n');
    return CODIGO.USO;
  }
  const sinal = instalarSinaisDoAgregador(deps.instalar);
  let r: ResultadoPreparo;
  try {
    r = await executarSemanais(async (p) => {
      process.stdout.write(`ref:sync-tudo: passo ${p.nome}\n`);
      return executar(p.entrada, args, sinal);
    });
  } catch {
    // Falha ao criar o filho (o 'error' do spawn): texto fixo nosso, sem a pilha do Node nem detalhe do ambiente.
    process.stderr.write('ref:sync-tudo: FALHOU ao iniciar um passo (erro ao criar o processo filho).\n');
    return CODIGO.ERRO;
  }
  if (r.ok) {
    process.stdout.write(`${JSON.stringify({ evento: 'ref-sync-tudo', ok: true, passos: r.feitos })}\n`);
    return CODIGO.OK;
  }
  process.stderr.write(`ref:sync-tudo: FALHOU no passo "${r.falhou}" (código ${r.codigo}); feitos: ${r.feitos.join(', ') || 'nenhum'}.\n`);
  return r.codigo;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await principal(process.argv.slice(2));
