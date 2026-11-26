import { comTravaDaFonte } from '../../plataforma/db/trava.js';
import { ErroColetaBm } from './coleta.js';
import { AMOSTRA_PADRAO, coletarToque, JANELA_PADRAO_MIN, type DepsToque, type ModoToque, type ResumoToque } from './toque-coleta.js';

// Pedido 105 (O22, B7b; ADR 0020 R6-8): comando manual `bm:carga-toque [--janela=<min>] | --amostra[=<N>]`. Sem argumento é a carga do passado (janela de 60 min,
// retomável por card: relê só os não lidos e os `leitura_incompleta`); `--amostra` é o portão de carga (N cards sorteados, metade arquivada ou descartada, padrão 50).
// Nunca agendado, sob a MESMA trava da fonte da coleta de cards (carga e coleta diária nunca rodam juntas). A saída é o resumo de contagens e códigos.

const USO = 'uso: bm:carga-toque [--janela=<minutos de 1 a 600>] [--orcamento=<requisições de 1 a 500>] | --amostra[=<N par de 2 a 200>]';

/** Argumentos do comando; qualquer coisa fora do formato é recusada com a linha de uso (sem eco do valor recebido). */
export function analisarArgumentosToque(argv: readonly string[]): ModoToque {
  if (argv.length === 0) return { tipo: 'carga', janelaMin: JANELA_PADRAO_MIN };
  // K-644: `--janela` e `--orcamento` (requisições por rodada, até 500: abaixo das 550/h do cliente), em qualquer ordem, cada um uma vez.
  const carga = argv.map((a) => [/^--janela=(\d{1,3})$/.exec(a), /^--orcamento=(\d{1,3})$/.exec(a)] as const);
  if (argv.length <= 2 && carga.every(([j, o]) => j !== null || o !== null)) {
    const js = carga.filter(([j]) => j !== null).map(([j]) => Number(j![1]));
    const os = carga.filter(([, o]) => o !== null).map(([, o]) => Number(o![1]));
    if (js.length <= 1 && os.length <= 1 && js.every((n) => n >= 1 && n <= 600) && os.every((n) => n >= 1 && n <= 500)) {
      return { tipo: 'carga', janelaMin: js[0] ?? JANELA_PADRAO_MIN, ...(os[0] === undefined ? {} : { orcamento: os[0] }) };
    }
    throw new ErroColetaBm('uso', USO);
  }
  if (argv.length > 1) throw new ErroColetaBm('uso', USO);
  const amostra = /^--amostra(?:=(\d{1,3}))?$/.exec(argv[0]!);
  if (amostra === null) throw new ErroColetaBm('uso', USO);
  const n = amostra[1] === undefined ? AMOSTRA_PADRAO : Number(amostra[1]);
  if (n < 2 || n > 200 || n % 2 !== 0) throw new ErroColetaBm('uso', USO);
  return { tipo: 'portao', amostra: n };
}

/** Executa a carga ou o portão sob a trava da fonte; sem a trava, recusa (outra coleta do BusinessMap está rodando). */
export async function executarCargaToque(d: DepsToque, modo: ModoToque): Promise<ResumoToque> {
  const r = await comTravaDaFonte(d.pool, 'businessmap', () => coletarToque(d, modo));
  if (!r.executou) throw new ErroColetaBm('trava', 'outra coleta do BusinessMap em andamento');
  return r.valor;
}
