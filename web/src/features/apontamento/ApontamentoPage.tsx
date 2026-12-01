import { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router'
import {
  CabecalhoPainel,
  EstadoVazio,
  ProvedorContextoPainel,
  ProvedorOrigemCartoes,
  ProvedorRecolhidos,
  RestaurarRecolhidos,
  Secao,
  type EstadoCartao,
} from '@/components/ui'
import { ChipsFiltros } from '@/features/filtros/ChipsFiltros'
import { IndiceDeSecoes, type SecaoDoIndice } from '@/features/operacional/IndiceDeSecoes'
import { SeletorVisao } from '@/features/operacional/SeletorVisao'
import {
  hrefDaVisao,
  VISAO_APONTAMENTO,
  type OpcaoDoSeletor,
  type Visao,
} from '@/features/navegacao/visao'
import { AvisoRegistroIncompleto, temIncompleto } from './components/AvisoRegistroIncompleto'
import { BarraFiltrosApontamento } from './components/BarraFiltrosApontamento'
import {
  AvisoNomeReal,
  AvisoRecortePequeno,
  FrescorEPeriodo,
  LegendaFinalidade,
} from './components/CabecalhoApontamento'
import { CartaoAchados } from './components/CartaoAchados'
import { CartaoDiario } from './components/CartaoDiario'
import { CartaoDistribuicao } from './components/CartaoDistribuicao'
import { CartaoKpis } from './components/CartaoKpis'
import { CartaoMatriz } from './components/CartaoMatriz'
import { CapacidadeDaSecao } from './components/CartoesCapacidade'
import { CartaoQualidadeGeral, CartaoQualidadePessoa } from './components/CartoesQualidade'
import { ProvedorDadosAba, type DadosAba } from './dados'
import { fonteHttpApontamento } from './api'
import { equipesLevaveis } from './equipesDoFluxo'
import { chaveDoRecorte, filtrosAtivos, useFiltrosApontamento } from './filtros'
import { AVISO_NOME_REAL, CARREGANDO, SECOES, textoDoVazio, VAZIO } from './textos'
import type { FonteApontamento } from './types'
import { useApontamento } from './useApontamento'

const INDICE: readonly SecaoDoIndice[] = [
  ['secao-kpis', 'Quanto foi apontado', []],
  ['secao-distribuicao', 'Onde o esforço foi gasto', []],
  ['secao-qualidade', 'Qualidade dos apontamentos', []],
  ['secao-capacidade', 'Capacidade', []],
  ['secao-achados', 'Achados', []],
  ['secao-diario', 'Dia a dia', []],
]

/** Origem dos dados: a rota real (`GET /api/apontamento`); nenhum cartão da aba é fictício. */
const origemReal = () => ({ ficticio: false, motivo: null })

/**
 * Aba Apontamento (pedido 059): contrato v1 pela rota `GET /api/apontamento`. Uma consulta, seis seções; o
 * vazio é tratado uma vez, aqui. Não tem botão de exportar (o4) e não grava pessoa em lugar nenhum além da URL.
 */
export default function ApontamentoPage({
  fonte = fonteHttpApontamento,
  equipesDoFluxo,
}: {
  fonte?: FonteApontamento
  /** Ids de equipe do fluxo, dados por quem monta a aba (ponte fora da pasta); sem a lista, nenhuma equipe é levada (Q-E8-1). */
  equipesDoFluxo?: readonly string[] | undefined
}) {
  const navigate = useNavigate()
  const uso = useFiltrosApontamento(equipesDoFluxo)
  const dados = useApontamento(fonte, uso.consulta)
  const resposta = dados.resposta
  const equipesDaResposta = resposta?.opcoes.equipes
  // Opções de equipe da resposta validam a equipe que chegou pela URL (CA-110-E8-19); sem `equipes` (resposta antiga), não valida.
  const { ignorarEquipesForaDe } = uso
  // Só na chegada: as opções seguem o período (`noRecorte`), e trocar o período não pode apagar uma equipe que a pessoa escolheu (CA-110-E8-20).
  const equipeDaChegadaValidada = useRef(false)
  useEffect(() => {
    if (!equipesDaResposta || equipeDaChegadaValidada.current) return
    equipeDaChegadaValidada.current = true
    ignorarEquipesForaDe(equipesDaResposta.map((e) => e.id))
  }, [equipesDaResposta, ignorarEquipesForaDe])
  const focoPendenteRef = useRef<OpcaoDoSeletor | null>(null)
  // Sair da aba é trocar de rota: o Operacional abre na visão escolhida e o shell leva o foco ao título dela.
  const irParaVisao = (v: OpcaoDoSeletor) => {
    focoPendenteRef.current = null
    // O rádio já marcado (Apontamento) não dispara `onChange`: toda escolha que chega aqui é uma das quatro visões.
    // Só a equipe segue, e só para o fluxo e só se o fluxo a conhece (CA-110-E8-21); a Sustentação não leva nada (CA-110-E8-22).
    const busca = new URLSearchParams()
    const levar = v === 'sustentacao' ? [] : equipesLevaveis(uso.consulta.equipe, equipesDoFluxo)
    if (levar.length) busca.set('equipe', levar.join(','))
    void navigate(hrefDaVisao(v as Visao, busca))
  }
  const ativos = useMemo(
    () => filtrosAtivos(uso.consulta, resposta?.opcoes),
    [uso.consulta, resposta],
  )
  const estado: EstadoCartao = dados.resposta ? 'ok' : dados.erro ? 'erro' : 'carregando'
  const valor = useMemo<DadosAba>(
    () => ({
      resposta: dados.resposta,
      estado,
      erro: dados.erro,
      atualizando: dados.atualizando,
      tentarDeNovo: dados.tentarDeNovo,
      chaveRecorte: chaveDoRecorte(uso.consulta),
      ordem: uso.ordem,
      nivelMatriz: uso.consulta.nivelMatriz,
      modo: uso.consulta.modo ?? 'projeto',
      definirNivel: uso.definirNivel,
      definirLista: (chave, ids) => uso.definirLista(chave, ids),
      diarioDe: uso.consulta.diarioDe,
      diarioAte: uso.consulta.diarioAte,
      definirDiario: uso.definirDiario,
      equipes: ativos.filter((a) => a.chave === 'equipe').map((a) => a.valor),
      porEquipe: (uso.consulta.equipe?.length ?? 0) > 0,
      removerEquipe: () => uso.remover('equipe'),
      setores: ativos.filter((a) => a.chave === 'setor').map((a) => a.valor),
      removerSetor: () => uso.remover('setor'),
    }),
    [dados.resposta, dados.erro, dados.atualizando, dados.tentarDeNovo, estado, uso, ativos],
  )
  const vazio = dados.resposta !== undefined && dados.resposta.kpis.apontamentos === 0
  return (
    <ProvedorContextoPainel
      filtrosAtivos={ativos}
      removerFiltro={uso.remover}
      limparFiltros={uso.limpar}
    >
      <ProvedorOrigemCartoes origem={origemReal}>
        <ProvedorDadosAba valor={valor}>
          <ProvedorRecolhidos painel="apontamento">
            <section
              aria-label={
                dados.resposta?.nomesReais ? `Apontamento. ${AVISO_NOME_REAL}` : 'Apontamento'
              }
              className="marca-tema flex flex-col gap-6"
              data-testid="aba-apontamento"
            >
              {dados.resposta?.nomesReais && <AvisoNomeReal />}
              <CabecalhoPainel
                rotuloFaixa="Unifique · Depto de Desenvolvimento · Apontamento · Fluxo de projeto (BusinessMap)"
                titulo="Apontamento"
                pergunta="Onde o tempo apontado foi gasto e a capacidade acompanha o período?"
                publico="Para quem acompanha o painel · fonte única: BusinessMap."
                fonte="BusinessMap"
                slug="apontamento"
                frescor={<FrescorEPeriodo resposta={dados.resposta} />}
              >
                <SeletorVisao
                  visao={VISAO_APONTAMENTO}
                  onEscolher={irParaVisao}
                  focoPendenteRef={focoPendenteRef}
                />
                <LegendaFinalidade />
                {resposta && <AvisoRecortePequeno pessoas={resposta.kpis.pessoasAtivas} />}
                {temIncompleto(resposta?.registroIncompleto) && (
                  <AvisoRegistroIncompleto registro={resposta.registroIncompleto} />
                )}
                {resposta ? (
                  <BarraFiltrosApontamento
                    opcoes={resposta.opcoes}
                    criterios={resposta.criterios}
                    periodo={resposta.periodo}
                    uso={uso}
                    ativos={ativos}
                  />
                ) : (
                  ativos.length > 0 && <ChipsFiltros chips={ativos} onRemover={uso.remover} />
                )}
              </CabecalhoPainel>
              <div
                role="status"
                aria-live="polite"
                className="sr-only"
                data-testid="anuncio-carregando"
              >
                {estado === 'carregando' ? CARREGANDO : vazio ? VAZIO.anuncio : ''}
              </div>
              {!vazio && <IndiceDeSecoes secoes={INDICE} fixo />}
              <RestaurarRecolhidos />
              {vazio ? (
                <Secao id="secao-periodo" titulo={VAZIO.secao}>
                  <EstadoVazio
                    codigo="AP"
                    titulo={VAZIO.titulo}
                    texto={textoDoVazio(uso.consulta.modo ?? 'projeto', {
                      projeto: ativos.some((a) => a.chave === 'projeto'),
                      setor: ativos.some((a) => a.chave === 'setor'),
                      equipe: ativos.some((a) => a.chave === 'equipe'),
                    })}
                  />
                </Secao>
              ) : (
                <>
                  <Secao id="secao-kpis" titulo={SECOES.kpis}>
                    <CartaoKpis />
                  </Secao>
                  <Secao id="secao-distribuicao" titulo={SECOES.distribuicao}>
                    <CartaoDistribuicao bloco="projeto" />
                    <CartaoDistribuicao bloco="tipo" />
                    <CartaoDistribuicao bloco="subgrupo" />
                  </Secao>
                  <Secao id="secao-qualidade" titulo={SECOES.qualidade}>
                    <CartaoQualidadeGeral />
                    <CartaoMatriz />
                    <CartaoQualidadePessoa />
                  </Secao>
                  <Secao id="secao-capacidade" titulo={SECOES.capacidade}>
                    <CapacidadeDaSecao />
                  </Secao>
                  <Secao id="secao-achados" titulo={SECOES.achados}>
                    <CartaoAchados />
                  </Secao>
                </>
              )}
              <Secao id="secao-diario" titulo={SECOES.diario}>
                <CartaoDiario />
              </Secao>
            </section>
          </ProvedorRecolhidos>
        </ProvedorDadosAba>
      </ProvedorOrigemCartoes>
    </ProvedorContextoPainel>
  )
}

export const handle = { titulo: 'Operacional · Apontamento' }
