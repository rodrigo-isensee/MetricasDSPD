import { Barras } from '@/components/charts'
import { celula, CelulaInsuficiente, TabelaDados } from '@/components/ui'
import { fmtData, fmtInteiro, fmtMes, fmtNumero } from '@/lib/formatar'
import { useDadosAba, useRotulos } from '../dados'
import { fmtHoras, pctOuNulo } from '../formatar'
import { ordenarPorTotal } from '../ordem'
import {
  CARTOES,
  FAMILIA_CRITERIO_SETOR,
  NOTA_CAPACIDADE_POR_EQUIPE,
  NOTA_MESES_SO_TIME,
  NOTA_OUTRA_AREA_FORA_CAPACIDADE,
} from '../textos'
import { PESSOA_OUTRA_AREA, type PctComPiso, type RespostaApontamento } from '../types'
import { CartaoApontamento } from './CartaoApontamento'
import { AvisoOrdemEscolhida } from './AvisoOrdemEscolhida'
import { NotaNaoIdentificada } from './NotaNaoIdentificada'
import { NotaNomesOcultos } from './NotaNomesOcultos'
import { SeloLeituraRelativa } from './SeloLeituraRelativa'

/** "19%" (a coluna já se chama Utilização) ou, abaixo do piso, só a marca de amostra insuficiente (o3). Nunca cor, faixa nem média. */
function Utilizacao({ u }: { u: PctComPiso }) {
  return u.status === 'ok' ? <span>{fmtNumero(u.pct, 0)}%</span> : <CelulaInsuficiente />
}

function CapacidadeMensal({ r }: { r: RespostaApontamento }) {
  const { capacidade } = r
  const horas = (s: number) => s / 3600
  return (
    <div className="flex flex-col gap-3">
      <SeloLeituraRelativa />
      <Barras
        descricao="Capacidade e tempo apontado por mês (horas), com a utilização"
        unidade="h"
        formatar={(v) => fmtNumero(v, 0)}
        linha={{
          chave: 'util',
          rotulo: 'Utilização',
          unidade: '%',
          formatar: (v) => `${fmtNumero(v, 0)}%`,
        }}
        categorias={capacidade.mensal.map((m) => ({
          rotulo: fmtMes(m.mes),
          emAndamento: m.parcialAte !== null,
          valores: {
            capacidade: horas(m.capacidadeSegundos),
            realizado: horas(m.realizadoSegundos),
            util: pctOuNulo(m.utilizacao),
          },
        }))}
        series={[
          { chave: 'capacidade', rotulo: 'Capacidade', cor: 1 },
          { chave: 'realizado', rotulo: 'Apontado', cor: 2 },
        ]}
      />
      <p className="text-xs text-texto-2" data-testid="nota-meses-so-time">
        {NOTA_MESES_SO_TIME}
      </p>
      <TabelaDados
        codigo="AP-CAPACIDADE-MENSAL-detalhe"
        ordemFixa
        legenda="Capacidade mensal do recorte: capacidade, apontado e utilização; a utilização só aparece com 20 apontamentos ou mais"
        colunas={[
          { chave: 'm', titulo: 'Mês' },
          { chave: 'c', titulo: 'Capacidade', alinhar: 'direita' },
          { chave: 'r', titulo: 'Apontado', alinhar: 'direita' },
          { chave: 'a', titulo: 'Apontamentos', alinhar: 'direita' },
          { chave: 'u', titulo: 'Utilização', alinhar: 'direita' },
        ]}
        linhas={capacidade.mensal.map((m) => ({
          m: m.parcialAte ? `${fmtMes(m.mes)} (até ${fmtData(m.parcialAte)})` : fmtMes(m.mes),
          c: fmtHoras(m.capacidadeSegundos, 0),
          r: fmtHoras(m.realizadoSegundos),
          a: fmtInteiro(m.apontamentos),
          u: <Utilizacao u={m.utilizacao} />,
        }))}
      />
    </div>
  )
}

export function CartaoCapacidadeMensal() {
  const { resposta, modo } = useDadosAba()
  const ultimo = resposta?.capacidade.mensal.at(-1)
  const leitura = ultimo
    ? ultimo.utilizacao.status === 'ok'
      ? `A utilização do recorte em ${fmtMes(ultimo.mes)} foi de ${fmtNumero(ultimo.utilizacao.pct, 0)}%.`
      : `Em ${fmtMes(ultimo.mes)} foram ${fmtHoras(ultimo.realizadoSegundos)} apontadas; a utilização aparece com 20 apontamentos ou mais.`
    : undefined
  const corte = ultimo?.parcialAte
  const texto = corte
    ? {
        ...CARTOES.capacidadeMensal,
        comoLer: `${CARTOES.capacidadeMensal.comoLer} O mês em andamento vale até ${fmtData(corte)}.`,
      }
    : CARTOES.capacidadeMensal
  return (
    <CartaoApontamento
      codigo="AP-CAPACIDADE-MENSAL"
      titulo="Capacidade mensal (total do recorte)"
      texto={texto}
      leitura={leitura}
      // No modo por setor e equipe a mudança do setor (card para pessoa) também marca o mês (CA-16, T2.6).
      criterios={(resposta?.criterios ?? []).filter(
        (c) =>
          c.id.startsWith('calendario') ||
          (modo === 'equipe' && c.id.startsWith(FAMILIA_CRITERIO_SETOR)),
      )}
      familiaCriterio="calendario"
      className="lg:col-span-6"
    >
      {(r) => <CapacidadeMensal r={r} />}
    </CartaoApontamento>
  )
}

function CapacidadePessoa({ r }: { r: RespostaApontamento }) {
  const { capacidade } = r
  const { ordem } = useDadosAba()
  const rotulos = useRotulos(r)
  // "Outra área" soma várias pessoas: capacidade e utilização só valem por pessoa (A-4), então ela fica fora.
  const pessoas = capacidade.porPessoa.filter((l) => l.pessoaRef !== PESSOA_OUTRA_AREA)
  const linhas = ordenarPorTotal(pessoas, ordem, (l) => l.realizadoSegundos)
  return (
    <div className="flex flex-col gap-3">
      <SeloLeituraRelativa />
      {/* Moradia nova (097, Q-3): antes ficavam sob o filtro Pessoa, que saiu; descrevem as pessoas deste cartão. */}
      <NotaNomesOcultos r={r} />
      {pessoas.length < capacidade.porPessoa.length && (
        <p className="text-xs text-texto-2" data-testid="nota-outra-area-capacidade">
          {NOTA_OUTRA_AREA_FORA_CAPACIDADE}
        </p>
      )}
      <AvisoOrdemEscolhida />
      <TabelaDados
        codigo="AP-CAPACIDADE-PESSOA-detalhe"
        comPessoa
        avisoOrdemFora={ordem === 'total'}
        legenda="Capacidade por pessoa: intervalo, dias úteis, capacidade, apontado e utilização; sem meta nem faixa de bom ou ruim"
        colunas={[
          { chave: 'p', titulo: 'Pessoa', ordenar: 'texto' },
          { chave: 'i', titulo: 'Intervalo', ordenar: 'data' },
          { chave: 'd', titulo: 'Dias úteis', alinhar: 'direita', ordenar: 'numero' },
          { chave: 'c', titulo: 'Capacidade', alinhar: 'direita', ordenar: 'numero' },
          { chave: 'r', titulo: 'Apontado', alinhar: 'direita', ordenar: 'numero' },
          { chave: 'a', titulo: 'Apontamentos', alinhar: 'direita', ordenar: 'numero' },
          { chave: 'u', titulo: 'Utilização', alinhar: 'direita', ordenar: 'numero' },
        ]}
        linhas={linhas.map((l) => ({
          p: rotulos.de(l.pessoaRef),
          i: celula(`${fmtData(l.inicio)} a ${fmtData(l.fim)}`, l.inicio),
          d: celula(fmtInteiro(l.diasUteis), l.diasUteis),
          c: celula(fmtHoras(l.capacidadeSegundos, 0), l.capacidadeSegundos),
          r: celula(fmtHoras(l.realizadoSegundos), l.realizadoSegundos),
          a: celula(fmtInteiro(l.apontamentos), l.apontamentos),
          u: celula(<Utilizacao u={l.utilizacao} />, pctOuNulo(l.utilizacao)),
        }))}
      />
      <NotaNaoIdentificada r={r} />
    </div>
  )
}

export function CartaoCapacidadePessoa() {
  const { resposta } = useDadosAba()
  return (
    <CartaoApontamento
      codigo="AP-CAPACIDADE-PESSOA"
      titulo="Capacidade por pessoa"
      texto={CARTOES.capacidadePessoa}
      semTabela
      criterios={(resposta?.criterios ?? []).filter((c) => c.id.startsWith('calendario'))}
      familiaCriterio="calendario"
      className="lg:col-span-6"
    >
      {(r) => <CapacidadePessoa r={r} />}
    </CartaoApontamento>
  )
}

/**
 * Seção Capacidade (K-743): com equipe escolhida a resposta traz mensal e porPessoa vazios por desenho; a equipe da consulta
 * distingue isso de "sem dados" e a seção diz que a capacidade não se aplica, em vez de cartões vazios ou zerados.
 */
export function CapacidadeDaSecao() {
  const { resposta, porEquipe } = useDadosAba()
  const porDesenho =
    porEquipe &&
    resposta !== undefined &&
    resposta.capacidade.mensal.length === 0 &&
    resposta.capacidade.porPessoa.length === 0
  if (porDesenho) {
    return (
      <p className="text-sm text-texto-2 lg:col-span-12" data-testid="nota-capacidade-por-equipe">
        {NOTA_CAPACIDADE_POR_EQUIPE}
      </p>
    )
  }
  return (
    <>
      <CartaoCapacidadeMensal />
      <CartaoCapacidadePessoa />
    </>
  )
}
