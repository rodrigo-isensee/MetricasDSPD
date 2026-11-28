/** Interruptor da regularidade do apontamento (R10-8): só o texto exato '1' liga a rota; qualquer outro valor (ou ausente) a deixa desligada. */
export const regularidadeLigada = (valor: string | undefined): boolean => valor === '1';
