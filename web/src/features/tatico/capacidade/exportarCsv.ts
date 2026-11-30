import {
  CATEGORIAS_SEM_HORAS_BUSINESSMAP,
  type CategoriaCapacidade,
  type PessoaCapacidade,
  type RespostaCapacidade,
} from '@metricas-dspd/contratos'
import { fmtNumero, fmtPct } from '@/lib/formatar'
import { formatarHoras, formatarValor } from './formatarUnidade'
import {
  MOVIMENTO_ESFORCO,
  PESSOAS,
  PLACAR as T,
  ROTULO_CATEGORIA,
  SEM_HORAS_SUSTENTACAO,
  SITUACAO,
  TRANSVERSAIS,
} from './textos'

/**
 * 119 F5a (G9): montagem dos dois CSV da aba Capacidade a partir do DTO já carregado. Função pura: nenhuma conta, só o texto
 * que a tela mostra. UTF-8 com BOM, `;` entre colunas. O BusinessMap e o Acelerato ficam em linhas separadas, nunca somados.
 */
type Linhas = RespostaCapacidade['businessmap']['placar']['linhas']
type Aceleratos = RespostaCapacidade['acelerato']['indicadores']
type Totais = RespostaCapacidade['businessmap']['capacidade']['total']
type Indicador = Aceleratos[number] | Linhas[number]['indicadores'][number]

/** Número já formatado como na tela: sai sem prefixo. A variação em p.p. não entra aqui: vai como texto, neutralizada. */
interface Numero {
  numero: string
}
type Celula = string | Numero
const num = (numero: string): Numero => ({ numero })

const BOM = '﻿'
const PERIGOSA = /^[=+\-@\t\r]/

/** Texto que começa com `=`, `+`, `-`, `@`, tab ou CR ganha `'` na frente; depois vai entre aspas, com as internas dobradas. */
function celula(c: Celula): string {
  if (typeof c !== 'string') return c.numero
  return `"${(PERIGOSA.test(c) ? `'${c}` : c).replaceAll('"', '""')}"`
}

const montar = (linhas: readonly (readonly Celula[])[]) =>
  `${BOM}${linhas.map((l) => l.map(celula).join(';')).join('\r\n')}\r\n`

const rotulo = (id: CategoriaCapacidade) => ROTULO_CATEGORIA[id]
const pctOuSem = (v: number | null, sem: string = T.semDado): Celula =>
  v === null ? sem : num(fmtPct(v, 1))

function indicador(fonte: string, grupo: string, i: Indicador): Celula[] {
  if (i.semDado) return [fonte, grupo, i.rotulo, T.semDado, '', '', '']
  return [
    fonte,
    grupo,
    i.rotulo,
    i.atual === null ? T.semDado : num(formatarValor(i.unidade, i.atual)),
    i.base === null ? T.semBase : num(formatarValor(i.unidade, i.base)),
    SITUACAO[i.situacao]?.texto ?? '',
    i.aviso ?? '',
  ]
}

function esforco(l: Linhas[number]): Celula[] {
  const base = ['BusinessMap', rotulo(l.categoria), 'Esforço (horas apontadas)']
  if ((CATEGORIAS_SEM_HORAS_BUSINESSMAP as readonly string[]).includes(l.categoria))
    return [...base, SEM_HORAS_SUSTENTACAO, '', '', '']
  const sinal = l.variacaoPp !== null && l.variacaoPp > 0 ? '+' : ''
  return [
    ...base,
    pctOuSem(l.pct),
    l.variacaoPp === null ? T.semBase : `${sinal}${fmtNumero(l.variacaoPp, 1)} p.p.`,
    MOVIMENTO_ESFORCO[l.movimento]?.texto ?? '',
    '',
  ]
}

/** Arquivo 1: esforço, indicadores do Placar (BusinessMap e Acelerato) e transversais do time. Sem nome nem percentual por pessoa. */
export function montarCsvIndicadores(linhas: Linhas, acelerato: Aceleratos, total: Totais): string {
  const transversal = (nome: string, v: number | null): Celula[] => [
    'BusinessMap',
    TRANSVERSAIS.titulo,
    nome,
    pctOuSem(v),
    '',
    '',
    '',
  ]
  return montar([
    ['Fonte', 'Categoria', 'Indicador', 'Atual', 'Base ou variação', 'Situação', 'Aviso'],
    ...linhas.flatMap((l) => [
      esforco(l),
      ...l.indicadores.map((i) => indicador('BusinessMap', rotulo(l.categoria), i)),
    ]),
    ...acelerato.map((i) => indicador(T.fonteAcelerato, rotulo(i.linhaPlacar), i)),
    transversal(TRANSVERSAIS.cobertura, total.coberturaPct),
    transversal(TRANSVERSAIS.disponibilidade, total.disponibilidadePct),
    transversal(TRANSVERSAIS.indisponibilidade, total.indisponibilidadePct),
  ])
}

/** Arquivo 2: lista por pessoa na ordem do DTO (o front não reordena), com a nota e o aviso de amostra em dias úteis. Sem custo. */
export function montarCsvPessoas(pessoas: readonly PessoaCapacidade[]): string {
  return montar([
    [PESSOAS.naoEControle],
    [...PESSOAS.colunas, 'Aviso de amostra'],
    ...pessoas.map(({ nome, totais: t }): Celula[] => [
      nome,
      ...[t.nominal, t.apontadas, t.extras, t.ausencia, t.disponivel].map((s) =>
        num(formatarHoras(s)),
      ),
      pctOuSem(t.disponibilidadePct, PESSOAS.semDado),
      pctOuSem(t.coberturaPct, PESSOAS.semDado),
      t.amostraPequena ? PESSOAS.amostra(t.diasNominais) : '',
    ]),
  ])
}
