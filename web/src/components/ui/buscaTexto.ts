import { Children, isValidElement, type ReactNode } from 'react'
import { exibirCelula, type CelulaOrdenavel } from './ordenacao'

/** Texto que a célula mostra na tela: percorre o conteúdo (texto, número, elementos) sem avaliar componentes. */
export function textoDoNo(no: ReactNode): string {
  if (no === null || no === undefined || typeof no === 'boolean') return ''
  if (typeof no === 'string' || typeof no === 'number' || typeof no === 'bigint') return String(no)
  if (isValidElement<{ children?: ReactNode }>(no)) return textoDoNo(no.props.children)
  if (typeof no === 'object' && Symbol.iterator in no) {
    return Children.toArray(no as Iterable<ReactNode>)
      .map(textoDoNo)
      .join(' ')
  }
  return ''
}

/** Minúsculas, sem acento e com espaços simples: base do casamento da busca (CA-1). */
export const normalizarBusca = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()

/** Palavras do termo digitado, já normalizadas; vazio quando não há o que buscar. */
export const palavrasDaBusca = (termo: string): string[] => {
  const n = normalizarBusca(termo)
  return n === '' ? [] : n.split(' ')
}

/** Texto exibido de uma linha inteira (todas as colunas), normalizado. */
export function textoDaLinha(
  linha: Record<string, ReactNode | CelulaOrdenavel>,
  chaves: readonly string[],
): string {
  return normalizarBusca(
    chaves.map((k) => textoDoNo(exibirCelula(linha[k] as ReactNode))).join(' '),
  )
}

type Renderizar = (no: ReactNode) => string

/** Texto de um HTML já renderizado: tags viram espaço e as entidades voltam a ser caracteres (template é inerte). */
function textoDoHtml(html: string): string {
  const t = document.createElement('template')
  t.innerHTML = html.replace(/<[^>]*>/g, ' ')
  return t.content.textContent
}

/**
 * Texto que a célula mostra na tela, inclusive a montada como componente (<Resultado/>, <StatusDaLinha/>):
 * renderiza o nó e lê o texto. Componente que não renderiza fora da tela (exige provedor) cai no percurso estático.
 */
export function textoRenderizadoDoNo(no: ReactNode, renderizar: Renderizar): string {
  try {
    return textoDoHtml(renderizar(no))
  } catch {
    return textoDoNo(no)
  }
}

/** Como `textoDaLinha`, lendo o texto renderizado de cada célula (a decisão P1: buscar o que aparece na tela). */
export function textoRenderizadoDaLinha(
  linha: Record<string, ReactNode | CelulaOrdenavel>,
  chaves: readonly string[],
  renderizar: Renderizar,
): string {
  return normalizarBusca(
    chaves
      .map((k) => textoRenderizadoDoNo(exibirCelula(linha[k] as ReactNode), renderizar))
      .join(' '),
  )
}
