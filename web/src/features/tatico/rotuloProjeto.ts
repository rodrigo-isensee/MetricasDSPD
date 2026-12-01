type ProjetoRotulavel = { projetoId: string; projeto: string; setores?: string[] | undefined }

/**
 * Rótulo de projeto para gráfico e tabela (T7 e T9, o mesmo): projetos de mesmo título ganham o(s)
 * setor(es) de onde vem o trabalho, entre parênteses ("Portal (Plataformas, Ciência de Dados)").
 * O código técnico só entra quando o título repetido também empata nos setores ou o projeto vem sem
 * setor. A repetição vale sobre o conjunto dos projetos das duas tabelas (decisão 19:08). Os de título único ficam como estão. O front não deduz setor: só lê `setores` do servidor.
 */
export function rotulosDeProjetos(projetos: ProjetoRotulavel[]) {
  // O mesmo projeto pode vir nas duas tabelas (T7 e T9): conta uma vez, por `projetoId`.
  const unicos = new Map<string, ProjetoRotulavel>()
  for (const p of projetos) if (!unicos.has(p.projetoId)) unicos.set(p.projetoId, p)
  const porTitulo = new Map<string, ProjetoRotulavel[]>()
  for (const p of unicos.values())
    porTitulo.set(p.projeto, [...(porTitulo.get(p.projeto) ?? []), p])
  const chaveSetores = (p: ProjetoRotulavel) => (p.setores ?? []).join(', ')
  return (linha: ProjetoRotulavel) => {
    // Rotula pelo registro único do projeto (o primeiro visto): o mesmo `projetoId` com `setores` diferentes
    // no T7 e no T9 dá o mesmo rótulo nos dois cartões.
    const p = unicos.get(linha.projetoId) ?? linha
    const grupo = porTitulo.get(p.projeto) ?? []
    if (grupo.length < 2) return p.projeto
    const setores = chaveSetores(p)
    const empata = grupo.some((o) => o.projetoId !== p.projetoId && chaveSetores(o) === setores)
    return setores === '' || empata ? `${p.projeto} (${p.projetoId})` : `${p.projeto} (${setores})`
  }
}
