import { useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  buscaAposTroca,
  removidosNaTroca,
  type AtivoApontamento,
  type UsoFiltrosApontamento,
} from './filtros'
import { MODOS } from './textos'
import type { ModoApontamento } from './types'

interface Troca {
  texto: string
  anterior: string
  depois: string
}

/**
 * Troca de modo com aviso do que saiu e Desfazer de um nível só (CA-4, CA-5). O aviso vale enquanto a busca da URL for a
 * da troca: qualquer outra ação da pessoa muda a busca e o aviso some sozinho.
 */
export function useTrocaModo(uso: UsoFiltrosApontamento, ativos: readonly AtivoApontamento[]) {
  const [params, setParams] = useSearchParams()
  const [troca, setTroca] = useState<Troca | null>(null)
  const busca = params.toString()
  const trocar = (m: ModoApontamento) => {
    const removidos = removidosNaTroca(ativos, m)
    const rotulo = MODOS.opcoes.find((o) => o.valor === m)?.rotulo
    setTroca({
      texto: `Modo ${rotulo}.${removidos.length ? ` Filtros removidos: ${removidos.join(', ')}.` : ''}`,
      anterior: busca,
      depois: buscaAposTroca(busca, m).toString(),
    })
    uso.definirModo(m)
  }
  return {
    troca: troca && troca.depois === busca ? troca : null,
    trocar,
    desfazer: () => {
      if (troca) uso.restaurar(troca.anterior)
      setTroca(null)
    },
    /** "Entendi" na faixa do link antigo: fixa o modo escolhido na URL, sem aviso de troca. */
    fixar: (m: ModoApontamento) =>
      setParams(buscaAposTroca(busca, m), { replace: true, preventScrollReset: true }),
  }
}
