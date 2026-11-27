import { EstadoVazio, FaixaAtencao, estadoFaixa, useItensPublicados } from '@/components/ui'
import { TEXTO_RESUMO } from '@/content/termos'
import { SecaoPainel } from '@/features/preferencias'
import { useMetrica } from '@/data'
import type { FiltrosSustentacao } from '@metricas-dspd/contratos'
import {
  IndiceDeSecoes,
  SECAO_MAIS_METRICAS,
  type SecaoDoIndice,
} from '@/features/operacional/IndiceDeSecoes'
import { textoPeriodoCurto } from '@/features/filtros/paineis'
import { itensSustentacao } from '@/features/operacional/atencao'
import { CartaoEISust } from '@/features/espera-invisivel/components/CartaoEI'
import { AvisoForaDoRecorte } from './components/AvisoForaDoRecorte'
import { CartaoS1 } from './components/CartaoS1'
import { CartaoS2 } from './components/CartaoS2'
import { CartaoS3 } from './components/CartaoS3'
import { CartaoS4 } from './components/CartaoS4'
import { CartaoS5 } from './components/CartaoS5'
import { CartaoS6 } from './components/CartaoS6'
import { CartaoS7 } from './components/CartaoS7'
import { CartaoPV1 } from '@/features/percepcao/CartaoPV1'
import { MaisMetricas } from '@/features/complementares/MaisMetricas'
import { cartaoDeSustentacao } from '@/features/complementares/registro'

/** "Pede atenção no período": S2 abaixo de 90% e S1 com mediana acima do alvo, por prioridade (SUS-01). */
function Atencao({ filtros }: { filtros: FiltrosSustentacao }) {
  const qS2 = useMetrica('S2', filtros)
  const qS1 = useMetrica('S1', filtros)
  const { estado, recarregar } = estadoFaixa([qS2, qS1])
  return (
    <FaixaAtencao
      titulo="Pede atenção no período · Sustentação (Acelerato)"
      vazio="Nada pede atenção na Sustentação no período selecionado."
      janela={`Período do filtro: ${textoPeriodoCurto(filtros.periodo)}`}
      itens={itensSustentacao(qS2.dados, qS1.dados)}
      estado={estado}
      onTentarDeNovo={recarregar}
      reserva={{ mobile: 108, desktop: 88 }}
    />
  )
}

/** Seções do índice da visão, na ordem da tela (a percepção de valor fica depois de "Mais métricas"). */
const SECOES: readonly SecaoDoIndice[] = [
  ['prazos', 'Prazos', ['s2', 's1']],
  ['volume', 'Volume e resolução', ['s3', 's4']],
  ['causas', 'Escalação, encerramento e reclassificação', ['s5', 's6', 's7']],
  ['espera', 'Espera invisível', ['ei-sust']],
  SECAO_MAIS_METRICAS,
  ['percepcao', 'Percepção de valor', ['pv1']],
]

/**
 * Conteúdo da visão Sustentação do Operacional (Acelerato): carregado sob demanda, em chunk próprio, só quando a
 * pessoa escolhe a visão ou chega por link (o seletor pré-carrega na intenção). O molde (cabeçalho, filtros com
 * prefixo `sust_`) é montado pela página.
 */
export default function VisaoSustentacao({ filtros }: { filtros: FiltrosSustentacao }) {
  // Mesmas consultas e mesma regra de publicação da faixa "Pede atenção" (cache compartilhado): só alimentam o resumo do índice.
  const qS2 = useMetrica('S2', filtros)
  const qS1 = useMetrica('S1', filtros)
  const { estado } = estadoFaixa([qS2, qS1])
  const { publicados } = useItensPublicados(itensSustentacao(qS2.dados, qS1.dados), estado)
  // K-714: o volume (S3) conta todos os chamados do período; sem nenhum, para a equipe escolhida, a tela explica o motivo.
  const qS3 = useMetrica('S3', filtros)
  if (filtros.equipe.length > 0 && filtros.prioridade.length === 0 && qS3.estado === 'vazio') {
    const varias = filtros.equipe.length > 1
    return (
      <div data-testid="equipe-sem-chamado">
        <EstadoVazio
          codigo="equipe-sem-chamado"
          titulo={
            varias
              ? 'Estas equipes não tiveram chamados abertos no período'
              : 'Esta equipe não teve chamados abertos no período'
          }
          texto={`Isso não é um erro. ${varias ? 'As equipes continuam' : 'A equipe continua'} na lista, mas nenhum chamado ${varias ? 'delas foi aberto' : 'dela foi aberto'} nos dias escolhidos, então não há números para mostrar. Escolha um período maior ou ${varias ? 'outras equipes' : 'outra equipe'}.`}
        />
      </div>
    )
  }
  return (
    <>
      <p
        className="rounded-md border border-borda bg-superficie p-3 text-sm"
        data-testid="recorte-sustentacao"
      >
        Chamados de todos os times de sustentação do DSPD no Acelerato, excluídos os removidos.
        Tempos e cumprimento do prazo usam somente chamados fechados. Chamados registrados depois de
        o atendimento já ter acontecido ficam de fora do cálculo, quando o Acelerato informa essa
        marca; quando não informa, nenhum chamado sai por esse motivo.
      </p>
      <p
        className="rounded-md border border-borda bg-superficie p-3 text-sm"
        data-testid="recorte-sustentacao-nao-cadastrados"
      >
        Quando um chamado traz uma prioridade, categoria ou etapa que ainda não foi cadastrada aqui,
        esse chamado não some da lista: aparece sem prazo (prioridade) ou sem tipo (categoria). Esse
        chamado só fica de fora do cálculo que depende dessa informação. Os chamados sem prazo são
        contados no cartão de prazos. Quando o cadastro é completado, os números são atualizados.
      </p>
      <AvisoForaDoRecorte />
      <Atencao filtros={filtros} />
      <IndiceDeSecoes secoes={SECOES} atencao={publicados} />
      <SecaoPainel
        cartoes={['s2', 's1']}
        id="prazos"
        titulo="Prazos"
        pergunta="Cumprimos o combinado, em cada prioridade?"
      >
        <CartaoS2 filtros={filtros} />
        <CartaoS1 filtros={filtros} />
      </SecaoPainel>
      <SecaoPainel
        cartoes={['s3', 's4']}
        id="volume"
        titulo="Volume e resolução"
        pergunta="Quanto chega e onde é resolvido?"
      >
        <CartaoS3 filtros={filtros} />
        <CartaoS4 filtros={filtros} />
      </SecaoPainel>
      <SecaoPainel
        cartoes={['s5', 's6', 's7']}
        id="causas"
        titulo="Escalação, encerramento e reclassificação"
      >
        <CartaoS5 filtros={filtros} />
        <CartaoS6 filtros={filtros} />
        <CartaoS7 filtros={filtros} />
      </SecaoPainel>
      <SecaoPainel
        cartoes={['ei-sust']}
        id="espera"
        titulo="Quanto do tempo do chamado fica parado em espera?"
      >
        <CartaoEISust filtros={filtros} />
      </SecaoPainel>
      <MaisMetricas fonte="Acelerato" renderizar={(id) => cartaoDeSustentacao(id, filtros)} />
      <SecaoPainel
        cartoes={['pv1']}
        id="percepcao"
        titulo="Percepção de valor · pesquisa trimestral"
        pergunta={`O serviço entrega valor para as áreas atendidas? ${TEXTO_RESUMO.leiaAoLado}`}
      >
        <CartaoPV1 />
      </SecaoPainel>
    </>
  )
}
