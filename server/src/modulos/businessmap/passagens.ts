import { contarPassagens } from '@metricas-dspd/metricas/coletor';

// K-549 F1b (O26, ADR 0020 revisão 9, plano 112 seção 5): decide, por card, o inteiro de passagens de mão ou nulo.
// Função pura: recebe as versões de `dim_card_versao` já lidas e devolve só um inteiro ou nulo. Nada de banco, log nem id sai daqui.
// O nulo é decidido ANTES de `contarPassagens`, porque `contarPassagens([])` devolve 0 e "sem dado" nunca pode virar "0 passagens".

/** Instante com fuso (Date, ou texto ISO com fuso). Nunca uma data sem hora: a comparação é entre instantes (R9-3). */
export type Instante = Date | string;

/** Uma versão de `dim_card_versao`: o instante em que passou a valer e o conjunto de responsáveis (ids opacos). */
export interface VersaoResponsaveis {
  vigenteDe: Instante;
  responsaveis: readonly string[];
}

export interface EntradaPassagens {
  versoes: readonly VersaoResponsaveis[];
  comprometidoEm: Instante | null;
  concluidoEm: Instante | null;
  /** Início real do histórico de responsáveis (P3), instante com fuso. */
  inicioHistorico: Instante;
}

const instante = (v: Instante | null): number | null => {
  if (v === null) return null;
  const t = v instanceof Date ? v.getTime() : Date.parse(v);
  return Number.isNaN(t) ? null : t;
};

/**
 * Passagens do card, ou null quando não há dado:
 * - card não entregue (sem `concluidoEm`);
 * - card sem `comprometidoEm`;
 * - `comprometidoEm` anterior ao início do histórico (instantes, não datas);
 * - nenhuma versão até `concluidoEm`;
 * - card sem responsável em nenhuma versão da sequência (decisão do dono de 10:23, K-549 F1b A2: sem dado, nunca 0);
 * - instante ilegível (nunca vira 0).
 * A sequência é a versão vigente em `comprometidoEm` (a última com `vigenteDe <= comprometidoEm`) ou, se não houver, a
 * primeira depois dele, mais as versões com `vigenteDe` em `(comprometidoEm, concluidoEm]`. Troca depois de `concluidoEm` não conta.
 */
export function passagensDoCard(e: EntradaPassagens): number | null {
  const inicio = instante(e.comprometidoEm);
  const fim = instante(e.concluidoEm);
  const historico = instante(e.inicioHistorico);
  if (inicio === null || fim === null || historico === null) return null;
  if (inicio < historico) return null;
  const ordenadas: { t: number; conjunto: ReadonlySet<string> }[] = [];
  for (const v of e.versoes) {
    const t = instante(v.vigenteDe);
    if (t === null) return null;
    if (t <= fim) ordenadas.push({ t, conjunto: new Set(v.responsaveis) });
  }
  if (ordenadas.length === 0) return null;
  ordenadas.sort((a, b) => a.t - b.t);
  let primeira = 0;
  ordenadas.forEach((v, i) => {
    if (v.t <= inicio) primeira = i;
  });
  const sequencia = ordenadas.slice(primeira).map((v) => v.conjunto);
  if (sequencia.every((c) => c.size === 0)) return null;
  return contarPassagens(sequencia);
}
