import { JANELA_PERCENTIS_PADRAO, type ResultadoDe } from '@metricas-dspd/contratos'
import type { ItemAtencao } from '@/components/ui'
import { fmtInteiro, fmtPct, plural, textoJanela } from '@/lib/formatar'

/**
 * Regras dos itens de "Pede atenção" (Diária, Semanal e Sustentação) e do Resumo. Funções puras sobre os DTOs que os
 * cartões já carregam: nada é recalculado aqui, e as visões e o Resumo usam as mesmas regras (nunca divergem).
 */
type Ou<T> = T | undefined

const JANELA = textoJanela(JANELA_PERCENTIS_PADRAO)

/** Itens de "Pede atenção hoje": acima do P95 (O2), bloqueados e WIP acima do limite (O1). */
export function itensDiaria(
  o2: Ou<ResultadoDe<'O2'>>,
  bloqueados: Ou<ResultadoDe<'BLOQUEADOS'>>,
  o1: Ou<ResultadoDe<'O1'>>,
): ItemAtencao[] {
  const itens: ItemAtencao[] = []
  if (o2 && o2.acimaP95 > 0)
    itens.push({
      id: 'o2',
      codigo: 'O2',
      para: '#o2',
      texto: `${fmtInteiro(o2.acimaP95)} ${plural(o2.acimaP95, 'item em andamento há mais tempo', 'itens em andamento há mais tempo')} que 95 de cada 100 itens parecidos já entregues`,
      termo: 'acima-p95',
    })
  if (bloqueados && bloqueados.itens.length > 0)
    itens.push({
      id: 'bloqueados',
      codigo: 'BLOQUEADOS',
      para: '#bloqueados',
      texto: `${fmtInteiro(bloqueados.itens.length)} ${plural(bloqueados.itens.length, 'item bloqueado (parado por um impedimento)', 'itens bloqueados (parados por um impedimento)')}`,
    })
  if (o1 && o1.hoje.acimaDoLimite > 0)
    itens.push({
      id: 'o1',
      codigo: 'O1',
      para: '#o1',
      texto: `${fmtInteiro(o1.hoje.acimaDoLimite)} ${plural(o1.hoje.acimaDoLimite, 'item', 'itens')} em andamento além do limite combinado`,
    })
  return itens
}

/** Itens de "Pede atenção na semana": P85 que subiu (O3), backlog parado há mais de 180 dias (O10) e vencidos por causa interna (O12). */
export function itensSemanal(
  o3: Ou<ResultadoDe<'O3'>>,
  o10: Ou<ResultadoDe<'O10'>>,
  o12: Ou<ResultadoDe<'O12'>>,
): ItemAtencao[] {
  const itens: ItemAtencao[] = []
  // A decisão "subiu" vem do DTO (variação publicada só com 20 itens ou mais nas duas janelas).
  const subiu = (o3?.classes ?? []).filter(
    (c) => c.variacaoP85.status === 'ok' && (c.variacaoP85.variacaoPct ?? 0) > 0,
  )
  if (subiu.length > 0)
    itens.push({
      id: 'o3',
      codigo: 'O3',
      para: '#o3',
      termo: 'variacao-p85',
      texto: `O prazo seguro de entrega aumentou: ${subiu
        .map(
          (c) =>
            `${c.tipo} (+${fmtPct(c.variacaoP85.variacaoPct as number, 0)} em relação às ${JANELA} anteriores)`,
        )
        .join(', ')}`,
    })
  if (o10 && o10.acimaDe180.time > 0)
    itens.push({
      id: 'o10',
      codigo: 'O10',
      para: '#o10',
      texto: `${fmtInteiro(o10.acimaDe180.time)} ${plural(o10.acimaDe180.time, 'item esperando', 'itens esperando')} no backlog há mais de 180 dias`,
    })
  if (o12 && o12.vencidosCausaInterna !== null && o12.vencidosCausaInterna > 0)
    itens.push({
      id: 'o12',
      codigo: 'O12',
      para: '#o12',
      texto: `${fmtInteiro(o12.vencidosCausaInterna)} ${plural(o12.vencidosCausaInterna, 'item atrasado', 'itens atrasados')} por causa interna`,
    })
  return itens
}

/** Linha de lacuna do O12 (099, CA-O12-4): sem o campo de responsabilidade o item some, e o painel diz a lacuna no lugar dele. */
export const LACUNA_O12 =
  'O12: vencidos por causa interna sem dado real (aguardando o campo de responsabilidade do atraso).'
export const lacunasSemanal = (o12: Ou<ResultadoDe<'O12'>>): string[] =>
  o12 && o12.vencidosCausaInterna === null ? [LACUNA_O12] : []

type PrioridadesS2 = ResultadoDe<'S2'>['prioridades']
type PrioridadesS1 = ResultadoDe<'S1'>['prioridades']

type CelulaS2 = PrioridadesS2[number]['primeiroAtendimento']

/**
 * Veredito de uma célula do S2 (decisão 11a): `statusMeta` quando é dentro/fora; senão o veredito de amostra pequena
 * que o servidor manda (n de 1 a 19); senão nenhum. O front só lê, nunca calcula.
 */
const vereditoCelulaS2 = (c: CelulaS2): { valor: 'dentro' | 'fora'; n: number | null } | null => {
  if (c.statusMeta === 'dentro' || c.statusMeta === 'fora') return { valor: c.statusMeta, n: null }
  const ap = c.statusMetaAmostraPequena
  return ap ? { valor: ap.valor, n: ap.n } : null
}

export interface PrioridadeS2Avaliada {
  prioridade: string
  fora: boolean
  /** Chamados da prioridade quando algum veredito usado veio de amostra pequena (o selo); senão `null`. */
  nAmostraPequena: number | null
}

/**
 * Prioridades com veredito em pelo menos uma das duas células, grande ou pequena (11a): a base única do `k de m` do
 * cartão, do "Pede atenção" e da série mensal, para os três nunca divergirem no mesmo mês.
 */
export function avaliarS2(prioridades: PrioridadesS2 | undefined): PrioridadeS2Avaliada[] {
  return (prioridades ?? []).flatMap((p) => {
    const vs = [p.primeiroAtendimento, p.restauracao].map(vereditoCelulaS2)
    const usados = vs.flatMap((v) => (v ? [v] : []))
    if (usados.length === 0) return []
    const pequena = usados.find((v) => v.n !== null)
    return [
      {
        prioridade: p.prioridade,
        fora: usados.some((v) => v.valor === 'fora'),
        nAmostraPequena: pequena?.n ?? null,
      },
    ]
  })
}

/** Prioridades com aderência ao SLA fora da meta (primeiro atendimento ou restauração, inclusive amostra pequena). */
export const contarForaS2 = (prioridades: PrioridadesS2 | undefined): number =>
  avaliarS2(prioridades).filter((p) => p.fora).length

/** Prioridades com veredito (11a: a partir de 1 chamado; as de menos de 20 levam o aviso): o `m` de "k de m". */
export const contarAvaliadasS2 = (prioridades: PrioridadesS2 | undefined): number =>
  avaliarS2(prioridades).length

/** Prioridades avaliadas em que algum veredito veio de amostra pequena (o `p`), em ordem P1 a P5. */
export const prioridadesPequenasS2 = (
  prioridades: PrioridadesS2 | undefined,
): { prioridade: string; n: number }[] =>
  avaliarS2(prioridades)
    .flatMap((p) =>
      p.nAmostraPequena === null ? [] : [{ prioridade: p.prioridade, n: p.nAmostraPequena }],
    )
    .sort((a, b) => a.prioridade.localeCompare(b.prioridade))

/** Prioridades com mediana de restauração acima do alvo: a regra do "Pede atenção" do S1. */
export const contarForaS1 = (prioridades: PrioridadesS1 | undefined): number =>
  prioridades?.filter((p) => p.restauracao.statusMeta === 'fora').length ?? 0

/** Prioridades com mediana de restauração publicada (20 chamados ou mais). */
export const contarAvaliadasS1 = (prioridades: PrioridadesS1 | undefined): number =>
  prioridades?.filter((p) => p.restauracao.estatistica.status === 'ok').length ?? 0

const prioridades = (n: number) => plural(n, 'prioridade', 'prioridades')

/** Itens de "Pede atenção" da Sustentação: aderência ao SLA abaixo de 90% (S2) e mediana acima do alvo (S1). */
export function itensSustentacao(
  s2: Ou<ResultadoDe<'S2'>>,
  s1: Ou<ResultadoDe<'S1'>>,
): ItemAtencao[] {
  const itens: ItemAtencao[] = []
  const fora2 = contarForaS2(s2?.prioridades)
  // 11a: prioridade de amostra pequena entra, com o aviso no item (nunca só cor).
  const pequenas2 = avaliarS2(s2?.prioridades).filter(
    (p) => p.fora && p.nAmostraPequena !== null,
  ).length
  if (fora2)
    itens.push({
      id: 's2',
      texto: `Em ${fora2} ${prioridades(fora2)}, menos de 90% dos chamados cumprem o prazo${pequenas2 ? ` (amostra pequena em ${fmtInteiro(pequenas2)})` : ''}`,
      para: '#s2',
    })
  const fora1 = contarForaS1(s1?.prioridades)
  if (fora1)
    itens.push({
      id: 's1',
      texto: `Em ${fora1} ${prioridades(fora1)}, metade ou mais dos chamados leva mais que o prazo combinado para a restauração`,
      para: '#s1',
    })
  return itens
}
