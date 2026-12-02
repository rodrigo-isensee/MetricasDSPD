import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { useSearchParams } from 'react-router'
import { Botao, CabecalhoPainel, EsqueletoCartao, EstadoVazio, Icone } from '@/components/ui'
import { SeletorLocal } from '@/components/ui/SeletorLocal'
import { fmtMes } from '@/lib/formatar'
import { SeletorVisaoTatico } from '../SeletorVisaoTatico'
import { FiltrosCapacidade, type EquipeCapacidade } from './FiltrosCapacidade'
import { NotaLinhaDeBase } from './NotaLinhaDeBase'
import './capacidade.css'
import './impressao.css'
import { BlocoCapacidade } from './BlocoCapacidade'
import { BotoesExportar } from './BotoesExportar'
import { CartoesTopo } from './CartoesTopo'
import { Cruzamentos } from './Cruzamentos'
import { Distribuicao } from './Distribuicao'
import { EvolucaoHistorica } from './EvolucaoHistorica'
import { Governanca } from './Governanca'
import { Placar } from './Placar'
import { PorFaixa } from './PorFaixa'
import { TabelaPessoas } from './TabelaPessoas'
import { Transversais } from './Transversais'
import { equipeDoFiltro } from './meses'
import {
  ABAS,
  CARREGANDO,
  COMO_LER,
  ERRO,
  FAIXA_ROTULO,
  FILTROS,
  FINALIDADE,
  PERGUNTA,
  RODAPE,
  SECAO_TOPO,
  SUBTITULO,
  TITULO,
  VAZIO,
  VAZIO_ABA,
  VAZIO_MES_CORRENTE,
} from './textos'

/** Estados da aba. Sem dados a aba mostra o vazio ("sem dado ainda"), sem botão de exportar. */
export type EstadoCapacidade = 'carregando' | 'erro' | 'vazio'

/** "Como ler esta aba": desceu para o rodapé, em letra pequena (decisão do dono); o texto da regra é o mesmo. */
function ComoLer() {
  return (
    <section id="como-ler" aria-labelledby="como-ler-titulo" className="flex flex-col gap-1">
      <h2 id="como-ler-titulo">{COMO_LER.titulo}</h2>
      <ul className="list-disc pl-5" data-testid="como-ler">
        {COMO_LER.itens.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </section>
  )
}

/** Linha de escopo do protótipo: mês · equipe · meses da linha de base. Tudo vem do contrato e dos filtros; nada é calculado. */
function escopoDaAba(
  dados: RespostaCapacidadeV2,
  mes: string,
  equipe: string,
  rotuloEquipe: string,
) {
  const inv = dados.businessmap.investimento
  const base =
    inv.mesesBase === 0
      ? SECAO_TOPO.semBase
      : SECAO_TOPO.baseMedia(inv.mesesDaBase.map((m) => fmtMes(m.mes)).join(', '))
  return SECAO_TOPO.escopo(fmtMes(mes), equipe === 'todas' ? FILTROS.todas : rotuloEquipe, base)
}

/** As três abas internas (HTML do dono): `?visao=` abre direto uma delas; valor desconhecido cai na Visão executiva. */
type AbaCapacidade = (typeof ABAS.itens)[number]['valor']
const VALORES_ABA: readonly string[] = ABAS.itens.map((a) => a.valor)
const ehAba = (v: string | null): v is AbaCapacidade => v !== null && VALORES_ABA.includes(v)

function Corpo({
  estado,
  aba,
  dados,
  escopo,
  onTentarDeNovo,
  mesSemDado = false,
}: {
  mesSemDado?: boolean
  estado: EstadoCapacidade
  aba: AbaCapacidade
  dados?: RespostaCapacidadeV2 | undefined
  escopo: string
  onTentarDeNovo: () => void
}) {
  if (estado === 'carregando') return <EsqueletoCartao codigo="CAP" titulo="Capacidade" />
  if (estado === 'erro')
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-2 rounded-md border border-alerta bg-alerta-fundo p-4 text-sm"
        data-testid="erro-capacidade"
      >
        <p className="flex items-center gap-2 font-semibold text-texto">
          <Icone nome="alerta" className="text-alerta" /> {ERRO.titulo}
        </p>
        <p className="text-texto-2">{ERRO.texto}</p>
        <Botao onClick={onTentarDeNovo}>{ERRO.acao}</Botao>
      </div>
    )
  // Só o que depende das horas apontadas some no mês sem apontamento; os indicadores do Acelerato seguem no Placar e nos Cruzamentos.
  if (mesSemDado && aba === 'executiva')
    return (
      <EstadoVazio
        codigo="CAP-mes-corrente"
        titulo={VAZIO_MES_CORRENTE.titulo}
        texto={VAZIO_MES_CORRENTE.texto}
      />
    )
  if (aba === 'executiva' && dados)
    return (
      <div className="cap-corpo" data-testid="corpo-executiva">
        <section
          aria-labelledby="capacidade-investimento-titulo"
          className="flex flex-col gap-3.5"
          data-testid="secao-capacidade-investimento"
        >
          <div>
            <h2 id="capacidade-investimento-titulo" className="cap-titulo-secao">
              {SECAO_TOPO.titulo}
            </h2>
            <p className="cap-escopo" data-testid="escopo-capacidade">
              {escopo}
            </p>
          </div>
          <CartoesTopo dados={dados} />
          <div
            className="cap-par grid grid-cols-1 items-stretch min-[851px]:grid-cols-2"
            data-testid="par-distribuicao-capacidade"
          >
            <div className="cap-cartao">
              <Distribuicao investimento={dados.businessmap.investimento} />
            </div>
            <div className="cap-cartao">
              <BlocoCapacidade dados={dados} />
            </div>
          </div>
        </section>
        <div className="cap-secao-cartao" data-testid="secao-governanca">
          <Governanca governanca={dados.businessmap.investimento.governanca} />
        </div>
        <div className="cap-secao-cartao" data-testid="secao-por-faixa">
          <PorFaixa
            bloco={dados.businessmap.porFaixa}
            valorHoraReais={dados.businessmap.custo?.valorHoraReais}
          />
        </div>
        <div data-testid="secao-evolucao">
          <EvolucaoHistorica dados={dados} />
        </div>
        <div data-testid="secao-transversais">
          <Transversais
            totais={dados.businessmap.capacidade.total}
            base={dados.businessmap.capacidade.base}
            tetoSegundos={dados.businessmap.capacidade.tetoApontadasPorDiaSegundos}
            custo={dados.businessmap.placar.linhas
              .flatMap((l) => l.indicadores)
              .find((i) => i.id === 'custo-por-entrega')}
          />
        </div>
        <div className="cap-secao-cartao" data-testid="secao-pessoas">
          <TabelaPessoas
            pessoas={dados.businessmap.capacidade.pessoas}
            nomesReais={dados.businessmap.capacidade.nomesReais}
          />
        </div>
      </div>
    )
  if (aba === 'executiva')
    return <EstadoVazio codigo="CAP" titulo={VAZIO.titulo} texto={VAZIO.texto} />
  const aviso = mesSemDado ? (
    <p
      className="rounded-md border border-borda bg-superficie-2 p-3 text-sm text-texto-2"
      data-testid="aviso-mes-sem-horas"
    >
      <strong className="text-texto">{VAZIO_MES_CORRENTE.titulo}.</strong>{' '}
      {VAZIO_MES_CORRENTE.avisoAba}
    </p>
  ) : null
  if (aba === 'placar' && dados)
    return (
      <div className="flex flex-col gap-3">
        {aviso}
        <div className="cap-secao-cartao">
          <Placar dados={dados} />
        </div>
      </div>
    )
  if (aba === 'cruzamentos' && dados)
    return (
      <div className="flex flex-col gap-3">
        {aviso}
        <Cruzamentos dados={dados} />
      </div>
    )
  return (
    <EstadoVazio
      codigo={`CAP-${aba}`}
      titulo={VAZIO_ABA[aba].titulo}
      texto={VAZIO_ABA[aba].texto}
    />
  )
}

/**
 * Aba Capacidade do Tático (119, F1 corrigido pelo HTML): rota `/tatico/capacidade`. Fica fora de `cadencia`, do hash e da exportação do
 * painel (não importa nada de `features/exportar` e o painel não a importa); tem os dois botões de CSV (F5b), só com dados.
 */
export default function CapacidadePage({
  estado = 'vazio',
  dados,
  onTentarDeNovo = () => undefined,
  meses = [],
  equipes = [],
  mes: mesDaRota,
  equipe: equipeDaRota,
  mesSemDado = false,
}: {
  /** Mês de hoje ainda sem apontamento (início do mês): a rota decide; o corpo mostra o vazio do mês. */
  mesSemDado?: boolean
  estado?: EstadoCapacidade
  /** Resposta do contrato v2 (a busca é do lote da rota do L9); com ela, a Visão executiva mostra os blocos e o padrão do filtro de mês é o `mes` dela. */
  dados?: RespostaCapacidadeV2 | undefined
  onTentarDeNovo?: () => void
  /** Meses `AAAA-MM` do filtro (do mais novo ao mais antigo) e equipes além de "Todas"; a rota do L9 os entrega. */
  meses?: readonly string[]
  equipes?: readonly EquipeCapacidade[]
  /** Mês já resolvido pela rota (o da URL, se está na lista); sem ele, a página lê `?mes=` da URL. */
  mes?: string | undefined
  /** Equipe já resolvida pela rota (a da URL, se está na lista, ou `todas`); sem ela, a página resolve pela URL. */
  equipe?: string | undefined
}) {
  const [params, setParams] = useSearchParams()
  const pedida = params.get('visao')
  const aba: AbaCapacidade = ehAba(pedida) ? pedida : 'executiva'
  const alterar = (mudar: (q: URLSearchParams) => void) =>
    setParams(
      (atual) => {
        const proximo = new URLSearchParams(atual)
        mudar(proximo)
        return proximo
      },
      { replace: true },
    )
  const mudarAba = (v: string) =>
    alterar((q) => (v === 'executiva' ? q.delete('visao') : q.set('visao', v)))
  const mes = mesDaRota ?? params.get('mes') ?? dados?.mes ?? meses[0] ?? ''
  const opcoesMes = mes && !meses.includes(mes) ? [mes, ...meses] : meses
  const restaurar = () =>
    alterar((q) => {
      q.delete('mes')
      q.delete('equipe')
    })
  const equipePedida = params.get('equipe')
  const equipe = equipeDaRota ?? equipeDoFiltro(equipePedida, equipes)
  const rotuloEquipe = equipes.find((q) => q.equipe === equipe)?.rotulo ?? equipe
  const escopo = dados ? escopoDaAba(dados, mes, equipe, rotuloEquipe) : ''
  return (
    <section aria-label={TITULO} className="cap-tema" data-testid="aba-capacidade">
      <div className="cap-faixa" data-testid="faixa-capacidade">
        <p className="cap-faixa-rotulo" data-testid="rotulo-faixa-capacidade">
          {FAIXA_ROTULO}
        </p>
        <CabecalhoPainel
          titulo="Tático"
          pergunta={PERGUNTA}
          slug="tatico-capacidade"
          classeTitulo="cap-faixa-h1"
          classePergunta="cap-faixa-titulo"
        >
          <p className="cap-faixa-sub" data-testid="subtitulo-capacidade">
            {SUBTITULO}
          </p>
        </CabecalhoPainel>
      </div>
      <div className="cap-miolo">
        <SeletorVisaoTatico visao="capacidade" />
        <div role="status" aria-live="polite" className="sr-only" data-testid="anuncio-capacidade">
          {estado === 'carregando' ? CARREGANDO : ''}
        </div>
        <h2 className="sr-only" data-testid="visao-capacidade">
          {TITULO}
        </h2>
        <FiltrosCapacidade
          meses={opcoesMes}
          equipes={equipes}
          mes={mes}
          equipe={equipe}
          onMes={(v) => alterar((q) => q.set('mes', v))}
          onEquipe={(v) => alterar((q) => q.set('equipe', v))}
          onRestaurar={restaurar}
          onImprimir={() => window.print()}
          exportar={dados ? <BotoesExportar dados={dados} mes={mes} equipe={equipe} /> : null}
          nota={
            dados ? (
              <NotaLinhaDeBase base={dados.businessmap.investimento} className="cap-filtros-nota" />
            ) : null
          }
        />
        <SeletorLocal
          codigo="capacidade"
          rotulo={ABAS.rotulo}
          valor={aba}
          onChange={mudarAba}
          itens={ABAS.itens}
        >
          <Corpo
            estado={estado}
            mesSemDado={mesSemDado}
            aba={aba}
            dados={dados}
            escopo={escopo}
            onTentarDeNovo={onTentarDeNovo}
          />
        </SeletorLocal>
        <footer className="cap-rodape" data-testid="rodape-pagina-capacidade">
          <ComoLer />
          <p data-testid="finalidade-capacidade">{FINALIDADE}</p>
          <p data-testid="rodape-capacidade">{RODAPE}</p>
        </footer>
      </div>
    </section>
  )
}

export const handle = { titulo: 'Tático · Capacidade' }
