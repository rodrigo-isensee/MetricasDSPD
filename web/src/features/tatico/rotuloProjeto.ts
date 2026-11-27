/**
 * Rótulo de projeto para gráfico e tabela: projetos de mesmo título (a base tem pares assim) ganham o
 * identificador entre parênteses; os de título único ficam como estão. Só apresentação.
 */
export function rotulosDeProjetos(projetos: { projetoId: string; projeto: string }[]) {
  const vistos = new Set<string>()
  const repetidos = new Set<string>()
  for (const p of projetos) {
    if (vistos.has(p.projeto)) repetidos.add(p.projeto)
    vistos.add(p.projeto)
  }
  return (p: { projetoId: string; projeto: string }) =>
    repetidos.has(p.projeto) ? `${p.projeto} (${p.projetoId})` : p.projeto
}
