import { useQueryClient } from '@tanstack/react-query'
import { useLocation, useSearchParams } from 'react-router'
import { useFonte } from '@/data'
import { useMemoriaAtual } from '@/features/filtros/memoria'
import { usePreferencias } from '@/features/preferencias'
import { DialogoExportar, type BaseExportacao } from './DialogoExportar'
import { gerarArquivo } from './gerar'
import { NIVEIS, itensDoNivel, type NivelExportacao } from './selecao'

/**
 * "Exportar" do painel (com as abas "Este painel" e "Vários painéis"), da Visão geral e do Resumo (só vários painéis): liga o diálogo
 * às preferências do pedido 007 (só as métricas visíveis), à fonte de dados e ao cache dos cartões.
 */
export function BotaoExportar({
  base,
  preSelecionar,
}: {
  base: BaseExportacao
  /** Só na personalizada: chaves (`nivel:cartao`) já marcadas ao abrir (no Resumo, os cartões dos números-chave). */
  preSelecionar?: readonly string[]
}) {
  const fonte = useFonte()
  const clienteQuery = useQueryClient()
  const prefs = usePreferencias()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const memoria = useMemoriaAtual()
  const niveis: NivelExportacao[] =
    base === 'personalizada' ? NIVEIS.map((n) => n.id) : base === 'visao-geral' ? [] : [base]
  const itensDe = (ns: readonly NivelExportacao[]) =>
    ns.flatMap((n) => itensDoNivel(n, prefs.ocultosNaVisita(n)))
  const itens = itensDe(niveis)
  // Num painel, a aba "Vários painéis" lista todos os níveis.
  const itensTodos =
    base === 'personalizada' || base === 'visao-geral'
      ? undefined
      : itensDe(NIVEIS.map((n) => n.id))
  return (
    <DialogoExportar
      base={base}
      itens={itens}
      mock={fonte.tipo === 'mock'}
      carregando={!prefs.pronto}
      {...(itensTodos ? { itensTodos } : {})}
      {...(preSelecionar ? { preSelecionar } : {})}
      agora={() => new Date()}
      gerar={(selecionados, baseEfetiva) =>
        gerarArquivo({
          base: baseEfetiva,
          itens: selecionados,
          fonte,
          clienteQuery,
          pathname,
          params,
          memoria,
          agora: new Date(),
        })
      }
    />
  )
}
