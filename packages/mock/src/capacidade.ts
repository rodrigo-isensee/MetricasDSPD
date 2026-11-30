import {
  CATEGORIA_CAPACIDADE,
  CATEGORIA_NAO_CLASSIFICADO,
  CATEGORIA_SUSTENTACAO,
  CATEGORIAS_CAPACIDADE,
  type CategoriaCapacidade,
  type RespostaCapacidade,
} from '@metricas-dspd/contratos'
import type { ConfigMock } from './config'

/**
 * Fixture da aba Capacidade do Tático (pedido 119, L8 e volta única L8v, K-904), dados FICTÍCIOS no contrato
 * `RespostaCapacidade` v1. Função pura de `config` (só `hoje`): sem PRNG e sem tocar a base de BusinessMap e Acelerato, logo os
 * hashes da base congelada não mudam. O mês escolhido é o último mês fechado antes de `hoje`; as datas seguem o `hoje`, os
 * valores do cenário são fixos e exercitam cada regra: as 9 categorias e o `nao-classificado`, base incompleta (2 meses),
 * amostra pequena (pessoa com 12 dias úteis, indicador com 5 itens, Obrigação legal com 6), horas extras, ausência, horas fora
 * da vigência (4b), cobertura de 100% pelo teto diário, indicador sem fonte (`semDado`, P10), a Sustentação sem horas do
 * BusinessMap (decisão de 29/11 às 10:21, que troca a Q-A = a: fora da distribuição e da série, linha do Placar com `pct` nulo,
 * C1 e C2 `sem-dado`), os indicadores do Acelerato nas linhas do Placar (`linhaPlacar`), a leitura e os cruzamentos. `gerarCapacidadeMock` traz TODOS os opcionais preenchidos (o front trabalha sobre ela);
 * `gerarCapacidadeMockSemOpcionais` é a mesma resposta sem eles (estado "sem dado ainda"). Os nomes são inventados e valem só
 * nesta fixture.
 */

const JORNADA = 31680 // 8 h 48 min, em segundos (versão de critério da capacidade)

/** Categorias de horas do BusinessMap, na ordem de exibição da lista do contrato; a Sustentação (sem horas) fica de fora. */
const CATEGORIAS = CATEGORIAS_CAPACIDADE.filter(
  (c): c is Exclude<CategoriaCapacidade, typeof CATEGORIA_SUSTENTACAO> =>
    c !== CATEGORIA_SUSTENTACAO,
)
type Categoria = Exclude<CategoriaCapacidade, typeof CATEGORIA_SUSTENTACAO>

/** Horas e apontamentos por categoria, dois meses de base e o mês escolhido (mesma ordem de `CATEGORIAS`). */
const SEGUNDOS = {
  base2: [946395, 460408, 326122, 147075, 48000, 40000, 70000, 110000, 90000],
  base1: [975709, 487855, 314538, 166898, 50000, 60000, 69000, 105000, 75000],
  mes: [911410, 520805, 312483, 195302, 68000, 42000, 74000, 106000, 67920],
} as const
const APONTAMENTOS = {
  base2: [105, 55, 38, 20, 7, 5, 9, 13, 12],
  base1: [112, 57, 35, 22, 8, 6, 9, 12, 10],
  mes: [110, 60, 34, 24, 8, 6, 9, 12, 9],
} as const

/** Movimento do esforço de cada categoria contra a base (o teste confere com a biblioteca). */
const MOVIMENTOS = [
  'queda',
  'alta',
  'queda',
  'alta',
  'alta',
  'estavel',
  'estavel',
  'estavel',
  'queda',
] as const

/**
 * Grupos de categoria (P3): índices em `CATEGORIAS`; o cartão "Evolução e adequação" lê o primeiro. O grupo `sustentacao` não tem
 * categoria de horas (índices vazios): sai com `pct`, `basePct` e `variacaoPp` nulos (K-919).
 */
const GRUPOS = [
  ['evolucao-adequacao', [0, 1, 2, 3]],
  ['sustentacao', []],
  ['consultoria-discovery', [4, 5]],
  ['capacitacao-administrativo', [6, 7]],
] as const

/** Horas de projeto (PPM) das 4 finalidades na governança (G5): o resto vai só no total da linha. */
const PROJETO_PPM = [520000, 180000, 90000, 60000] as const

const soma = (xs: readonly number[]): number => xs.reduce((s, x) => s + x, 0)
const umaCasa = (n: number): number => Math.round(n * 10) / 10

/** Mês AAAA-MM `k` meses antes do mês de `iso`; sem desvio (aritmética de meses corridos). */
function mesDeslocado(iso: string, k: number): string {
  const t = Number(iso.slice(0, 4)) * 12 + (Number(iso.slice(5, 7)) - 1) - k
  return `${String(Math.floor(t / 12))}-${String((t % 12) + 1).padStart(2, '0')}`
}
const ultimoDia = (mes: string): string =>
  `${mes}-${String(new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0)).getUTCDate())}`

/** Percentual de uma categoria no mês (todos os meses do cenário têm 20 apontamentos ou mais). */
const pctDe = (tabela: readonly number[], i: number): number =>
  ((tabela[i] as number) / soma(tabela)) * 100

/** Participação de um grupo: soma das categorias no mesmo denominador (a biblioteca T2.5 faz isto na rota). */
const pctGrupo = (tabela: readonly number[], indices: readonly number[]): number =>
  soma(indices.map((i) => pctDe(tabela, i)))

/**
 * Totais de capacidade de um conjunto de pessoas-dia: o `disponível`, as trabalhadas e os percentuais refeitos sobre as somas.
 * A cobertura leva o teto de 8 h 48 min por dia útil e só dias úteis: apontadas sem as extras e sem as horas fora da vigência.
 */
function totais(
  nominal: number,
  apontadas: number,
  extras: number,
  ausencia: number,
  dias: number,
  fora: number,
) {
  const paraCobertura = apontadas - extras - fora
  return {
    nominal,
    apontadas,
    extras,
    ausencia,
    disponivel: nominal - ausencia,
    trabalhadas: nominal - ausencia + extras,
    apontadasForaDaVigencia: fora,
    disponibilidadePct: ((nominal - ausencia) / nominal) * 100,
    indisponibilidadePct: (ausencia / nominal) * 100,
    coberturaPct: (paraCobertura / nominal) * 100,
    apontadasParaCobertura: paraCobertura,
    diasNominais: dias,
    amostraPequena: dias < 20,
  }
}

const PESSOAS = [
  // nome, dias nominais, apontadas, extras, ausência (segundos), horas fora da vigência (4b)
  ['Ana Exemplo', 21, 700000, 27520, 0, 7200],
  ['Bruno Exemplo', 21, 600000, 0, 65280, 0],
  ['Carla Exemplo', 12, 396000, 15840, 0, 0],
  ['Davi Exemplo', 21, 601920, 0, 63360, 0],
] as const

const comAviso = (n: number): string => `Amostra pequena: ${String(n)} itens (menos de 20)`

const FRASES = {
  amostraPequena: 'Amostra pequena: sem leitura automática',
  queda: 'Eficiência: menos horas, resultado melhor',
  altaPior: 'Atenção: mais horas e resultado pior',
  misto: 'Sinais mistos: investigar indicador a indicador',
  estavelMelhor: 'Mesmo esforço, resultado melhor',
  // frase da biblioteca para a linha sem base (a frase `semHoras` da Sustentação entra na BK2b)
  semBase: 'Sem linha de base suficiente',
} as const

type Unidade = 'pct' | 'numero' | 'reais' | 'dias' | 'horas'

const semDado = <O extends 'businessmap' | 'acelerato'>(
  id: string,
  rotulo: string,
  unidade: Unidade,
  origem: O,
) => ({
  id,
  rotulo,
  unidade,
  origem,
  semDado: true as const,
  atual: null,
  base: null,
  situacao: null,
  amostraPequena: false as const,
  aviso: null,
})

const comDado = <O extends 'businessmap' | 'acelerato'>(
  id: string,
  rotulo: string,
  unidade: Unidade,
  origem: O,
  atual: number,
  base: number,
  situacao: 'melhor' | 'estavel' | 'pior' | 'contexto',
  n: number,
) => ({
  id,
  rotulo,
  unidade,
  origem,
  semDado: false as const,
  atual,
  base,
  situacao,
  amostraPequena: n < 20,
  aviso: n < 20 ? comAviso(n) : null,
})

export function gerarCapacidadeMock(config: Pick<ConfigMock, 'hoje'>): RespostaCapacidade {
  const mes = mesDeslocado(config.hoje, 1)
  const base2 = mesDeslocado(mes, 2)
  const base1 = mesDeslocado(mes, 1)
  const horaDaColeta = config.hoje

  // por pessoa: os cinco números em segundos e os quatro campos novos (F = B, G10: a amostra conta dias úteis)
  const pessoas = PESSOAS.map(([nome, dias, apontadas, extras, ausencia, fora]) => {
    const nominal = dias * JORNADA
    const paraCobertura = apontadas - extras - fora
    return {
      nome,
      totais: {
        nominal,
        apontadas,
        extras,
        ausencia,
        disponivel: nominal - ausencia,
        disponibilidadePct: ((nominal - ausencia) / nominal) * 100,
        coberturaPct: (paraCobertura / nominal) * 100,
        diasNominais: dias,
        amostraPequena: dias < 20,
      },
    }
  })
  const total = totais(
    soma(PESSOAS.map((p) => p[1] * JORNADA)),
    soma(PESSOAS.map((p) => p[2])),
    soma(PESSOAS.map((p) => p[3])),
    soma(PESSOAS.map((p) => p[4])),
    soma(PESSOAS.map((p) => p[1])),
    soma(PESSOAS.map((p) => p[5])),
  )

  // linha de base da capacidade: mesma janela e mesma regra do investimento (P1)
  const baseCap = {
    trabalhadas: 2260000,
    disponibilidadePct: 94.1,
    indisponibilidadePct: 5.9,
    coberturaPct: 93.2,
  }

  // ponto da série: só a participação do mês; a base e a variação ficam `null` (a base é do mês escolhido)
  const gruposDoPonto = (tabela: readonly number[]) =>
    GRUPOS.map(([id, indices]) => ({
      id,
      pct: indices.length === 0 ? null : pctGrupo(tabela, indices),
      basePct: null,
      variacaoPp: null,
      amostraPequena: false,
    }))
  // a base do mês escolhido é a média dos dois meses anteriores, como em cada categoria
  const gruposDoMes = GRUPOS.map(([id, indices]) => {
    if (indices.length === 0)
      return { id, pct: null, basePct: null, variacaoPp: null, amostraPequena: false }
    const pct = pctGrupo(SEGUNDOS.mes, indices)
    const basePct = (pctGrupo(SEGUNDOS.base2, indices) + pctGrupo(SEGUNDOS.base1, indices)) / 2
    return { id, pct, basePct, variacaoPp: umaCasa(pct - basePct), amostraPequena: false }
  })

  const serieDe = (
    m: string,
    tabela: readonly number[],
    ap: readonly number[],
    parcial: boolean,
  ) => ({
    mes: m,
    parcial,
    segundos: soma(tabela),
    apontamentos: soma(ap),
    amostraPequena: false,
    grupos: gruposDoPonto(tabela),
    categorias: CATEGORIAS.map((categoria, i) => ({
      categoria,
      segundos: tabela[i] as number,
      pct: pctDe(tabela, i),
      amostraPequena: false,
    })),
  })

  const categorias = CATEGORIAS.map((categoria: Categoria, i) => {
    const pct = pctDe(SEGUNDOS.mes, i)
    const basePct = (pctDe(SEGUNDOS.base2, i) + pctDe(SEGUNDOS.base1, i)) / 2
    return {
      categoria,
      segundos: SEGUNDOS.mes[i] as number,
      apontamentos: APONTAMENTOS.mes[i] as number,
      participacao: { status: 'ok' as const, n: soma(APONTAMENTOS.mes), pct },
      pct,
      amostraPequena: false,
      baseAmostraPequena: false,
      basePct,
      variacaoPp: umaCasa(pct - basePct),
      movimento: MOVIMENTOS[i] as (typeof MOVIMENTOS)[number],
    }
  })

  const categoriaDe = (c: Categoria) =>
    categorias[CATEGORIAS.indexOf(c)] as (typeof categorias)[number]
  const linha = (c: Exclude<Categoria, typeof CATEGORIA_NAO_CLASSIFICADO>) => ({
    categoria: c,
    pct: categoriaDe(c).pct,
    variacaoPp: categoriaDe(c).variacaoPp,
    movimento: categoriaDe(c).movimento,
  })

  // governança x finalidade (G5): projeto só nas 4 finalidades, categoria própria nas demais, o total é o da distribuição
  const governanca = {
    colunaUnidesk: { semDado: true as const },
    // horas das finalidades fora de projeto: soma de total - projetoPpm nas 4 finalidades (G11 = A)
    semProjetoSegundos: soma(PROJETO_PPM.map((p, i) => (SEGUNDOS.mes[i] as number) - p)),
    linhas: CATEGORIAS.map((categoria, i) => {
      const segundos = SEGUNDOS.mes[i] as number
      if (categoria === CATEGORIA_NAO_CLASSIFICADO)
        return { categoria, projetoPpm: null, categoriaPropria: null, total: segundos }
      if (i < PROJETO_PPM.length)
        return {
          categoria,
          projetoPpm: PROJETO_PPM[i] as number,
          categoriaPropria: null,
          total: segundos,
        }
      return { categoria, projetoPpm: null, categoriaPropria: segundos, total: segundos }
    }),
    // prova real (GV-0b): projetos do quadro 35 com horas no mês, em ordem por id; limite de 100 h; fora de qualquer soma
    provaReal: {
      limiteSegundos: 360000,
      projetos: [
        { cardId: '1001', segundosMes: 72000, segundosAcumulados: 288000, abaixoDoLimite: true },
        { cardId: '1002', segundosMes: 36000, segundosAcumulados: 360000, abaixoDoLimite: false },
        { cardId: '1003', segundosMes: 54000, segundosAcumulados: 900000, abaixoDoLimite: false },
      ],
    },
  }

  const janelaPercentis = {
    inicio: `${mesDeslocado(mes, 2)}-01`,
    fim: ultimoDia(mes),
    unidade: 'semanas' as const,
    quantidade: 12,
  }
  const estatisticaJanela = { inicio: janelaPercentis.inicio, fim: janelaPercentis.fim }

  return {
    versaoContrato: 1,
    periodo: { de: `${mes}-01`, ate: ultimoDia(mes) },
    mes,
    recorte: { equipe: 'todas' },
    criterios: [
      {
        id: 'criterio-2026-11-28-capacidade-lista-do-rh',
        data: '2026-11-28',
        descricao: 'Capacidade pela lista do RH: dias úteis ativos x 8 h 48 min (fixture do mock)',
      },
      {
        id: 'criterio-2026-11-28-placar-limiares-v1',
        data: '2026-11-28',
        descricao: 'Limiares e frases do Placar esforço x resultado (fixture do mock)',
      },
    ],
    businessmap: {
      frescor: { selo: 'atual', ultimaColetaOk: horaDaColeta },
      investimento: {
        mes,
        parcial: false,
        mesesBase: 2,
        mesesDaBase: [
          { mes: base1, parcial: false },
          { mes: base2, parcial: false },
        ],
        baseIncompleta: true,
        total: { segundos: soma(SEGUNDOS.mes), apontamentos: soma(APONTAMENTOS.mes) },
        categorias,
        grupos: gruposDoMes,
        governanca,
        serie: [
          serieDe(base2, SEGUNDOS.base2, APONTAMENTOS.base2, false),
          serieDe(base1, SEGUNDOS.base1, APONTAMENTOS.base1, false),
          serieDe(mes, SEGUNDOS.mes, APONTAMENTOS.mes, false),
        ],
      },
      placar: {
        mes,
        mesesBase: 2,
        baseIncompleta: true,
        linhas: [
          {
            ...linha(CATEGORIA_CAPACIDADE.evolucaoNegocio),
            indicadores: [
              comDado('entregas', 'Entregas', 'numero', 'businessmap', 14, 12, 'melhor', 28),
              comDado(
                'ciclo-mediana',
                'Ciclo, mediana (dias úteis)',
                'dias',
                'businessmap',
                5,
                6,
                'melhor',
                28,
              ),
              comDado(
                'prazos-cumpridos',
                'Prazos cumpridos',
                'pct',
                'businessmap',
                85,
                82,
                'melhor',
                28,
              ),
            ],
          },
          {
            ...linha(CATEGORIA_CAPACIDADE.saudeTecnologica),
            indicadores: [
              comDado(
                'estoque-divida',
                'Dívida técnica aberta',
                'numero',
                'businessmap',
                8,
                6,
                'pior',
                40,
              ),
            ],
          },
          {
            ...linha(CATEGORIA_CAPACIDADE.eficienciaEngenharia),
            indicadores: [
              comDado('retrabalho', 'Retrabalho', 'pct', 'businessmap', 12, 10, 'pior', 34),
              comDado(
                'custo-por-entrega',
                'Custo por entrega',
                'reais',
                'businessmap',
                4200,
                4500,
                'melhor',
                34,
              ),
              semDado('custo-por-faixa', 'Custo por faixa de tamanho', 'reais', 'businessmap'),
            ],
          },
          {
            ...linha(CATEGORIA_CAPACIDADE.regulatorio),
            indicadores: [
              comDado(
                'prazos-cumpridos',
                'Prazos cumpridos',
                'pct',
                'businessmap',
                80,
                90,
                'pior',
                5,
              ),
            ],
          },
          {
            // sem horas do BusinessMap: nunca 0%, e o esforço não se mede (os indicadores do Acelerato vêm em `acelerato`)
            categoria: CATEGORIA_SUSTENTACAO,
            pct: null,
            variacaoPp: null,
            movimento: 'sem-base' as const,
            indicadores: [],
          },
          {
            ...linha(CATEGORIA_CAPACIDADE.consultoria),
            indicadores: [
              semDado('hipoteses-testadas', 'Hipóteses testadas', 'numero', 'businessmap'),
            ],
          },
          {
            ...linha(CATEGORIA_CAPACIDADE.discovery),
            indicadores: [semDado('descartadas-cedo', 'Descartadas cedo', 'pct', 'businessmap')],
          },
          {
            ...linha(CATEGORIA_CAPACIDADE.capacitacao),
            indicadores: [
              semDado('avaliacoes-com-evolucao', 'Avaliações com evolução', 'pct', 'businessmap'),
            ],
          },
          {
            ...linha(CATEGORIA_CAPACIDADE.administrativo),
            indicadores: [
              comDado(
                'custo-administrativo',
                'Custo administrativo',
                'reais',
                'businessmap',
                38000,
                41000,
                'melhor',
                40,
              ),
            ],
          },
        ],
      },
      indicadores: {
        janela: { inicio: janelaPercentis.inicio, fim: janelaPercentis.fim },
        categorias: [
          {
            categoria: CATEGORIA_CAPACIDADE.evolucaoNegocio,
            entregas: { itens: 28 },
            prazos: { acordos: 22, vencidos: 3 },
            n: 28,
            amostraPequena: false,
            aviso: null,
            ciclo: { p50: 5, p85: 9, p95: 13 },
            estoqueDividaTecnica: 11,
          },
          {
            categoria: CATEGORIA_CAPACIDADE.regulatorio,
            entregas: { itens: 6 },
            prazos: { acordos: 5, vencidos: 1 },
            n: 6,
            amostraPequena: true,
            aviso: comAviso(6),
            ciclo: { p50: 4, p85: 7, p95: 9 },
            estoqueDividaTecnica: 2,
          },
          {
            categoria: CATEGORIA_CAPACIDADE.administrativo,
            entregas: { itens: 0 },
            prazos: { acordos: 0, vencidos: 0 },
            n: 0,
            amostraPequena: false,
            aviso: null,
            ciclo: null,
            estoqueDividaTecnica: 0,
          },
        ],
        regulatorioNoPrazo: { acordos: 5, noPrazo: 4 },
        obrigacaoLegal: {
          n: 3,
          total: 6,
          pct: null,
          amostraPequena: true,
          aviso: comAviso(6),
          pctAmostraPequena: { n: 6, valor: 50 },
        },
      },
      capacidade: {
        jornadaSegundos: JORNADA,
        nomesReais: true,
        tetoApontadasPorDiaSegundos: JORNADA,
        pessoas,
        total,
        base: {
          mesesBase: 2,
          mesesDaBase: [
            { mes: base1, parcial: false },
            { mes: base2, parcial: false },
          ],
          baseIncompleta: true,
          trabalhadas: baseCap.trabalhadas,
          disponibilidadePct: baseCap.disponibilidadePct,
          indisponibilidadePct: baseCap.indisponibilidadePct,
          coberturaPct: baseCap.coberturaPct,
          variacao: {
            trabalhadas: total.trabalhadas - baseCap.trabalhadas,
            disponibilidadePp: umaCasa(total.disponibilidadePct - baseCap.disponibilidadePct),
            indisponibilidadePp: umaCasa(total.indisponibilidadePct - baseCap.indisponibilidadePct),
            coberturaPp: umaCasa(total.coberturaPct - baseCap.coberturaPct),
          },
          amostraPequena: false,
        },
        serie: [
          {
            mes: base2,
            parcial: false,
            disponibilidadePct: 93.8,
            coberturaPct: 91.9,
            diasNominais: 70,
            amostraPequena: false,
          },
          {
            mes: base1,
            parcial: false,
            disponibilidadePct: 94.4,
            coberturaPct: 94.5,
            diasNominais: 72,
            amostraPequena: false,
          },
          {
            mes,
            parcial: false,
            disponibilidadePct: total.disponibilidadePct,
            coberturaPct: total.coberturaPct,
            diasNominais: total.diasNominais,
            amostraPequena: false,
          },
        ],
      },
      custo: { valorHoraReais: 140, vigenteDesde: '2026-11-13' },
    },
    acelerato: {
      frescor: { selo: 'atual', ultimaColetaOk: horaDaColeta },
      escopo: 'departamento',
      incidentesDoMes: { mes, emAndamento: false, n: 24 },
      mttr: {
        base: { n: 31, unidade: 'chamados', janela: janelaPercentis },
        criterios: { serie: [], janela: [] },
        janelaPercentis,
        prioridades: [
          {
            prioridade: 'P1',
            restauracao: {
              alvoHoras: 8,
              unidade: 'util',
              exibirEm: 'h',
              n: 22,
              estatistica: {
                status: 'ok',
                n: 22,
                valor: { p50: 3.5, p85: 6, p95: 9, media: 4.1 },
                janela: estatisticaJanela,
              },
              razaoMediana: 0.44,
              razaoP85: 0.75,
              statusMeta: 'dentro',
            },
          },
          {
            prioridade: 'P2',
            restauracao: {
              alvoHoras: 24,
              unidade: 'util',
              exibirEm: 'h',
              n: 9,
              estatistica: {
                status: 'insuficiente',
                n: 9,
                minimo: 20,
                valor: { p50: 10, p85: 20, p95: 26, media: 12 },
                janela: estatisticaJanela,
              },
              razaoMediana: 0.42,
              razaoP85: 0.83,
              statusMeta: 'sem-referencia',
              statusMetaAmostraPequena: { n: 9, valor: 'dentro' },
            },
          },
        ],
      },
      reincidencia: {
        base: { n: 24, unidade: 'incidentes', janela: janelaPercentis },
        criterios: { serie: [], janela: [] },
        metaMaxPct: 10,
        campoDisponivel: true,
        cobertura: { n: 22, total: 24 },
        semResposta: 2,
        total: { status: 'ok', k: 2, n: 22, pct: (2 / 22) * 100 },
        statusMeta: 'dentro',
      },
      indicadores: [
        {
          ...comDado(
            'incidentes-mes',
            'Incidentes do mês',
            'numero',
            'acelerato',
            24,
            19,
            'pior',
            24,
          ),
          linhaPlacar: CATEGORIA_CAPACIDADE.saudeTecnologica,
        },
        {
          ...comDado(
            'incidentes-contexto',
            'Incidentes do mês (contexto)',
            'numero',
            'acelerato',
            24,
            19,
            'contexto',
            24,
          ),
          linhaPlacar: CATEGORIA_SUSTENTACAO,
        },
        {
          ...comDado('mttr-p1', 'MTTR P1 (horas)', 'horas', 'acelerato', 3.5, 4.2, 'melhor', 22),
          linhaPlacar: CATEGORIA_SUSTENTACAO,
        },
        {
          ...comDado('mttr-p2', 'MTTR P2 (horas)', 'horas', 'acelerato', 10, 10.2, 'estavel', 9),
          linhaPlacar: CATEGORIA_SUSTENTACAO,
        },
        {
          ...comDado('reincidencia', 'Reincidência', 'pct', 'acelerato', 8, 6, 'pior', 22),
          linhaPlacar: CATEGORIA_SUSTENTACAO,
        },
      ],
    },
    leitura: {
      linhas: [
        {
          categoria: CATEGORIA_CAPACIDADE.evolucaoNegocio,
          frase: FRASES.queda,
          indicadoresAcelerato: [],
        },
        {
          categoria: CATEGORIA_CAPACIDADE.saudeTecnologica,
          frase: FRASES.altaPior,
          indicadoresAcelerato: ['incidentes-mes'],
        },
        {
          categoria: CATEGORIA_CAPACIDADE.eficienciaEngenharia,
          frase: FRASES.misto,
          indicadoresAcelerato: [],
        },
        {
          categoria: CATEGORIA_CAPACIDADE.regulatorio,
          frase: FRASES.amostraPequena,
          indicadoresAcelerato: [],
        },
        {
          categoria: CATEGORIA_SUSTENTACAO,
          frase: FRASES.semBase,
          indicadoresAcelerato: ['incidentes-contexto', 'mttr-p1', 'mttr-p2', 'reincidencia'],
        },
        { categoria: CATEGORIA_CAPACIDADE.consultoria, frase: null, indicadoresAcelerato: [] },
        { categoria: CATEGORIA_CAPACIDADE.discovery, frase: null, indicadoresAcelerato: [] },
        { categoria: CATEGORIA_CAPACIDADE.capacitacao, frase: null, indicadoresAcelerato: [] },
        {
          categoria: CATEGORIA_CAPACIDADE.administrativo,
          frase: FRASES.estavelMelhor,
          indicadoresAcelerato: [],
        },
      ],
    },
    cruzamentos: [
      {
        id: 'sustentacao-incidentes-alta',
        categoria: CATEGORIA_SUSTENTACAO,
        indicador: { bloco: 'acelerato', id: 'incidentes-contexto' },
        estado: 'sem-dado',
      },
      {
        id: 'sustentacao-incidentes-estaveis',
        categoria: CATEGORIA_SUSTENTACAO,
        indicador: { bloco: 'acelerato', id: 'incidentes-contexto' },
        estado: 'sem-dado',
      },
      {
        id: 'saude-incidentes-queda',
        categoria: CATEGORIA_CAPACIDADE.saudeTecnologica,
        indicador: { bloco: 'acelerato', id: 'incidentes-mes' },
        estado: 'nao-observado',
      },
      {
        id: 'capacitacao-sem-evolucao',
        categoria: CATEGORIA_CAPACIDADE.capacitacao,
        indicador: { bloco: 'businessmap', id: 'avaliacoes-com-evolucao' },
        estado: 'sem-dado',
      },
      {
        id: 'administrativo-sem-melhora',
        categoria: CATEGORIA_CAPACIDADE.administrativo,
        indicador: { bloco: 'businessmap', id: 'prazos-cumpridos' },
        estado: 'sem-base',
      },
      {
        id: 'consultoria-alta',
        categoria: CATEGORIA_CAPACIDADE.consultoria,
        indicador: null,
        estado: 'presente',
      },
      {
        id: 'discovery-alta',
        categoria: CATEGORIA_CAPACIDADE.discovery,
        indicador: null,
        estado: 'nao-observado',
      },
    ],
  }
}

/**
 * A mesma resposta sem nenhum campo opcional do L8v (`base`, `serie`, `grupos`, `cruzamentos`, `custo`, `governanca`): é o que o
 * L9 devolve antes do L9b, e o estado "sem dado ainda" do front.
 */
export function gerarCapacidadeMockSemOpcionais(
  config: Pick<ConfigMock, 'hoje'>,
): RespostaCapacidade {
  const r = gerarCapacidadeMock(config)
  delete r.cruzamentos
  delete r.businessmap.custo
  delete r.businessmap.investimento.grupos
  delete r.businessmap.investimento.governanca
  for (const p of r.businessmap.investimento.serie) delete p.grupos
  delete r.businessmap.capacidade.base
  delete r.businessmap.capacidade.serie
  return r
}

/** Entrada do mock para a conferência com a biblioteca (os mesmos números do cenário, sem pessoa). */
export const CENARIO_CAPACIDADE_MOCK = {
  CATEGORIAS,
  SEGUNDOS,
  APONTAMENTOS,
  PESSOAS,
  JORNADA,
  GRUPOS,
} as const
