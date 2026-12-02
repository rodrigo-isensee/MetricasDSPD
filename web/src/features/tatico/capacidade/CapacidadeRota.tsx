import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import CapacidadePage, { handle as handleDaAba, type EstadoCapacidade } from './CapacidadePage'
import { fonteHttpCapacidade, fonteMockCapacidade } from './api'
import { consultaDoMes, equipeDoFiltro, hojeCivil, mesesDoHistorico } from './meses'
import { useCapacidade, useOpcoesDoFluxo } from './useCapacidade'

/**
 * Rota `/tatico/capacidade` (119, F-D2): busca a resposta e as opções do fluxo e entrega à página os dados, os meses e as equipes.
 * Mês e equipe vêm da URL; mês fora da lista cai no mais novo e equipe fora da lista cai em "Todas".
 */
export const handle = handleDaAba

export default function CapacidadeRota() {
  const [params] = useSearchParams()
  const {
    opcoes,
    carregando: carregandoOpcoes,
    erro: erroOpcoes,
    tentarDeNovo: opcoesDeNovo,
    modoMock,
  } = useOpcoesDoFluxo()
  const fonte = modoMock ? fonteMockCapacidade : fonteHttpCapacidade
  const hoje = hojeCivil()
  const meses = useMemo(
    () => (opcoes ? mesesDoHistorico(opcoes.historico, hoje) : []),
    [opcoes, hoje],
  )
  const equipes = useMemo(
    () => (opcoes?.equipes ?? []).map((e) => ({ equipe: e.id, rotulo: e.nome })),
    [opcoes],
  )
  const mesPedido = params.get('mes')
  const mes = mesPedido && meses.includes(mesPedido) ? mesPedido : meses[0]
  const equipePedida = params.get('equipe')
  const equipe = equipeDoFiltro(equipePedida, equipes)
  const consulta = opcoes && mes ? consultaDoMes(mes, equipe, hoje) : undefined
  const { resposta, carregando, erro, atualizando, tentarDeNovo } = useCapacidade(fonte, consulta)

  const semMeses = opcoes !== undefined && meses.length === 0
  let estado: EstadoCapacidade = 'vazio'
  if (erroOpcoes || erro) estado = 'erro'
  else if (carregandoOpcoes || (carregando && !semMeses)) estado = 'carregando'
  // Mês de hoje sem apontamento (início do mês): estado vazio claro, nenhum número inventado.
  const mesSemDado =
    estado === 'vazio' &&
    mes !== undefined &&
    mes === hoje.slice(0, 7) &&
    resposta !== undefined &&
    resposta.businessmap.capacidade.total.trabalhadas === 0
  const refazer = () => {
    if (erroOpcoes) opcoesDeNovo()
    if (erro) tentarDeNovo()
  }

  return (
    <div
      aria-busy={atualizando}
      className={atualizando ? 'opacity-60 transition-opacity' : undefined}
    >
      <CapacidadePage
        estado={estado}
        dados={erro ? undefined : resposta}
        onTentarDeNovo={refazer}
        meses={meses}
        equipes={equipes}
        mes={mes}
        equipe={equipe}
        mesSemDado={mesSemDado}
      />
    </div>
  )
}
