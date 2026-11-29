// Limite da escrita da marcação (ADR 0040, S5; M7.1): em memória, global e sem dependência. Global e não por IP porque `req.ip` é o do nginx (`trustProxy`
// desligado). Sem código de edição (decisão do dono de 10:26) não há limite de falhas de código; fica só o teto de gravações por hora. Quem lê passa o relógio
// (nenhum serviço lê a hora do sistema).

export const JANELA_GRAVACOES_MS = 60 * 60_000;
export const MAX_GRAVACOES = 60;

export type Limites = {
  /** `true` com 60 gravações bem-sucedidas na última hora. */
  gravacoesEsgotadas(agora: number): boolean;
  registrarGravacao(agora: number): void;
};

export function criarLimites(): Limites {
  let gravacoes: number[] = [];
  const recente = (lista: number[], agora: number, janela: number): number[] => lista.filter((t) => agora - t < janela);
  return {
    gravacoesEsgotadas(agora) {
      gravacoes = recente(gravacoes, agora, JANELA_GRAVACOES_MS);
      return gravacoes.length >= MAX_GRAVACOES;
    },
    registrarGravacao(agora) {
      gravacoes = [...recente(gravacoes, agora, JANELA_GRAVACOES_MS), agora];
    },
  };
}
