type ProjetoRotulavel = { projetoId: string; projeto: string; setores?: string[] | undefined }

/**
 * Rótulo de projeto para gráfico e tabela (T7 e T9, o mesmo): projetos de mesmo título ganham o(s)
 * setor(es) de onde vem o trabalho, entre parênteses ("Portal (Plataformas, Ciência de Dados)").
 * O código técnico só entra quando o título repetido também empata nos setores ou o projeto vem sem
 * setor. Os de título único ficam como estão. O front não deduz setor: só lê `setores` do servidor.
 */
export function rotulosDeProjetos(projetos: ProjetoRotulavel[]) {
  const porTitulo = new Map<string, ProjetoRotulavel[]>()
  for (const p of projetos) porTitulo.set(p.projeto, [...(porTitulo.get(p.projeto) ?? []), p])
  const chaveSetores = (p: ProjetoRotulavel) => (p.setores ?? []).join(', ')
  return (p: ProjetoRotulavel) => {
    const grupo = porTitulo.get(p.projeto) ?? []
    if (grupo.length < 2) return p.projeto
    const setores = chaveSetores(p)
    const empata = grupo.some((o) => o !== p && chaveSetores(o) === setores)
    return setores === '' || empata ? `${p.projeto} (${p.projetoId})` : `${p.projeto} (${setores})`
  }
}
