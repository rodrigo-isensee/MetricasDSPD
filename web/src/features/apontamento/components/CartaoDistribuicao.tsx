import { useState } from 'react'
import { ID_SEM_PROJETO } from '@metricas-dspd/contratos'
import { alturaCompleta, Barras, maioresEDemais, ordenarPorVolume } from '@/components/charts'
import { AmostraInsuficiente, Botao, CelulaInsuficiente, TabelaDados } from '@/components/ui'
import { fmtInteiro, fmtNumero } from '@/lib/formatar'
import { useDadosAba } from '../dados'
import { separarSemProjeto } from '../dezMaiores'
import { fmtApontamentos, fmtHoras } from '../formatar'
import {
  CARTOES,
  FRASE_MAIOR_FATIA,
  FRASE_TOPO,
  INCOMPLETO,
  MAIORES,
  RESUMO_PROJETO,
  SUBGRUPO_SEM_COMENTARIO,
  TIPO_SEM_TIPO,
} from '../textos'
import type { LinhaDistribuicao, RespostaApontamento } from '../types'
import { SeloHorasIncompletas, temIncompleto } from './AvisoRegistroIncompleto'
import { CartaoApontamento } from './CartaoApontamento'

type Bloco = 'projeto' | 'tipo' | 'subgrupo'

const CFG: Record<
  Bloco,
  {
    codigo: string
    titulo: string
    chave: 'porProjeto' | 'porTipo' | 'porSubgrupo'
    coluna: string
  }
> = {
  projeto: {
    codigo: 'AP-PROJETO',
    titulo: 'Horas por projeto',
    chave: 'porProjeto',
    coluna: 'Projeto',
  },
  tipo: { codigo: 'AP-TIPO', titulo: 'Horas por tipo', chave: 'porTipo', coluna: 'Tipo' },
  subgrupo: {
    codigo: 'AP-SUBGRUPO',
    titulo: 'Horas por subgrupo',
    chave: 'porSubgrupo',
    coluna: 'Subgrupo',
  },
}

/** Linha de tipo sem tipo no BusinessMap: o id vem do back; a exibição renomeia (113, K-605 L3, A5). */
const ID_SEM_TIPO = 'sem-tipo'
const ID_SEM_COMENTARIO = 'nao-classificado'

const rotuloLinha = (l: LinhaDistribuicao): string =>
  l.id === ID_SEM_TIPO
    ? TIPO_SEM_TIPO.rotulo
    : l.foraDoEscopo
      ? `${l.rotulo} (Fora dos quadros coletados)`
      : l.rotulo

function Corpo({ bloco, r }: { bloco: Bloco; r: RespostaApontamento }) {
  const cfg = CFG[bloco]
  const recebidas = r.distribuicao[cfg.chave]
  const { chaveRecorte } = useDadosAba()
  const [verTodos, setVerTodos] = useState(false)
  // Trocar o recorte (filtro ou Limpar filtros) devolve a lista longa ao padrão: o N mudou (118, K-724).
  const [chaveVista, setChaveVista] = useState(chaveRecorte)
  if (chaveVista !== chaveRecorte) {
    setChaveVista(chaveRecorte)
    setVerTodos(false)
  }
  // AP-PROJETO: a linha sem projeto sai das dez vagas e das contagens e fica fixa no fim (097, K-341, decisão 3a).
  // AP-TIPO: a linha sem tipo no BusinessMap tem o mesmo tratamento (113, K-605 L3).
  const { projetos, semProjeto } =
    bloco === 'projeto'
      ? separarSemProjeto(recebidas)
      : bloco === 'tipo'
        ? {
            projetos: recebidas.filter((l) => l.id !== ID_SEM_TIPO),
            semProjeto: recebidas.find((l) => l.id === ID_SEM_TIPO),
          }
        : { projetos: recebidas, semProjeto: undefined }
  // Padrão 10 maiores + Outros do componente de barras (111, G-1): até 12 projetos mostra todos; com 13 ou mais,
  // os 10 maiores e a barra Outros. A mesma ordenação vale para o gráfico, a tabela e a soma dos demais.
  const corte =
    bloco === 'projeto' ? maioresEDemais(projetos, (l) => l.segundos, rotuloLinha) : undefined
  const cortado = corte !== undefined && corte.demais.length > 0
  const projetosOrdenados =
    bloco === 'projeto' ? ordenarPorVolume(projetos, (l) => l.segundos, rotuloLinha) : projetos
  const projetosMostrados = corte && cortado && !verTodos ? corte.visiveis : projetosOrdenados
  // A tabela de dados leva a linha sem projeto por último; o gráfico só tem projetos.
  const linhas = semProjeto ? [...projetosMostrados, semProjeto] : projetosMostrados
  const n = r.distribuicao.base.n
  const incompletos = new Set(
    bloco === 'projeto' && temIncompleto(r.registroIncompleto)
      ? r.registroIncompleto.projetoIds
      : [],
  )
  const comSelo = recebidas.filter((l) => incompletos.has(l.id))
  const demaisIncompleto = corte !== undefined && corte.demais.some((l) => incompletos.has(l.id))
  const grafico = (
    <Barras
      orientacao="horizontal"
      descricao={`${cfg.titulo} (horas apontadas)`}
      unidade="horas"
      formatar={(v) => fmtNumero(v, 1)}
      larguraRotulos={200}
      semLegenda
      {...(bloco === 'projeto' && !verTodos
        ? { agrupar: { substantivo: 'projetos', unidade: 'h' } }
        : { altura: alturaCompleta(projetosMostrados.length) })}
      categorias={(bloco === 'projeto' && !verTodos ? projetosOrdenados : projetosMostrados).map(
        (l) => ({
          rotulo: rotuloLinha(l),
          valores: { h: l.segundos / 3600 },
        }),
      )}
      series={[{ chave: 'h', rotulo: 'Horas apontadas', cor: 1 }]}
    />
  )
  return (
    <div className="flex flex-col gap-3">
      {bloco === 'subgrupo' && (
        <p className="text-sm text-texto-2" data-testid="explicacao-sem-comentario">
          {SUBGRUPO_SEM_COMENTARIO.explicacao}
        </p>
      )}
      {cortado && (
        <p role="status" className="text-sm text-texto-2" data-testid="projetos-mostrando">
          {verTodos ? MAIORES.mostrandoTodos(projetos.length) : MAIORES.mostrando(projetos.length)}
        </p>
      )}
      {projetosMostrados.length === 0 ? null : cortado && verTodos ? (
        <div
          role="region"
          tabIndex={0}
          aria-label={MAIORES.regiao}
          className="max-h-[360px] overflow-y-auto"
          data-testid="projetos-todos"
        >
          {grafico}
        </div>
      ) : (
        grafico
      )}
      {cortado && !verTodos && (
        <p className="flex flex-wrap items-center gap-2 text-sm" data-testid="projetos-demais">
          {MAIORES.demais(
            corte.demais.length,
            fmtHoras(corte.demais.reduce((t, l) => t + l.segundos, 0)),
          )}
          {demaisIncompleto && <SeloHorasIncompletas />}
        </p>
      )}
      {cortado && (
        <div>
          <Botao className="text-xs" onClick={() => setVerTodos((v) => !v)}>
            {verTodos ? MAIORES.verMaiores : MAIORES.verTodos(projetos.length)}
          </Botao>
        </div>
      )}
      {semProjeto && bloco === 'projeto' && (
        <p className="text-sm text-texto-2" data-testid="linha-sem-projeto">
          {MAIORES.semProjeto(rotuloLinha(semProjeto), fmtHoras(semProjeto.segundos))}
        </p>
      )}
      {semProjeto && bloco === 'tipo' && (
        <p className="text-sm text-texto-2" data-testid="linha-sem-tipo">
          {TIPO_SEM_TIPO.frase(
            fmtHoras(semProjeto.segundos),
            semProjeto.participacao.status === 'ok'
              ? `${fmtNumero(semProjeto.participacao.pct, 0)}%`
              : undefined,
          )}
        </p>
      )}
      {comSelo.length > 0 && (
        <ul
          className="flex flex-col gap-1 text-sm"
          aria-label={INCOMPLETO.projetosComSelo}
          data-testid="selos-projeto-incompleto"
        >
          {comSelo.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-2 break-words">
              <span>{rotuloLinha(l)}</span>
              <SeloHorasIncompletas />
            </li>
          ))}
        </ul>
      )}
      {n < 20 && (
        <AmostraInsuficiente
          n={n}
          unidade="apontamentos"
          codigo={cfg.codigo}
          oQue="Os percentuais"
        />
      )}
      <TabelaDados
        codigo={`${cfg.codigo}-detalhe`}
        semSeletorLinhas={bloco === 'projeto'}
        legenda={`${cfg.titulo}: horas, apontamentos e parte das horas; a parte só aparece com 20 apontamentos ou mais`}
        colunas={[
          { chave: 'r', titulo: cfg.coluna },
          { chave: 'h', titulo: 'Horas', alinhar: 'direita' },
          { chave: 'a', titulo: 'Apontamentos', alinhar: 'direita' },
          { chave: 'p', titulo: 'Parte das horas', alinhar: 'direita' },
          ...(comSelo.length > 0 ? [{ chave: 'o', titulo: INCOMPLETO.colunaObservacao }] : []),
        ]}
        linhas={linhas.map((l) => ({
          r: rotuloLinha(l),
          h: fmtHoras(l.segundos),
          a: fmtInteiro(l.apontamentos),
          p:
            l.participacao.status === 'ok' ? (
              `${fmtNumero(l.participacao.pct, 0)}%`
            ) : (
              <CelulaInsuficiente />
            ),
          o: incompletos.has(l.id) ? INCOMPLETO.selo : '',
        }))}
      />
    </div>
  )
}

export function CartaoDistribuicao({ bloco }: { bloco: Bloco }) {
  const d = useDadosAba()
  const r = d.resposta
  const cfg = CFG[bloco]
  const linhas = r?.distribuicao[cfg.chave] ?? []
  // A frase de leitura nunca escolhe a linha sem projeto (097, decisão 1a, A1 do review da E4.72). Em tipo e subgrupo,
  // quando "Sem tipo" ou "Sem comentário" é a maior fatia, a frase a nomeia e depois cita a maior com nome (118, K-721).
  const maisHoras = (ls: LinhaDistribuicao[]) =>
    ls.reduce<LinhaDistribuicao | undefined>(
      (m, l) => (m === undefined || l.segundos > m.segundos ? l : m),
      undefined,
    )
  const semClasse = (l: LinhaDistribuicao) => l.id === ID_SEM_TIPO || l.id === ID_SEM_COMENTARIO
  const topo = maisHoras(linhas.filter((l) => l.id !== ID_SEM_PROJETO && !semClasse(l)))
  const maiorSemClasse = bloco === 'projeto' ? undefined : maisHoras(linhas.filter(semClasse))
  const medida = (l: LinhaDistribuicao) =>
    `${fmtHoras(l.segundos)}${
      l.participacao.status === 'ok'
        ? ` (${fmtNumero(l.participacao.pct, 0)}% do total)`
        : ` em ${fmtApontamentos(l.apontamentos)}`
    }`
  const semClasseLidera =
    maiorSemClasse !== undefined && (topo === undefined || maiorSemClasse.segundos > topo.segundos)
  const fraseMaiorFatia = bloco === 'projeto' ? undefined : FRASE_MAIOR_FATIA[bloco]
  const leitura = semClasseLidera
    ? `${fraseMaiorFatia} é ${rotuloLinha(maiorSemClasse)}: ${medida(maiorSemClasse)}${
        topo
          ? `; entre os classificados, ${FRASE_TOPO[bloco].toLowerCase()} é ${rotuloLinha(topo)}: ${medida(topo)}`
          : ''
      }.`
    : topo
      ? `${FRASE_TOPO[bloco]} é ${rotuloLinha(topo)}: ${medida(topo)}.`
      : undefined
  // Resumo do AP-PROJETO recolhido (CA-32: total de projetos e de horas, nunca por pessoa, equipe ou setor).
  const totalSegundos = linhas.reduce((t, l) => t + l.segundos, 0)
  const projetos = linhas.filter((l) => l.id !== ID_SEM_PROJETO).length
  const resumoRecolhido =
    bloco === 'projeto'
      ? RESUMO_PROJETO(
          projetos,
          fmtHoras(totalSegundos),
          linhas.some((l) => l.id === ID_SEM_PROJETO),
        )
      : undefined
  const marcasDicionario = (r?.criterios ?? []).filter((c) => c.id.startsWith('dicionario'))
  return (
    <CartaoApontamento
      codigo={cfg.codigo}
      titulo={cfg.titulo}
      texto={CARTOES[bloco]}
      leitura={leitura}
      comoLerExtra={
        bloco === 'projeto' && temIncompleto(r?.registroIncompleto) ? INCOMPLETO.comoLer : undefined
      }
      base={r ? { n: r.distribuicao.base.n, unidade: 'apontamentos' } : undefined}
      baseInsuficiente={!!r && r.distribuicao.base.n < 20}
      {...(bloco === 'subgrupo'
        ? { criterios: marcasDicionario, familiaCriterio: 'dicionario' as const }
        : {})}
      {...(bloco === 'subgrupo'
        ? {
            acoes: (
              <Botao
                className="text-xs"
                onClick={() => d.definirLista('subgrupo', ['nao-classificado'])}
              >
                {SUBGRUPO_SEM_COMENTARIO.atalho}
              </Botao>
            ),
          }
        : {})}
      resumoRecolhido={resumoRecolhido}
      className={bloco === 'projeto' ? 'lg:col-span-12' : 'lg:col-span-6'}
    >
      {(r) => <Corpo bloco={bloco} r={r} />}
    </CartaoApontamento>
  )
}
