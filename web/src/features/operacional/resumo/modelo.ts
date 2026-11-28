import type { MarcacaoCriterio, ResultadoDe, Taxa } from '@metricas-dspd/contratos'
import {
  JANELA_PERCENTIS_PADRAO,
  META_RAZAO_MIN,
  MINIMO_AMOSTRA,
  TIPOS_CARD,
} from '@metricas-dspd/contratos'
import { contagemDaAmostra } from '@/components/ui/BadgeBase'
import { TEXTO_RESUMO } from '@/content/termos'
import { ROTULO_VISAO } from '@/features/navegacao/visao'
import { fmtData, fmtInteiro, fmtNumero, fmtPct, plural, textoJanela } from '@/lib/formatar'
import {
  contarAvaliadasS1,
  contarAvaliadasS2,
  contarForaS1,
  contarForaS2,
  prioridadesPequenasS2,
} from '../atencao'

/** Meta de aderência em texto ("90%"), derivada de `META_RAZAO_MIN` para o literal não divergir do contrato. */
const META_SLA_TEXTO = `${Math.round(META_RAZAO_MIN * 100)}%`

/** Janela móvel padrão por extenso ("12 semanas"), do parâmetro único (CA-4): nunca digitada. */
const J = textoJanela(JANELA_PERCENTIS_PADRAO)

/**
 * Modelo de apresentação do Resumo: só reorganiza o que os DTOs já trazem (nenhum cálculo de métrica, nenhuma conta
 * entre fontes). Cada número vem de UM cartão (`cartao`), que também decide o marcador "oculta" (preferência P1).
 */
export interface NumeroModelo {
  /** Estável: serve de `data-testid` e de chave. */
  id: 'p85' | 'vazao' | 'acima-p95' | 'vencidos-internos' | 's2' | 's1' | 'volume'
  /** Código do cartão de origem: só `data-testid`, preferências e âncora; nunca aparece na tela (CA-1). */
  codigo: string
  /** Id do cartão de origem (minúsculas): preferências e âncora. */
  cartao: string
  rotulo: string
  /** `null`: não publicado (menos de 20 itens). */
  valor: string | null
  unidade: string
  /** Segunda leitura, em segundo plano (tempo típico, faixa, proporção de urgentes). */
  secundario?: string
  /** Termo (`termos.ts`) da dica ao lado do título. */
  termoTitulo?: string
  /** Termo (`termos.ts`) da dica ao lado da unidade do número. */
  termoUnidade?: string
  /** Termo (`termos.ts`) da dica ao lado da segunda linha. */
  termoSecundario?: string
  /** O que o número quer dizer e se é bom ou ruim, em texto (CA-2). */
  leitura?: string
  /** Frase completa da base ("Calculado com 151 chamados já resolvidos nas últimas 12 semanas"). */
  base: string
  /** Texto do link: verbo + destino + motivo (CA-8). */
  link: string
  /** Alvo, em texto (nunca só cor). */
  meta?: string
  status?: 'dentro' | 'fora'
  /** "Poucos itens entregues (14): o prazo ainda não foi calculado." (sem valor do servidor) */
  insuficiente?: string
  /** Amostra pequena COM valor do servidor (decisão 11a): o número aparece, e este aviso com o n fica junto dele. */
  pequena?: string
  /** Parte sem dado real (099, O12): "Sem dado real" e o motivo no lugar do número, nunca 0. */
  semDadoReal?: string
  visao: 'diaria' | 'semanal' | 'sustentacao'
}

const poucos = (n: number, unidade?: string) =>
  `Amostra pequena: ${contagemDaAmostra(n, unidade)}, sem valor calculado.`

const avisoPequena = (n: number, unidade?: string) =>
  `Amostra pequena: ${contagemDaAmostra(n, unidade)}. Use com cuidado.`

type ClasseO3 = ResultadoDe<'O3'>['classes'][number]

const posicaoDoTipo = (tipo: string): number => {
  const i = (TIPOS_CARD as readonly string[]).indexOf(tipo)
  return i === -1 ? TIPOS_CARD.length : i
}

/** Tipos por mais itens; no empate, a ordem fixa do cartão O3 (`TIPOS_CARD`), nunca a de chegada dos dados (A9). */
function tiposOrdenados(o3: ResultadoDe<'O3'>): ClasseO3[] {
  return [...o3.classes].sort(
    (a, b) =>
      b.n - a.n || posicaoDoTipo(a.tipo) - posicaoDoTipo(b.tipo) || a.tipo.localeCompare(b.tipo),
  )
}

/** Tipo predominante da janela: o de mais itens (o mesmo critério da aba padrão do cartão O3). Nunca entre tipos (P1). */
export function tipoPredominante(o3: ResultadoDe<'O3'>): ClasseO3 | undefined {
  return tiposOrdenados(o3)[0]
}

/** Outros tipos com exatamente a mesma contagem do predominante, na ordem do cartão O3 ("empate com Bug"). */
export function tiposEmpatados(o3: ResultadoDe<'O3'>): string[] {
  const [primeiro, ...resto] = tiposOrdenados(o3)
  return primeiro ? resto.filter((c) => c.n === primeiro.n).map((c) => c.tipo) : []
}

/** Título de cada número enquanto não há modelo (carregando e erro) e no modelo pronto: a mesma fonte. */
export const ROTULO_NUMERO: Record<NumeroModelo['id'], string> = {
  p85: 'Prazo seguro de entrega',
  vazao: 'Entregas da última semana completa',
  'acima-p95': 'Itens em andamento há mais tempo que o normal',
  'vencidos-internos': 'Itens atrasados por causa interna',
  s2: `Prioridades em que menos de ${META_SLA_TEXTO} dos chamados cumprem o prazo`,
  s1: 'Prioridades em que os chamados demoram mais que o prazo combinado',
  volume: `Chamados abertos nas últimas ${J}`,
}

const aba = (v: 'diaria' | 'semanal' | 'sustentacao') => `na aba ${ROTULO_VISAO[v]}`

/** Texto de cada link do Resumo: verbo + destino + motivo, sem o código do cartão (CA-8). */
export const LINK_NUMERO: Record<NumeroModelo['id'], string> = {
  p85: `Ver o tempo de entrega por tipo, ${aba('semanal')}`,
  vazao: `Ver as entregas semana a semana, ${aba('semanal')}`,
  'acima-p95': `Ver quais itens estão parados há mais tempo, ${aba('diaria')}`,
  'vencidos-internos': `Ver os itens atrasados, ${aba('semanal')}`,
  s2: `Ver o cumprimento do prazo por prioridade, ${aba('sustentacao')}`,
  s1: `Ver o prazo de resolução por prioridade, ${aba('sustentacao')}`,
  volume: `Ver os chamados abertos por mês, ${aba('sustentacao')}`,
}

/** Texto do link de cada alerta de "Pede atenção" no Resumo: sem o código do cartão (CA-1, CA-8) e distinto do link do número. */
const LINK_ALERTA: Record<string, string> = {
  o2: `Ver os itens mais antigos, ${aba('diaria')}`,
  bloqueados: `Ver os itens bloqueados, ${aba('diaria')}`,
  o1: `Ver os itens em andamento, ${aba('diaria')}`,
  o3: `Ver os prazos por tipo, ${aba('semanal')}`,
  o10: `Ver os itens do backlog, ${aba('semanal')}`,
  o12: `Ver quais itens atrasaram, ${aba('semanal')}`,
  s2: `Ver quais prioridades estão abaixo, ${aba('sustentacao')}`,
  s1: `Ver quais prioridades estão fora do prazo, ${aba('sustentacao')}`,
}

/** Põe nos alertas do Resumo os textos de link e de "mostrar" em linguagem simples. */
export const alertasDoResumo = <T extends { id: string }>(
  itens: readonly T[],
): (T & { rotuloLink?: string; rotuloMostrar: string })[] =>
  itens.map((i) => ({
    ...i,
    ...(LINK_ALERTA[i.id] ? { rotuloLink: LINK_ALERTA[i.id] } : {}),
    rotuloMostrar: TEXTO_RESUMO.mostrarOculto,
  }))

const calculado = (qtd: string) => `${TEXTO_RESUMO.rotuloBase} ${qtd}`

export function numeroP85(o3: ResultadoDe<'O3'>): NumeroModelo {
  const c = tipoPredominante(o3)
  const base: Omit<NumeroModelo, 'valor' | 'base'> = {
    id: 'p85',
    codigo: 'O3',
    cartao: 'o3',
    rotulo: c ? `${ROTULO_NUMERO.p85} · ${c.tipo}` : ROTULO_NUMERO.p85,
    termoTitulo: 'p85',
    unidade: 'dias úteis',
    meta: 'Objetivo do semestre: reduzir este prazo em 20%.',
    link: LINK_NUMERO.p85,
    visao: 'semanal',
  }
  if (!c)
    return {
      ...base,
      valor: null,
      base: `${calculado('0 itens entregues')} nas últimas ${J}.`,
      insuficiente: 'Amostra pequena: 0 itens entregues, sem prazo calculado.',
    }
  const e = c.estatistica
  const empate = tiposEmpatados(o3)
  const frase = `${calculado(`${fmtInteiro(c.n)} ${plural(c.n, 'item entregue', 'itens entregues')}`)} nas últimas ${J}, só do tipo mais frequente (${c.tipo}).${
    empate.length
      ? ` ${empate.join(' e ')} ${empate.length === 1 ? 'tem' : 'têm'} a mesma quantidade.`
      : ''
  }`
  const v = e.valor
  if (v)
    return {
      ...base,
      ...(e.status === 'ok' ? {} : { pequena: avisoPequena(e.n, o3.base.unidade) }),
      valor: fmtNumero(v.p85, 0),
      leitura: `85 de cada 100 itens do tipo ${c.tipo} foram entregues em até ${fmtNumero(v.p85, 0)} dias úteis, contando do início do trabalho à entrega. Quanto menor, melhor.`,
      secundario: `Tempo típico: 50 de cada 100 itens saíram em até ${fmtNumero(v.p50, 0)} dias úteis`,
      base: frase,
    }
  return {
    ...base,
    valor: null,
    base: frase,
    insuficiente: `Amostra pequena: ${fmtInteiro(e.n)} ${e.n === 1 ? 'item entregue' : 'itens entregues'}, sem prazo calculado.`,
  }
}

export function numeroVazao(o4: ResultadoDe<'O4'>): NumeroModelo {
  const ultima = o4.semanas.filter((s) => !s.emAndamento).at(-1)
  const f = o4.faixa
  return {
    id: 'vazao',
    codigo: 'O4',
    cartao: 'o4',
    rotulo: ROTULO_NUMERO.vazao,
    valor: ultima ? fmtInteiro(ultima.itens) : null,
    unidade: plural(ultima?.itens ?? 0, 'item entregue', 'itens entregues'),
    leitura: 'Mostra o ritmo de entrega. Não é meta: serve para ver se o ritmo está estável.',
    ...(ultima ? {} : { insuficiente: TEXTO_RESUMO.semSemanaCompleta }),
    secundario:
      f.status === 'ok'
        ? `Nas últimas ${J}, o ritmo variou de ${fmtInteiro(f.valor.min)} a ${fmtInteiro(f.valor.max)} itens por semana.`
        : `Só ${fmtInteiro(f.n)} ${plural(f.n, 'semana com dados', 'semanas com dados')}: ainda não mostramos a variação.`,
    base: `${calculado(`${fmtInteiro(o4.base.n)} ${plural(o4.base.n, 'item entregue', 'itens entregues')}`)} nas últimas ${J}.`,
    link: LINK_NUMERO.vazao,
    visao: 'semanal',
  }
}

export function numeroAcimaP95(o2: ResultadoDe<'O2'>): NumeroModelo {
  const q = o2.acimaP95
  return {
    id: 'acima-p95',
    codigo: 'O2',
    cartao: 'o2',
    rotulo: ROTULO_NUMERO['acima-p95'],
    termoTitulo: 'acima-p95',
    valor: fmtInteiro(q),
    unidade: plural(q, 'item', 'itens'),
    leitura:
      q === 0
        ? 'Bom: nenhum item em andamento está mais velho que 95 de cada 100 itens parecidos já entregues.'
        : `Atenção: ${fmtInteiro(q)} ${plural(q, 'item em andamento está mais velho', 'itens em andamento estão mais velhos')} que 95 de cada 100 itens parecidos já entregues.`,
    base: `${calculado(`${fmtInteiro(o2.base.n)} ${plural(o2.base.n, 'item em andamento', 'itens em andamento')} hoje`)}.`,
    meta: 'Esperado: nenhum item assim sem um plano de ação.',
    ...(o2.statusMeta === 'sem-referencia' ? {} : { status: o2.statusMeta }),
    link: LINK_NUMERO['acima-p95'],
    visao: 'diaria',
  }
}

export function numeroVencidosInternos(o12: ResultadoDe<'O12'>): NumeroModelo {
  const base: NumeroModelo = {
    id: 'vencidos-internos',
    codigo: 'O12',
    cartao: 'o12',
    rotulo: ROTULO_NUMERO['vencidos-internos'],
    valor: null,
    unidade: '',
    base: `${calculado(`${fmtInteiro(o12.base.n)} ${plural(o12.base.n, 'item', 'itens')} com data prometida`)}.`,
    link: LINK_NUMERO['vencidos-internos'],
    visao: 'semanal',
  }
  // Sem o campo de responsabilidade no quadro (099, CA-O12-3): sem número, sem selo de meta.
  if (o12.vencidosCausaInterna === null)
    return {
      ...base,
      meta: 'Esperado: zero.',
      semDadoReal:
        'O quadro não registra o motivo do atraso, então não conseguimos contar. Quando esse campo for preenchido, o número aparece aqui.',
    }
  return {
    ...base,
    valor: fmtInteiro(o12.vencidosCausaInterna),
    unidade: plural(o12.vencidosCausaInterna, 'item', 'itens'),
    leitura:
      'O esperado é zero: são itens que passaram da data prometida por motivo que está ao alcance do processo.',
    meta: 'Esperado: zero.',
    ...(o12.statusMeta === 'sem-referencia' ? {} : { status: o12.statusMeta }),
  }
}

const NENHUMA = `Nenhuma prioridade chegou a ${MINIMO_AMOSTRA} chamados nas últimas ${J}, o que este número do resumo pede. Os tempos de poucos chamados aparecem no painel de Sustentação, com o aviso de amostra pequena.`

/** S2 pela 11a: entram todas as prioridades com chamado resolvido; as de menos de 20 levam o aviso de amostra pequena. */
const NENHUMA_S2 = `Nenhuma prioridade teve chamado resolvido nas últimas ${J}, então não há número para mostrar.`

/** K-708: o S2 explica a diferença para a base do S4 (fechados sem agente) e os sem primeiro atendimento; zero não escreve nada. */
const explicacaoBaseS2 = (foraSemAtribuicao = 0, semPrimeiroAtendimento = 0): string => {
  const f =
    foraSemAtribuicao > 0
      ? ` ${fmtInteiro(foraSemAtribuicao)} ${plural(foraSemAtribuicao, 'chamado fechado ficou fora desta conta por não ter agente', 'chamados fechados ficaram fora desta conta por não terem agente')}.`
      : ''
  const p =
    semPrimeiroAtendimento > 0
      ? ` ${fmtInteiro(semPrimeiroAtendimento)} ${plural(semPrimeiroAtendimento, 'chamado da base não tem o primeiro atendimento registrado e fica fora da coluna de primeiro atendimento', 'chamados da base não têm o primeiro atendimento registrado e ficam fora da coluna de primeiro atendimento')}.`
      : ''
  return f + p
}

const baseChamadosS2 = (n: number, foraSemAtribuicao?: number, semPrimeiroAtendimento?: number) =>
  `${calculado(`${fmtInteiro(n)} ${plural(n, 'chamado já resolvido', 'chamados já resolvidos')}`)} nas últimas ${J}. Entram todas as prioridades; as de menos de ${MINIMO_AMOSTRA} chamados aparecem com o aviso de amostra pequena.${explicacaoBaseS2(foraSemAtribuicao, semPrimeiroAtendimento)}`

const baseChamados = (n: number) =>
  `${calculado(`${fmtInteiro(n)} ${plural(n, 'chamado já resolvido', 'chamados já resolvidos')}`)} nas últimas ${J}. Neste número entram as prioridades com ${MINIMO_AMOSTRA} chamados ou mais; no painel de Sustentação as de menos chamados aparecem com o aviso de amostra pequena.`

const listaPequenasS2 = (pequenas: { prioridade: string; n: number }[]): string =>
  pequenas
    .map((p) => `${p.prioridade} com ${fmtInteiro(p.n)} ${plural(p.n, 'chamado', 'chamados')}`)
    .join(', ')

const avisoPequenasS2 = (pequenas: { prioridade: string; n: number }[]): string =>
  `Amostra pequena em ${fmtInteiro(pequenas.length)} ${plural(pequenas.length, 'prioridade', 'prioridades')}: ${listaPequenasS2(pequenas)}. O número é calculado, mas com poucos chamados pode mudar muito de um mês para o outro.`

export function numeroS2(s2: ResultadoDe<'S2'>): NumeroModelo {
  const k = contarForaS2(s2.prioridades)
  const m = contarAvaliadasS2(s2.prioridades)
  const pequenas = prioridadesPequenasS2(s2.prioridades)
  return {
    id: 's2',
    codigo: 'S2',
    cartao: 's2',
    rotulo: ROTULO_NUMERO.s2,
    valor: m > 0 ? `${fmtInteiro(k)} de ${fmtInteiro(m)}` : null,
    unidade: `${plural(m, 'prioridade', 'prioridades')} abaixo de ${META_SLA_TEXTO}`,
    termoUnidade: 'sla',
    ...(m > 0
      ? {
          leitura:
            k === 0
              ? `Bom: ${m === 1 ? 'na única prioridade avaliada' : `em todas as ${fmtInteiro(m)} prioridades`}, ${META_SLA_TEXTO} ou mais dos chamados foram atendidos e resolvidos no prazo.`
              : `Atenção: ${m === 1 ? 'na única prioridade avaliada' : `em ${fmtInteiro(k)} de ${fmtInteiro(m)} prioridades`}, menos de ${META_SLA_TEXTO} dos chamados foram atendidos ou resolvidos no prazo.`,
        }
      : {}),
    base: baseChamadosS2(s2.base.n, s2.foraSemAtribuicao, s2.semPrimeiroAtendimento),
    meta: `Esperado: em cada prioridade, pelo menos ${Math.round(META_RAZAO_MIN * 100)} de cada 100 chamados dentro do prazo.`,
    ...(m > 0 && pequenas.length ? { pequena: avisoPequenasS2(pequenas) } : {}),
    ...(m > 0 ? { status: k > 0 ? ('fora' as const) : ('dentro' as const) } : {}),
    ...(m > 0 ? {} : { insuficiente: NENHUMA_S2 }),
    link: LINK_NUMERO.s2,
    visao: 'sustentacao',
  }
}

export function numeroS1(s1: ResultadoDe<'S1'>): NumeroModelo {
  const k = contarForaS1(s1.prioridades)
  const m = contarAvaliadasS1(s1.prioridades)
  return {
    id: 's1',
    codigo: 'S1',
    cartao: 's1',
    rotulo: ROTULO_NUMERO.s1,
    valor: m > 0 ? `${fmtInteiro(k)} de ${fmtInteiro(m)}` : null,
    unidade: `${plural(m, 'prioridade', 'prioridades')} fora do prazo`,
    termoUnidade: 'prazo-combinado',
    ...(m > 0
      ? {
          leitura:
            k === 0
              ? m === 1
                ? 'Bom: na única prioridade avaliada, 50 de cada 100 chamados foram resolvidos dentro do prazo.'
                : `Bom: em nenhuma das ${fmtInteiro(m)} prioridades, 50 de cada 100 chamados demoraram mais que o prazo combinado.`
              : `Atenção: ${m === 1 ? 'na única prioridade avaliada' : `em ${fmtInteiro(k)} de ${fmtInteiro(m)} prioridades`}, 50 de cada 100 chamados demoraram mais que o prazo combinado.`,
        }
      : {}),
    base: baseChamados(s1.base.n),
    meta: 'Esperado: em cada prioridade, 50 de cada 100 chamados são resolvidos dentro do prazo combinado. Quanto menos prioridades fora do prazo, melhor.',
    ...(m > 0 ? { status: k > 0 ? ('fora' as const) : ('dentro' as const) } : {}),
    ...(m > 0 ? {} : { insuficiente: NENHUMA }),
    link: LINK_NUMERO.s1,
    visao: 'sustentacao',
  }
}

const textoUrgentes = (t: Taxa): string =>
  t.status === 'ok'
    ? `${TEXTO_RESUMO.urgentes}: ${fmtPct(t.pct, 0)} (${fmtInteiro(t.k)} de ${fmtInteiro(t.n)})`
    : t.pct !== undefined
      ? `${TEXTO_RESUMO.urgentes}: ${fmtPct(t.pct, 0)} (${fmtInteiro(t.k)} de ${fmtInteiro(t.n)} ${t.n === 1 ? 'chamado' : 'chamados'}, amostra pequena)`
      : `${TEXTO_RESUMO.urgentes}: ${fmtInteiro(t.k)} de ${fmtInteiro(t.n)} (amostra pequena: o percentual ainda não foi calculado)`

export function numeroS3(s3: ResultadoDe<'S3'>): NumeroModelo {
  return {
    id: 'volume',
    codigo: 'S3',
    cartao: 's3',
    rotulo: ROTULO_NUMERO.volume,
    valor: fmtInteiro(s3.janela.total),
    unidade: plural(s3.janela.total, 'chamado aberto', 'chamados abertos'),
    secundario: textoUrgentes(s3.janela.p1p2),
    termoSecundario: 'prioridades-urgentes',
    base: `${calculado(`${fmtInteiro(s3.janela.total)} ${plural(s3.janela.total, 'chamado aberto', 'chamados abertos')} nas últimas ${J}`)}, de qualquer prioridade.`,
    meta: 'Só acompanhar, sem meta de quantidade: o que importa é a parcela de urgentes não crescer. Mais chamados não é bom nem ruim por si só.',
    link: LINK_NUMERO.volume,
    visao: 'sustentacao',
  }
}

/* ---------- Tendência mensal ---------- */

export interface PontoMensal {
  /** AAAA-MM */
  mes: string
  /** `null`: não publicado (poucos itens): marcador vazado, sem linha. */
  valor: number | null
  /** Base do ponto (n da janela, ou o próprio valor nas contagens). */
  n: number | null
  /** Texto do valor para a tabela e a leitura ("14", "2 de 3 avaliadas", "Poucos itens (n=14). Estatística não publicada."). */
  texto: string
  /** Primeiro dia do histórico carregado (AAAA-MM-DD) quando a janela de 12 semanas do mês começa antes dele. */
  janelaIncompleta?: string
  /** Primeiro dia do histórico carregado (AAAA-MM-DD) quando o mês começa antes dele: a contagem não é publicada. */
  contagemParcial?: string
  /** Prioridades do S2 com amostra pequena no mês (11a), em ordem P1 a P5, com o n de chamados de cada uma. */
  amostraPequena?: { prioridade: string; n: number }[]
  /** Rótulo curto do eixo para o ponto sem valor quando o motivo não é janela incompleta nem poucos itens. */
  motivo?: string
}

const MESES_EXTENSO = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]
export const mesPorExtenso = (mes: string): string =>
  MESES_EXTENSO[Number(mes.split('-')[1]) - 1] as string

const semValor = (mes: string, n: number, unidade?: string): PontoMensal => ({
  mes,
  valor: null,
  n,
  texto: poucos(n, unidade),
})

/** Mês de janela incompleta: o contrato traz só a data; a tela não publica estatística nem conta nada (T2.5). */
const janelaIncompleta = (mes: string, historicoDesde: string): PontoMensal => ({
  mes,
  valor: null,
  n: null,
  texto: `Ainda não temos as ${J} completas deste mês: o histórico começa em ${fmtData(historicoDesde)}. Por isso não mostramos este número.`,
  janelaIncompleta: historicoDesde,
})

/** Mês de contagem parcial (P-077-5 = A): o contrato traz o número e a marca; a tela mostra só o motivo. */
const contagemIncompleta = (mes: string, historicoDesde: string): PontoMensal => ({
  mes,
  valor: null,
  n: null,
  texto: `Ainda não temos o mês inteiro: o histórico começa em ${fmtData(historicoDesde)}. Por isso não mostramos a contagem.`,
  contagemParcial: historicoDesde,
  motivo: 'histórico incompleto',
})

/** P85 do tipo escolhido em cada mês (o mesmo tipo do número): estatística por tipo, nunca entre tipos. */
export function serieP85(
  t: ResultadoDe<'TENDENCIA_FLUXO'>,
  tipo: string | undefined,
): PontoMensal[] {
  return t.meses.map((m) => {
    if (m.janelaIncompleta) return janelaIncompleta(m.mes, m.janelaIncompleta.historicoDesde)
    const c = m.p85PorTipo.find((x) => x.tipo === tipo)
    if (!c) return semValor(m.mes, 0, t.base.unidade)
    const e = c.estatistica
    const v = e.valor
    if (v)
      return {
        mes: m.mes,
        valor: v.p85,
        n: e.n,
        texto: `${fmtNumero(v.p85, 0)} dias úteis${e.status === 'ok' ? '' : ` (amostra pequena: ${contagemDaAmostra(e.n, t.base.unidade)})`}`,
      }
    return semValor(m.mes, e.n, t.base.unidade)
  })
}

export const serieConcluidos = (t: ResultadoDe<'TENDENCIA_FLUXO'>): PontoMensal[] =>
  t.meses.map((m) =>
    m.contagemParcial
      ? contagemIncompleta(m.mes, m.contagemParcial.historicoDesde)
      : {
          mes: m.mes,
          valor: m.concluidos,
          n: m.concluidos,
          texto: `${fmtInteiro(m.concluidos)} ${plural(m.concluidos, 'item', 'itens')}`,
        },
  )

/** "k de m prioridades": quantas das prioridades com aderência publicada estão fora do alvo (P2). m = 0: não publicado. */
export function serieSla(t: ResultadoDe<'TENDENCIA_SUST'>): PontoMensal[] {
  return t.meses.map((m) => {
    if (m.janelaIncompleta) return janelaIncompleta(m.mes, m.janelaIncompleta.historicoDesde)
    const k = contarForaS2(m.prioridades)
    const av = contarAvaliadasS2(m.prioridades)
    const pequenas = prioridadesPequenasS2(m.prioridades)
    if (av === 0)
      return {
        mes: m.mes,
        valor: null,
        n: 0,
        motivo: 'sem prioridade avaliada',
        texto:
          'Nenhuma prioridade teve chamado resolvido neste mês, então não há número para mostrar.',
      }
    return {
      mes: m.mes,
      valor: k,
      n: av,
      texto: `${fmtInteiro(k)} de ${fmtInteiro(av)} ${plural(av, 'prioridade', 'prioridades')}${pequenas.length ? ` (amostra pequena em ${fmtInteiro(pequenas.length)})` : ''}`,
      ...(pequenas.length ? { amostraPequena: pequenas } : {}),
    }
  })
}

export const serieVolume = (t: ResultadoDe<'TENDENCIA_SUST'>): PontoMensal[] =>
  t.meses.map((m) =>
    m.contagemParcial
      ? contagemIncompleta(m.mes, m.contagemParcial.historicoDesde)
      : {
          mes: m.mes,
          valor: m.volume,
          n: m.volume,
          texto: `${fmtInteiro(m.volume)} ${plural(m.volume, 'chamado', 'chamados')}`,
        },
  )

/** Frase da série de SLA: diz o que foi contado (abaixo da meta), para "2 de 5" não ser lido como "2 estão bem". */
export function fraseDaSerieSla(pontos: readonly PontoMensal[]): string {
  const ultimo = pontos.at(-1)
  if (!ultimo) return ''
  const mes = mesPorExtenso(ultimo.mes)
  if (ultimo.janelaIncompleta)
    return `Em ${mes}, ${ultimo.texto.charAt(0).toLowerCase()}${ultimo.texto.slice(1)}`
  if (ultimo.valor === null) return `Em ${mes}: ${ultimo.texto}`
  if (!ultimo.n) return `Em ${mes}: nenhuma prioridade avaliada.`
  const base = `Em ${mes}: ${fmtInteiro(ultimo.valor)} de ${fmtInteiro(ultimo.n)} ${plural(ultimo.n, 'prioridade', 'prioridades')} ${ultimo.valor === 1 ? 'ficou' : 'ficaram'} com menos de ${META_SLA_TEXTO} dos chamados no prazo.`
  const pequenas = ultimo.amostraPequena
  if (!pequenas?.length) return base
  const lista = pequenas
    .map((p) => `${p.prioridade} com ${fmtInteiro(p.n)} ${plural(p.n, 'chamado', 'chamados')}`)
    .join(', ')
  return `${base} Amostra pequena em ${fmtInteiro(pequenas.length)} delas: ${lista}. O número é calculado, mas com poucos chamados pode mudar muito de um mês para o outro.`
}

/** Frase de leitura, sem adjetivos: "Em setembro: 14 dias úteis, 2 a menos que em agosto." */
export function fraseDaSerie(pontos: readonly PontoMensal[], comparar: boolean): string {
  const ultimo = pontos.at(-1)
  if (!ultimo) return ''
  const antes = pontos.at(-2)
  const mes = mesPorExtenso(ultimo.mes)
  if (ultimo.valor === null) return `Em ${mes}: ${ultimo.texto}`
  if (!comparar || !antes || antes.valor === null) return `Em ${mes}: ${ultimo.texto}.`
  // A diferença sai dos valores como aparecem na tela (arredondados), para a frase bater com os números.
  const d = Math.round(ultimo.valor) - Math.round(antes.valor)
  const cmp =
    d === 0
      ? `igual a ${mesPorExtenso(antes.mes)}`
      : `${fmtNumero(Math.abs(d), 0)} a ${d < 0 ? 'menos' : 'mais'} que em ${mesPorExtenso(antes.mes)}`
  return `Em ${mes}: ${ultimo.texto}, ${cmp}.`
}

/** Mudanças de critério da série e da janela, sem repetir a mesma (T2.6). */
export function marcacoesUnicas(c: {
  serie: readonly MarcacaoCriterio[]
  janela: readonly MarcacaoCriterio[]
}): MarcacaoCriterio[] {
  return [...new Map([...c.serie, ...c.janela].map((m) => [m.id, m])).values()]
}
