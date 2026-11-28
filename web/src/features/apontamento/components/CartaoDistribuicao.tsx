import { ID_SEM_PROJETO } from '@metricas-dspd/contratos'
import { alturaCompleta, Barras, ordenarPorVolume } from '@/components/charts'
import {
  AmostraInsuficiente,
  Botao,
  celula,
  CelulaInsuficiente,
  TabelaDados,
} from '@/components/ui'
import { fmtInteiro, fmtNumero } from '@/lib/formatar'
import { useDadosAba } from '../dados'
import { fmtApontamentos, fmtHoras } from '../formatar'
import {
  CARTOES,
  FRASE_MAIOR_FATIA,
  FRASE_TOPO,
  INCOMPLETO,
  REGIAO_PROJETOS,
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

const UNIDADE_PROJETO = 'apontamentos de projeto'

/** Base do AP-PROJETO: só os apontamentos feitos em cards de projeto, e não o total da aba (K-668, F1). */
const apontamentosDeProjeto = (ls: readonly LinhaDistribuicao[]): number =>
  ls.reduce((t, l) => t + l.apontamentos, 0)

function Corpo({ bloco, r }: { bloco: Bloco; r: RespostaApontamento }) {
  const cfg = CFG[bloco]
  const recebidas = r.distribuicao[cfg.chave]
  // AP-PROJETO: só projetos, todos, sem Outros nem Fora de projeto (K-668, F1; decisão do dono de 26/11).
  // O filtro protege de uma resposta antiga em cache que ainda traga a linha sem projeto.
  // AP-TIPO: a linha sem tipo no BusinessMap fica fora das barras e ganha frase própria (113, K-605 L3).
  const { projetos, semProjeto } =
    bloco === 'projeto'
      ? { projetos: recebidas.filter((l) => l.id !== ID_SEM_PROJETO), semProjeto: undefined }
      : bloco === 'tipo'
        ? {
            projetos: recebidas.filter((l) => l.id !== ID_SEM_TIPO),
            semProjeto: recebidas.find((l) => l.id === ID_SEM_TIPO),
          }
        : { projetos: recebidas, semProjeto: undefined }
  const projetosMostrados =
    bloco === 'projeto' ? ordenarPorVolume(projetos, (l) => l.segundos, rotuloLinha) : projetos
  // A tabela de dados leva a linha sem tipo por último; o gráfico só tem as demais.
  const linhas = semProjeto ? [...projetosMostrados, semProjeto] : projetosMostrados
  const n = bloco === 'projeto' ? apontamentosDeProjeto(projetos) : r.distribuicao.base.n
  const incompletos = new Set(
    bloco === 'projeto' && temIncompleto(r.registroIncompleto)
      ? r.registroIncompleto.projetoIds
      : [],
  )
  const comSelo = projetos.filter((l) => incompletos.has(l.id))
  const grafico = (
    <Barras
      orientacao="horizontal"
      descricao={`${cfg.titulo} (horas apontadas)`}
      unidade="horas"
      formatar={(v) => fmtNumero(v, 1)}
      larguraRotulos={200}
      semLegenda
      altura={alturaCompleta(projetosMostrados.length)}
      categorias={projetosMostrados.map((l) => ({
        rotulo: rotuloLinha(l),
        valores: { h: l.segundos / 3600 },
      }))}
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
      {projetosMostrados.length === 0 ? null : bloco === 'projeto' ? (
        <div
          role="region"
          tabIndex={0}
          aria-label={REGIAO_PROJETOS}
          className="max-h-[360px] overflow-y-auto"
          data-testid="projetos-todos"
        >
          {grafico}
        </div>
      ) : (
        grafico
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
          unidade={bloco === 'projeto' ? UNIDADE_PROJETO : 'apontamentos'}
          codigo={cfg.codigo}
          oQue={bloco === 'projeto' ? 'As partes das horas de projeto' : 'Os percentuais'}
        />
      )}
      <TabelaDados
        codigo={`${cfg.codigo}-detalhe`}
        semSeletorLinhas={bloco === 'projeto'}
        legenda={
          bloco === 'projeto'
            ? `${cfg.titulo}: horas, apontamentos e parte das horas de projeto; a parte só aparece com 20 apontamentos de projeto ou mais`
            : `${cfg.titulo}: horas, apontamentos e parte das horas; a parte só aparece com 20 apontamentos ou mais`
        }
        colunas={[
          { chave: 'r', titulo: cfg.coluna, ordenar: 'texto' },
          { chave: 'h', titulo: 'Horas', alinhar: 'direita', ordenar: 'numero', barra: true },
          { chave: 'a', titulo: 'Apontamentos', alinhar: 'direita', ordenar: 'numero' },
          {
            chave: 'p',
            titulo: bloco === 'projeto' ? 'Parte das horas de projeto' : 'Parte das horas',
            alinhar: 'direita',
            ordenar: 'numero',
            barra: true,
          },
          ...(comSelo.length > 0 ? [{ chave: 'o', titulo: INCOMPLETO.colunaObservacao }] : []),
        ]}
        linhas={linhas.map((l) => ({
          r: rotuloLinha(l),
          h: celula(fmtHoras(l.segundos), l.segundos),
          a: celula(fmtInteiro(l.apontamentos), l.apontamentos),
          p:
            l.participacao.status === 'ok'
              ? celula(`${fmtNumero(l.participacao.pct, 0)}%`, l.participacao.pct)
              : celula(<CelulaInsuficiente />, null),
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
        ? ` (${fmtNumero(l.participacao.pct, 0)}${bloco === 'projeto' ? '% das horas de projeto' : '% do total'})`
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
  const linhasProjeto = linhas.filter((l) => l.id !== ID_SEM_PROJETO)
  const totalSegundos = linhasProjeto.reduce((t, l) => t + l.segundos, 0)
  const resumoRecolhido =
    bloco === 'projeto' ? RESUMO_PROJETO(linhasProjeto.length, fmtHoras(totalSegundos)) : undefined
  const marcasDicionario = (r?.criterios ?? []).filter((c) => c.id.startsWith('dicionario'))
  const marcasProjeto = (r?.criterios ?? []).filter((c) => c.id.startsWith('projeto'))
  const baseDoCartao =
    bloco === 'projeto'
      ? { n: apontamentosDeProjeto(linhasProjeto), unidade: UNIDADE_PROJETO }
      : { n: r?.distribuicao.base.n ?? 0, unidade: 'apontamentos' }
  return (
    <CartaoApontamento
      codigo={cfg.codigo}
      titulo={cfg.titulo}
      texto={CARTOES[bloco]}
      leitura={leitura}
      comoLerExtra={
        bloco === 'projeto' && temIncompleto(r?.registroIncompleto) ? INCOMPLETO.comoLer : undefined
      }
      base={r ? baseDoCartao : undefined}
      baseInsuficiente={!!r && baseDoCartao.n < 20}
      {...(bloco === 'subgrupo'
        ? { criterios: marcasDicionario, familiaCriterio: 'dicionario' as const }
        : bloco === 'projeto'
          ? { criterios: marcasProjeto, familiaCriterio: 'projeto' as const }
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
