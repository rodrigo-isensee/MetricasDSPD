import { ID_SEM_PROJETO } from '@metricas-dspd/contratos'

export interface SemProjetoApartado<T> {
  /** Só projetos de verdade, na ordem recebida: é o que as dez vagas e todas as contagens enxergam. */
  projetos: T[]
  /** A linha sem projeto (`ID_SEM_PROJETO`), fora das vagas e das contagens; `undefined` quando não existe. */
  semProjeto: T | undefined
}

/**
 * Tira a linha sem projeto da lista (097, K-341, decisão 3a do dono): ela não é projeto, então não disputa as dez
 * vagas nem entra em "de N", "Ver todos os N" e "Demais N". A tela a coloca fixa no fim, com as horas dela.
 */
export function separarSemProjeto<T extends { id: string }>(
  linhas: readonly T[],
): SemProjetoApartado<T> {
  return {
    projetos: linhas.filter((l) => l.id !== ID_SEM_PROJETO),
    semProjeto: linhas.find((l) => l.id === ID_SEM_PROJETO),
  }
}
