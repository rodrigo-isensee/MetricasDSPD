import { TabelaDados, celula } from '@/components/ui'
import { useCriterios } from '@/data'
import { fmtData } from '@/lib/formatar'

/** Mudanças de critério da Ajuda: a mesma tabela (busca, ordenação, zebra) da aba Dados e coletas. */
export function MudancasCriterioAjuda() {
  const q = useCriterios()
  return (
    <>
      {q.isPending && (
        <p role="status" className="text-sm text-texto-2">
          Carregando as mudanças de critério…
        </p>
      )}
      {q.isError && (
        <p role="alert" className="text-sm text-alerta">
          Não foi possível carregar as mudanças de critério.
        </p>
      )}
      {q.data && (
        <TabelaDados
          unidade="mudanças"
          busca
          codigo="CRITERIOS-AJUDA"
          legenda="Mudanças de critério de cálculo: data, o que mudou e onde afeta"
          vazio="Nenhuma mudança de critério registrada."
          colunas={[
            { chave: 'data', titulo: 'Data', ordenar: 'data' },
            { chave: 'descricao', titulo: 'O que mudou', ordenar: 'texto' },
            { chave: 'afeta', titulo: 'Onde afeta', ordenar: 'texto' },
          ]}
          linhas={q.data.map((c) => ({
            data: celula(fmtData(c.data), c.data),
            descricao: c.descricao,
            afeta: c.afeta.map((m) => m.replace('_', '-')).join(', '),
          }))}
        />
      )}
    </>
  )
}
