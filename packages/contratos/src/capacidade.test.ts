import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import {
  BLOCO_ACELERATO,
  BLOCO_BUSINESSMAP,
  CATEGORIA_NAO_CLASSIFICADO,
  CATEGORIAS_SEM_HORAS_BUSINESSMAP,
  CATEGORIA_SUSTENTACAO,
  CATEGORIAS_CAPACIDADE,
  LINHA_DO_INDICADOR_CRUZAMENTO,
  categoriaCapacidadeSchema,
  VERSAO_CONTRATO_CAPACIDADE,
  indicadorPlacarSchema,
  respostaApontamentoSchema,
  respostaCapacidadeSchema,
  respostaRegularidadeSchema,
  type CategoriaCapacidade,
  totaisPessoaCapacidadeSchema,
  type RespostaCapacidade,
} from '.'
import { respostaCapacidadeLeitura } from './validacao'

const tot = (
  nominal: number,
  apontadas: number,
  extras: number,
  ausencia: number,
  dias: number,
  fora = 0,
) => {
  // cobertura: apontadas sem as extras e sem as horas fora da vigência (teto de 8 h 48 por dia útil, 06:43)
  const paraCobertura = apontadas - extras - fora
  return {
    nominal,
    apontadas,
    extras,
    ausencia,
    disponivel: nominal - ausencia,
    trabalhadas: nominal - ausencia + extras,
    apontadasForaDaVigencia: fora,
    disponibilidadePct: nominal === 0 ? null : ((nominal - ausencia) / nominal) * 100,
    indisponibilidadePct: nominal === 0 ? null : (ausencia / nominal) * 100,
    coberturaPct: nominal === 0 ? null : (paraCobertura / nominal) * 100,
    apontadasParaCobertura: paraCobertura,
    diasNominais: dias,
    amostraPequena: dias >= 1 && dias < 20,
  }
}

/** Por pessoa (F = B, G10): os cinco números em segundos mais os quatro campos novos; a amostra conta dias úteis. */
const dePessoa = (t: ReturnType<typeof tot>) => ({
  nominal: t.nominal,
  apontadas: t.apontadas,
  extras: t.extras,
  ausencia: t.ausencia,
  disponivel: t.disponivel,
  disponibilidadePct: t.disponibilidadePct,
  coberturaPct: t.coberturaPct,
  diasNominais: t.diasNominais,
  amostraPequena: t.amostraPequena,
})

const restauracao = {
  alvoHoras: 8,
  unidade: 'util',
  exibirEm: 'h',
  n: 25,
  estatistica: {
    status: 'ok',
    n: 25,
    valor: { p50: 3, p85: 6, p95: 9, media: 4 },
    janela: { inicio: '2026-09-07', fim: '2026-11-29' },
  },
  razaoMediana: 0.4,
  razaoP85: 0.75,
  statusMeta: 'dentro',
}

const grupos = () => [
  { id: 'evolucao-adequacao', pct: 75, basePct: null, variacaoPp: null, amostraPequena: true },
  { id: 'sustentacao', pct: 25, basePct: 20, variacaoPp: 5, amostraPequena: true },
  { id: 'consultoria-discovery', pct: 0, basePct: null, variacaoPp: null, amostraPequena: false },
  {
    id: 'capacitacao-administrativo',
    pct: 0,
    basePct: null,
    variacaoPp: null,
    amostraPequena: false,
  },
]

/** Resposta mínima válida (sem tipos do mock: o contrato não depende do pacote de fixtures). */
function exemplo(): RespostaCapacidade {
  const pa = { ...tot(31680 * 20, 31680 * 20 + 3600, 3600, 0, 20), amostraPequena: false }
  const pb = tot(31680 * 5, 31680 * 4, 0, 31680, 5)
  const janela = { inicio: '2026-09-07', fim: '2026-11-29', unidade: 'semanas', quantidade: 12 }
  return respostaCapacidadeSchema.parse({
    versaoContrato: VERSAO_CONTRATO_CAPACIDADE,
    periodo: { de: '2026-11-01', ate: '2026-11-28' },
    mes: '2026-11',
    recorte: { equipe: 'todas' },
    criterios: [
      {
        id: 'criterio-2026-11-28-placar-limiares-v1',
        data: '2026-11-28',
        descricao: 'Limiares do Placar',
      },
    ],
    businessmap: {
      frescor: { selo: 'atual', ultimaColetaOk: '2026-11-28T06:00:00-03:00' },
      investimento: {
        mes: '2026-11',
        parcial: true,
        mesesBase: 1,
        mesesDaBase: [{ mes: '2026-10', parcial: false }],
        baseIncompleta: true,
        total: { segundos: 360000, apontamentos: 30 },
        categorias: [
          {
            categoria: 'saude-tecnologica',
            segundos: 90000,
            apontamentos: 12,
            participacao: { status: 'insuficiente', n: 12, minimo: 20, pct: 25 },
            pct: 25,
            amostraPequena: true,
            baseAmostraPequena: false,
            basePct: 20,
            variacaoPp: 5,
            movimento: 'alta',
          },
          {
            categoria: 'regulatorio',
            segundos: 270000,
            apontamentos: 18,
            participacao: { status: 'insuficiente', n: 18, minimo: 20, pct: 75 },
            pct: 75,
            amostraPequena: true,
            baseAmostraPequena: false,
            basePct: null,
            variacaoPp: null,
            movimento: 'sem-base',
          },
          {
            categoria: CATEGORIA_NAO_CLASSIFICADO,
            segundos: 0,
            apontamentos: 0,
            participacao: { status: 'insuficiente', n: 0, minimo: 20 },
            pct: null,
            amostraPequena: false,
            baseAmostraPequena: false,
            basePct: null,
            variacaoPp: null,
            movimento: 'sem-base',
          },
        ],
        grupos: grupos(),
        governanca: {
          colunaUnidesk: { semDado: true },
          semProjetoSegundos: 170000,
          linhas: [
            {
              categoria: 'saude-tecnologica',
              projetoPpm: null,
              categoriaPropria: 90000,
              total: 90000,
            },
            { categoria: 'regulatorio', projetoPpm: 100000, categoriaPropria: null, total: 270000 },
            {
              categoria: CATEGORIA_NAO_CLASSIFICADO,
              projetoPpm: null,
              categoriaPropria: null,
              total: 0,
            },
          ],
        },
        serie: [
          {
            mes: '2026-11',
            parcial: true,
            segundos: 360000,
            apontamentos: 30,
            amostraPequena: false,
            grupos: grupos(),
            categorias: [
              { categoria: 'saude-tecnologica', segundos: 90000, pct: 25, amostraPequena: false },
            ],
          },
        ],
      },
      placar: {
        mes: '2026-11',
        mesesBase: 1,
        baseIncompleta: true,
        linhas: [
          {
            categoria: 'evolucao-negocio',
            pct: 25,
            variacaoPp: 5,
            movimento: 'alta',
            indicadores: [
              {
                id: 'entregas',
                rotulo: 'Entregas',
                unidade: 'numero',
                origem: 'businessmap',
                semDado: false,
                atual: 4,
                base: 3,
                situacao: 'melhor',
                amostraPequena: true,
                aviso: 'Amostra pequena: 4 itens (menos de 20)',
              },
            ],
          },
          // Sustentação vem só do Acelerato: sem horas, sem esforço e sem indicador do BusinessMap (K-919)
          {
            categoria: CATEGORIA_SUSTENTACAO,
            pct: null,
            variacaoPp: null,
            movimento: 'sem-base',
            indicadores: [],
          },
          {
            categoria: 'capacitacao',
            pct: null,
            variacaoPp: null,
            movimento: 'sem-base',
            indicadores: [
              {
                id: 'satisfacao',
                rotulo: 'Satisfação',
                unidade: 'pct',
                origem: 'businessmap',
                semDado: true,
                atual: null,
                base: null,
                situacao: null,
                amostraPequena: false,
                aviso: null,
              },
            ],
          },
        ],
      },
      indicadores: {
        janela: { inicio: '2026-09-07', fim: '2026-11-29' },
        categorias: [
          {
            categoria: 'regulatorio',
            entregas: { itens: 6 },
            prazos: { acordos: 5, vencidos: 1 },
            n: 6,
            amostraPequena: true,
            aviso: 'Amostra pequena: 6 itens (menos de 20)',
            ciclo: { p50: 3, p85: 5, p95: 8 },
            estoqueDividaTecnica: 2,
          },
        ],
        regulatorioNoPrazo: { acordos: 5, noPrazo: 4 },
        obrigacaoLegal: {
          n: 3,
          total: 6,
          pct: null,
          amostraPequena: true,
          aviso: 'Amostra pequena: 6 itens (menos de 20)',
          pctAmostraPequena: { n: 6, valor: 50 },
        },
      },
      capacidade: {
        jornadaSegundos: 31680,
        nomesReais: true,
        tetoApontadasPorDiaSegundos: 31680,
        pessoas: [
          { nome: 'Ana Souza', totais: dePessoa(pa) },
          { nome: 'Bruno Lima', totais: dePessoa(pb) },
        ],
        total: tot(
          pa.nominal + pb.nominal,
          pa.apontadas + pb.apontadas,
          pa.extras + pb.extras,
          pa.ausencia + pb.ausencia,
          25,
          1800,
        ),
        base: {
          mesesBase: 1,
          mesesDaBase: [{ mes: '2026-10', parcial: false }],
          baseIncompleta: true,
          trabalhadas: 740000,
          disponibilidadePct: 92,
          indisponibilidadePct: 8,
          coberturaPct: 95,
          variacao: {
            trabalhadas: 10000,
            disponibilidadePp: -1.5,
            indisponibilidadePp: 1.5,
            coberturaPp: null,
          },
          amostraPequena: false,
        },
        serie: [
          {
            mes: '2026-10',
            parcial: false,
            disponibilidadePct: 92,
            coberturaPct: 95,
            diasNominais: 22,
            amostraPequena: false,
          },
          {
            mes: '2026-11',
            parcial: true,
            disponibilidadePct: 90.5,
            coberturaPct: 95.8,
            diasNominais: 25,
            amostraPequena: false,
          },
        ],
      },
      custo: { valorHoraReais: 140, vigenteDesde: '2026-11-13' },
    },
    acelerato: {
      frescor: { selo: 'atual', ultimaColetaOk: '2026-11-28T06:05:00-03:00' },
      escopo: 'departamento',
      incidentesDoMes: { mes: '2026-11', emAndamento: true, n: 7 },
      mttr: {
        base: { n: 25, unidade: 'chamados', janela },
        criterios: { serie: [], janela: [] },
        janelaPercentis: janela,
        prioridades: [{ prioridade: 'P1', restauracao }],
      },
      reincidencia: {
        base: { n: 20, unidade: 'incidentes', janela: null },
        criterios: { serie: [], janela: [] },
        metaMaxPct: 10,
        campoDisponivel: true,
        cobertura: { n: 20, total: 22 },
        semResposta: 2,
        total: { status: 'ok', k: 2, n: 20, pct: 10 },
        statusMeta: 'dentro',
      },
      indicadores: [
        {
          id: 'incidentes-mes',
          rotulo: 'Incidentes',
          unidade: 'numero',
          origem: 'acelerato',
          linhaPlacar: CATEGORIA_SUSTENTACAO,
          semDado: false,
          atual: 7,
          base: 5,
          situacao: 'pior',
          amostraPequena: false,
          aviso: null,
        },
        {
          id: 'mttr-p1',
          rotulo: 'MTTR P1',
          unidade: 'horas',
          origem: 'acelerato',
          linhaPlacar: CATEGORIA_SUSTENTACAO,
          semDado: true,
          atual: null,
          base: null,
          situacao: null,
          amostraPequena: false,
          aviso: null,
        },
      ],
    },
    leitura: {
      linhas: [
        {
          categoria: CATEGORIA_SUSTENTACAO,
          frase: 'Atenção: mais horas e resultado pior',
          indicadoresAcelerato: ['incidentes-mes'],
        },
      ],
    },
    cruzamentos: [
      {
        id: 'sustentacao-incidentes-alta',
        categoria: CATEGORIA_SUSTENTACAO,
        indicador: { bloco: 'acelerato', id: 'incidentes-mes' },
        estado: 'presente',
      },
      {
        id: 'sustentacao-incidentes-estaveis',
        categoria: CATEGORIA_SUSTENTACAO,
        indicador: { bloco: 'acelerato', id: 'incidentes-mes' },
        estado: 'nao-observado',
      },
      {
        id: 'saude-incidentes-queda',
        categoria: 'saude-tecnologica',
        indicador: { bloco: 'acelerato', id: 'incidentes-mes' },
        estado: 'sem-base',
      },
      {
        id: 'capacitacao-sem-evolucao',
        categoria: 'capacitacao',
        indicador: { bloco: 'businessmap', id: 'satisfacao' },
        estado: 'sem-dado',
      },
      {
        id: 'administrativo-sem-melhora',
        categoria: 'administrativo',
        indicador: { bloco: 'businessmap', id: 'entregas' },
        estado: 'amostra-pequena',
      },
      {
        id: 'consultoria-alta',
        categoria: 'consultoria',
        indicador: null,
        estado: 'nao-observado',
      },
      { id: 'discovery-alta', categoria: 'discovery', indicador: null, estado: 'nao-observado' },
    ],
  })
}

const clone = <T>(v: T): T => structuredClone(v)
type Obj = Record<string, unknown>

/** Cada objeto da resposta de exemplo (caminho) onde um campo extra tem de ser recusado. */
function caminhosDeObjetos(v: unknown, prefixo: string[] = [], out: string[][] = []): string[][] {
  if (Array.isArray(v)) v.forEach((x, i) => caminhosDeObjetos(x, [...prefixo, String(i)], out))
  else if (v !== null && typeof v === 'object') {
    out.push(prefixo)
    for (const [k, x] of Object.entries(v)) caminhosDeObjetos(x, [...prefixo, k], out)
  }
  return out
}
function noCaminho(raiz: unknown, caminho: string[]): Obj {
  return caminho.reduce<unknown>((a, k) => (a as Obj)[k], raiz) as Obj
}

/** Caminhos de campo do schema (`bloco.lista[].campo`), pelo JSON Schema; segue união, lista e objeto. */
function caminhosDeCampo(js: unknown, prefixo = '', out: string[] = []): string[] {
  if (js === null || typeof js !== 'object') return out
  const o = js as Obj
  if (o.properties !== null && typeof o.properties === 'object')
    for (const [k, v] of Object.entries(o.properties as Obj)) {
      const p = prefixo === '' ? k : `${prefixo}.${k}`
      out.push(p)
      caminhosDeCampo(v, p, out)
    }
  if (o.items !== undefined) caminhosDeCampo(o.items, `${prefixo}[]`, out)
  for (const u of [
    ...((o.anyOf as unknown[] | undefined) ?? []),
    ...((o.oneOf as unknown[] | undefined) ?? []),
  ])
    caminhosDeCampo(u, prefixo, out)
  return out
}
const jsonDe = (s: z.ZodType) => z.toJSONSchema(s, { io: 'output', unrepresentable: 'any' })
const CAMPOS = [...new Set(caminhosDeCampo(jsonDe(respostaCapacidadeSchema)))]

describe('contrato capacidade v1 (119 L8)', () => {
  it('aceita a resposta de exemplo e carrega a versão 1', () => {
    expect(exemplo().versaoContrato).toBe(1)
  })

  it('recusa campo extra em todo objeto da resposta (strict), no topo e em cada nível', () => {
    const caminhos = caminhosDeObjetos(exemplo())
    expect(caminhos.length).toBeGreaterThan(40)
    for (const c of caminhos) {
      // objetos que vêm dos schemas compartilhados (S1, S8, base, critérios, janela) seguem a regra do schema de origem
      const compartilhado =
        c.includes('criterios') ||
        (c[0] === 'acelerato' &&
          c.some((k) =>
            ['base', 'janela', 'janelaPercentis', 'restauracao', 'total', 'cobertura'].includes(k),
          ))
      if (compartilhado) continue
      const r = clone(exemplo())
      noCaminho(r, c).campoExtra = 1
      expect(respostaCapacidadeSchema.safeParse(r).success, c.join('.')).toBe(false)
    }
  })

  it('o nível do bloco acelerato (mttr, reincidencia) também é fechado', () => {
    for (const k of ['mttr', 'reincidencia'] as const) {
      const r = clone(exemplo())
      ;(r.acelerato[k] as unknown as Obj).extra = 1
      expect(respostaCapacidadeSchema.safeParse(r).success, k).toBe(false)
    }
  })

  it('o topo tem exatamente os campos esperados: dois blocos de fonte, o recorte, a leitura e os cruzamentos', () => {
    expect(Object.keys(respostaCapacidadeSchema.shape).sort()).toEqual(
      [
        'acelerato',
        'businessmap',
        'criterios',
        'cruzamentos',
        'leitura',
        'mes',
        'periodo',
        'recorte',
        'versaoContrato',
      ].sort(),
    )
    expect(BLOCO_BUSINESSMAP).toBe('businessmap')
    expect(BLOCO_ACELERATO).toBe('acelerato')
  })
})

describe('contrato capacidade v1: fronteira BusinessMap x Acelerato (guarda por nome de bloco)', () => {
  const doBloco = (b: string): string[] => CAMPOS.filter((c) => c.startsWith(`${b}.`))
  const ULTIMO = (c: string): string => c.slice(c.lastIndexOf('.') + 1).replace(/\[\]$/, '')
  const DADO_AC =
    /^(incidentesDoMes|mttr|reincidencia|restauracao|primeiroAtendimento|prioridades?|indicadoresAcelerato)$/i
  const DADO_BM =
    /^(segundos|apontadas|apontamentos|extras|ausencia|nominal|jornadaSegundos|retrabalho|investimento|participacao|estoqueDividaTecnica|obrigacaoLegal|regulatorioNoPrazo|ciclo|entregas|prazos)$/i

  it('os blocos não são vazios (a trava não é vacuosa)', () => {
    expect(doBloco('businessmap').length).toBeGreaterThan(40)
    expect(doBloco('acelerato').length).toBeGreaterThan(20)
  })

  it('nenhum campo fora de businessmap usa dado do BusinessMap', () => {
    const fora = CAMPOS.filter((c) => !c.startsWith('businessmap'))
    const ruins = fora.filter((c) => DADO_BM.test(ULTIMO(c)))
    expect(ruins).toEqual([])
  })

  it('nenhum campo fora de acelerato usa dado do Acelerato (a leitura só liga por id de indicador)', () => {
    const fora = CAMPOS.filter((c) => !c.startsWith('acelerato'))
    // `indicadoresAcelerato` da leitura é só lista de ids (a ligação), não dado
    const ruins = fora.filter(
      (c) => DADO_AC.test(ULTIMO(c)) && c !== 'leitura.linhas[].indicadoresAcelerato',
    )
    expect(ruins).toEqual([])
  })

  it('dentro do businessmap não há campo de dado do Acelerato, e dentro do acelerato não há de horas', () => {
    expect(doBloco('businessmap').filter((c) => DADO_AC.test(ULTIMO(c)))).toEqual([])
    expect(doBloco('acelerato').filter((c) => DADO_BM.test(ULTIMO(c)))).toEqual([])
  })

  it('a leitura é o único campo de fora dos blocos que cita o outro bloco (por id) e é só texto', () => {
    const topo = CAMPOS.filter((c) => !/^(businessmap|acelerato)/.test(c))
    expect(topo.filter((c) => c.startsWith('leitura'))).toEqual([
      'leitura',
      'leitura.linhas',
      'leitura.linhas[].categoria',
      'leitura.linhas[].frase',
      'leitura.linhas[].indicadoresAcelerato',
    ])
  })

  it('os dois campos que juntam as fontes são só leitura e cruzamentos (a guarda os libera por nome e mais nenhum)', () => {
    const topo = Object.keys(respostaCapacidadeSchema.shape).filter(
      (k) => k !== BLOCO_BUSINESSMAP && k !== BLOCO_ACELERATO,
    )
    // o que cita bloco de fonte por nome ou id de indicador, fora dos dois blocos
    const citam = topo.filter((k) =>
      CAMPOS.some(
        (c) =>
          (c === k || c.startsWith(`${k}.`) || c.startsWith(`${k}[]`)) &&
          /indicador|bloco|acelerato/i.test(ULTIMO(c)),
      ),
    )
    expect(citam.sort()).toEqual(['cruzamentos', 'leitura'])
    // cruzamentos cita só por bloco e id, nunca o valor do indicador
    expect(CAMPOS.filter((c) => c.startsWith('cruzamentos'))).toEqual([
      'cruzamentos',
      'cruzamentos[].id',
      'cruzamentos[].categoria',
      'cruzamentos[].indicador',
      'cruzamentos[].indicador.bloco',
      'cruzamentos[].indicador.id',
      'cruzamentos[].estado',
    ])
  })

  it('o bloco acelerato não tem categoria; sustentacao não é categoria de horas do businessmap; linhaPlacar é só a posição na tela', () => {
    expect(doBloco('acelerato').filter((c) => /categoria/i.test(c))).toEqual([])
    const r = exemplo()
    const inv = r.businessmap.investimento
    expect(inv.categorias.some((c) => c.categoria === CATEGORIA_SUSTENTACAO)).toBe(false)
    expect(
      inv.serie.some((p) => p.categorias.some((c) => c.categoria === CATEGORIA_SUSTENTACAO)),
    ).toBe(false)
    const semPosicao = JSON.stringify(r.acelerato, (k, v: unknown) =>
      k === 'linhaPlacar' ? undefined : v,
    )
    expect(semPosicao).not.toContain(CATEGORIA_SUSTENTACAO)
    expect(doBloco('acelerato').filter((c) => /linhaPlacar/.test(c))).toEqual([
      'acelerato.indicadores[].linhaPlacar',
    ])
  })

  it('a origem do indicador é presa ao bloco: do Acelerato no businessmap e do BusinessMap no acelerato são recusados', () => {
    const doAc = clone(exemplo().acelerato.indicadores[0])
    const r1 = clone(exemplo())
    r1.businessmap.placar.linhas[0]?.indicadores.push(doAc as never)
    expect(respostaCapacidadeSchema.safeParse(r1).success).toBe(false)
    const doBm = clone(exemplo().businessmap.placar.linhas[0]?.indicadores[0])
    const r2 = clone(exemplo())
    r2.acelerato.indicadores.push(doBm as never)
    expect(respostaCapacidadeSchema.safeParse(r2).success).toBe(false)
  })

  it('a leitura só cita indicador que existe no bloco acelerato e linha que existe no Placar', () => {
    const r1 = clone(exemplo())
    r1.leitura.linhas[0]?.indicadoresAcelerato.push('inexistente')
    expect(respostaCapacidadeSchema.safeParse(r1).success).toBe(false)
    const r2 = clone(exemplo())
    if (r2.leitura.linhas[0])
      r2.leitura.linhas[0].categoria = 'outra-categoria' as unknown as CategoriaCapacidade
    expect(respostaCapacidadeSchema.safeParse(r2).success).toBe(false)
  })
})

describe('contrato capacidade v1: campo de pessoa só aqui, só em pessoas[] (exceção 2)', () => {
  // o mesmo padrão dos contratos do fluxo (tambem.test.ts), mais `nome`
  const PESSOA =
    /respons[aá]vel|responsaveis|usuario|usu[aá]rio|pessoa|autor|owner|assignee|agente|analista|desenvolvedor|^e-?mail$|user_?id|ranking|equipe|quadro|^times?$|^time_?id|por_?times?|nome_?time|^nome$/i
  const ultimo = (c: string): string => c.slice(c.lastIndexOf('.') + 1).replace(/\[\]$/, '')

  it('o único campo de pessoa é o nome (sem pessoaRef, R12-4), e só em businessmap.capacidade.pessoas[]', () => {
    const achados = CAMPOS.filter((c) => PESSOA.test(ultimo(c)))
    // `recorte.equipe` é o filtro de equipe (G3: `todas` ou uma equipe por vez), não pessoa nem lista de equipes
    expect(achados.sort()).toEqual([
      'businessmap.capacidade.pessoas',
      'businessmap.capacidade.pessoas[].nome',
      'recorte.equipe',
    ])
    expect(CAMPOS.some((c) => /pessoaRef/i.test(c))).toBe(false)
  })

  it('o nome não existe nos outros contratos de resposta: lá só valem rótulo fixo e chave opaca', () => {
    for (const s of [respostaApontamentoSchema, respostaRegularidadeSchema]) {
      const campos = caminhosDeCampo(jsonDe(s)).map(ultimo)
      expect(campos).not.toContain('nome')
    }
  })

  it('a guarda não é vacuosa: pega nome em outro ponto do contrato', () => {
    const ruim = z.object({ time: z.object({ nome: z.string() }) })
    expect(caminhosDeCampo(jsonDe(ruim)).filter((c) => PESSOA.test(ultimo(c)))).toEqual([
      'time',
      'time.nome',
    ])
  })

  it('pessoa não tem outra chave que o nome e os totais; recusa pessoaRef e user_id (R12-4)', () => {
    const r = clone(exemplo())
    ;(r.businessmap.capacidade.pessoas[0] as unknown as Obj).userId = 12
    expect(respostaCapacidadeSchema.safeParse(r).success).toBe(false)
    const r2 = clone(exemplo())
    ;(r2.businessmap.capacidade.pessoas[0] as unknown as Obj).pessoaRef = 'p1'
    expect(respostaCapacidadeSchema.safeParse(r2).success).toBe(false)
    const r3 = clone(exemplo())
    ;(r3.businessmap.capacidade.pessoas[0] as unknown as Obj).nome = ''
    expect(respostaCapacidadeSchema.safeParse(r3).success).toBe(false)
  })

  it('nenhum campo é ranking, meta, semáforo ou posição por pessoa', () => {
    const proibido = /ranking|posicao|meta|semaforo|cor|faixa|media|mediana|percentil/i
    const dePessoa = CAMPOS.filter((c) => c.startsWith('businessmap.capacidade.pessoas'))
    expect(dePessoa.filter((c) => proibido.test(ultimo(c)))).toEqual([])
  })
})

describe('contrato capacidade v1: invariantes e P10', () => {
  const quebra = (mexer: (r: RespostaCapacidade) => void): boolean => {
    const r = clone(exemplo())
    mexer(r)
    return respostaCapacidadeSchema.safeParse(r).success
  }

  it('indicador sem fonte é semDado sem valor, sem situação e sem aviso; nada simulado', () => {
    const s = indicadorPlacarSchema('businessmap')
    const base = { id: 'x', rotulo: 'X', unidade: 'pct', origem: 'businessmap', semDado: true }
    expect(
      s.safeParse({
        ...base,
        atual: null,
        base: null,
        situacao: null,
        amostraPequena: false,
        aviso: null,
      }).success,
    ).toBe(true)
    expect(
      s.safeParse({
        ...base,
        atual: 3,
        base: null,
        situacao: null,
        amostraPequena: false,
        aviso: null,
      }).success,
    ).toBe(false)
    expect(
      s.safeParse({
        ...base,
        atual: null,
        base: null,
        situacao: 'melhor',
        amostraPequena: false,
        aviso: null,
      }).success,
    ).toBe(false)
  })

  it('o aviso acompanha a amostra pequena', () => {
    expect(
      quebra((r) => {
        const i = r.businessmap.placar.linhas[0]?.indicadores[0]
        if (i && !i.semDado) i.aviso = null
      }),
    ).toBe(false)
  })

  it('a faixa nao-classificado é a última e as categorias somam o total', () => {
    expect(quebra((r) => r.businessmap.investimento.categorias.reverse())).toBe(false)
    expect(quebra((r) => (r.businessmap.investimento.total.segundos += 1))).toBe(false)
    expect(quebra((r) => (r.businessmap.investimento.mesesBase = 2))).toBe(false)
    expect(
      quebra((r) =>
        r.businessmap.investimento.categorias.push(
          r.businessmap.investimento.categorias[0] as never,
        ),
      ),
    ).toBe(false)
  })

  it('o total do time é a soma das pessoas e disponível = nominal - ausência', () => {
    expect(quebra((r) => (r.businessmap.capacidade.total.apontadas += 1))).toBe(false)
    expect(quebra((r) => (r.businessmap.capacidade.pessoas[0]!.totais.disponivel += 1))).toBe(false)
    expect(
      quebra((r) => r.businessmap.capacidade.pessoas.push(r.businessmap.capacidade.pessoas[0]!)),
    ).toBe(false)
  })

  it('percentuais por pessoa (F = B): os quatro campos novos são obrigatórios; indisponibilidade e apontadasParaCobertura ficam só no total', () => {
    const novos = ['disponibilidadePct', 'coberturaPct', 'diasNominais', 'amostraPequena'] as const
    for (const campo of novos) {
      const r = clone(exemplo())
      Reflect.deleteProperty(r.businessmap.capacidade.pessoas[0]!.totais, campo)
      expect(respostaCapacidadeSchema.safeParse(r).success, campo).toBe(false)
    }
    const soNoTotal = ['indisponibilidadePct', 'apontadasParaCobertura'] as const
    for (const campo of soNoTotal) {
      const r = clone(exemplo())
      ;(r.businessmap.capacidade.pessoas[0]!.totais as unknown as Obj)[campo] = 1
      const res = respostaCapacidadeSchema.safeParse(r)
      expect(res.success, campo).toBe(false)
      expect(
        res.error?.issues.some((i) => i.code === 'unrecognized_keys'),
        campo,
      ).toBe(true)
      expect(Object.keys(r.businessmap.capacidade.total), campo).toContain(campo)
    }
    expect(Object.keys(exemplo().businessmap.capacidade.pessoas[0]!.totais)).toEqual([
      'nominal',
      'apontadas',
      'extras',
      'ausencia',
      'disponivel',
      'disponibilidadePct',
      'coberturaPct',
      'diasNominais',
      'amostraPequena',
    ])
    // o total não depende da soma de diasNominais das pessoas
    expect(quebra((r) => (r.businessmap.capacidade.total.diasNominais = 40))).toBe(true)
  })

  it('por pessoa, a amostra pequena conta dias úteis (G10): 19 é pequena, 20 não, e a marca acompanha', () => {
    const p = (dias: number, pequena: boolean) =>
      totaisPessoaCapacidadeSchema.safeParse({
        ...dePessoa(tot(31680 * dias, 31680 * dias, 0, 0, dias)),
        amostraPequena: pequena,
      }).success
    expect(p(19, true)).toBe(true)
    expect(p(19, false)).toBe(false)
    expect(p(20, false)).toBe(true)
    expect(p(20, true)).toBe(false)
    expect(p(1, true)).toBe(true)
  })

  it('por pessoa, percentual é null só com nominal 0 e a cobertura nunca passa de 100% (teto de 8 h 48 por dia útil)', () => {
    const base = dePessoa(tot(31680 * 10, 31680 * 10, 0, 0, 10))
    const ok = (mexer: Obj): boolean =>
      totaisPessoaCapacidadeSchema.safeParse({ ...base, ...mexer }).success
    expect(ok({})).toBe(true)
    expect(ok({ coberturaPct: 100.5 })).toBe(false)
    expect(ok({ coberturaPct: null })).toBe(false)
    expect(ok({ disponibilidadePct: null })).toBe(false)
    const zero = {
      nominal: 0,
      apontadas: 0,
      extras: 0,
      ausencia: 0,
      disponivel: 0,
      disponibilidadePct: null,
      coberturaPct: null,
      diasNominais: 0,
      amostraPequena: false,
    }
    expect(totaisPessoaCapacidadeSchema.safeParse(zero).success).toBe(true)
    expect(totaisPessoaCapacidadeSchema.safeParse({ ...zero, coberturaPct: 0 }).success).toBe(false)
    // o total do time tem o mesmo teto
    expect(quebra((r) => (r.businessmap.capacidade.total.coberturaPct = 101))).toBe(false)
  })

  it('amostra pequena de 1 a 19 itens e percentual só com base (ADR 0039)', () => {
    expect(quebra((r) => (r.businessmap.capacidade.total.amostraPequena = true))).toBe(false)
    expect(quebra((r) => (r.businessmap.indicadores.categorias[0]!.amostraPequena = false))).toBe(
      false,
    )
    expect(quebra((r) => (r.businessmap.indicadores.categorias[0]!.n = 0))).toBe(false)
    expect(quebra((r) => (r.businessmap.indicadores.obrigacaoLegal.n = 7))).toBe(false)
    expect(quebra((r) => (r.businessmap.indicadores.obrigacaoLegal.aviso = null))).toBe(false)
  })

  it('prazos, regulatório no prazo e mês escolhido têm de bater', () => {
    expect(quebra((r) => (r.businessmap.indicadores.categorias[0]!.prazos.vencidos = 9))).toBe(
      false,
    )
    expect(quebra((r) => (r.businessmap.indicadores.regulatorioNoPrazo!.noPrazo = 9))).toBe(false)
    expect(quebra((r) => (r.mes = '2026-10'))).toBe(false)
    expect(quebra((r) => (r.periodo.ate = '2026-10-31'))).toBe(false)
  })

  it('exige ao menos um critério datado e data real', () => {
    expect(quebra((r) => (r.criterios = []))).toBe(false)
    expect(quebra((r) => (r.periodo.de = '2026-02-30'))).toBe(false)
  })

  const mensagens = (mexer: (r: RespostaCapacidade) => void): string[] => {
    const r = clone(exemplo())
    mexer(r)
    const p = respostaCapacidadeSchema.safeParse(r)
    return p.success ? [] : p.error.issues.map((i) => i.message)
  }
  const MSG_A5 = 'com nomesReais falso só valem os rótulos fixos de pessoa'

  it('categoria repetida é recusada pela guarda própria, com a soma e a ordem intactas', () => {
    const msgs = mensagens((r) => {
      const c = r.businessmap.investimento.categorias
      c[1]!.categoria = c[0]!.categoria
      // a governança segue os nomes da distribuição; sem ela a única falha é a repetição
      delete r.businessmap.investimento.governanca
    })
    expect(msgs).toEqual(['categoria repetida'])
  })

  it('nomesReais falso recusa nome real em cada pessoa (trava A5)', () => {
    const msgs = mensagens((r) => (r.businessmap.capacidade.nomesReais = false))
    expect(msgs).toEqual([MSG_A5, MSG_A5])
  })

  it('nomesReais falso aceita só os rótulos fixos: Pessoa n e Pessoa não identificada', () => {
    expect(
      quebra((r) => {
        r.businessmap.capacidade.nomesReais = false
        r.businessmap.capacidade.pessoas[0]!.nome = 'Pessoa 1'
        r.businessmap.capacidade.pessoas[1]!.nome = 'Pessoa não identificada'
      }),
    ).toBe(true)
    expect(
      mensagens((r) => {
        r.businessmap.capacidade.nomesReais = false
        r.businessmap.capacidade.pessoas[0]!.nome = 'Pessoa 1'
        r.businessmap.capacidade.pessoas[1]!.nome = 'Pessoa 0'
      }),
    ).toEqual([MSG_A5])
  })

  it('Outra área é recusada em pessoas com nomesReais ligado ou desligado (R12-4, review A4)', () => {
    for (const ligado of [true, false]) {
      expect(
        mensagens((r) => {
          r.businessmap.capacidade.nomesReais = ligado
          r.businessmap.capacidade.pessoas[0]!.nome = 'Outra área'
          r.businessmap.capacidade.pessoas[1]!.nome = ligado ? 'Ana Souza' : 'Pessoa 2'
        }),
      ).toEqual(['Outra área não entra em pessoas (R12-4: só a lista do RH)'])
    }
  })

  it('nomesReais verdadeiro aceita o nome real, e o campo é obrigatório', () => {
    expect(quebra((r) => (r.businessmap.capacidade.nomesReais = true))).toBe(true)
    expect(
      quebra((r) => {
        delete (r.businessmap.capacidade as Partial<typeof r.businessmap.capacidade>).nomesReais
      }),
    ).toBe(false)
  })

  it('ciclo sem item é recusado e o sem item é aceito com ciclo nulo', () => {
    expect(
      quebra((r) => {
        const c = r.businessmap.indicadores.categorias[0]!
        c.n = 0
        c.amostraPequena = false
        c.aviso = null
      }),
    ).toBe(false)
    expect(
      quebra((r) => {
        const c = r.businessmap.indicadores.categorias[0]!
        c.n = 0
        c.amostraPequena = false
        c.aviso = null
        c.ciclo = null
      }),
    ).toBe(true)
  })
})

describe('contrato capacidade v1 (L8v): recorte, obrigatórios novos e opcionais', () => {
  const quebra = (mexer: (r: RespostaCapacidade) => void): boolean => {
    const r = clone(exemplo())
    mexer(r)
    return respostaCapacidadeSchema.safeParse(r).success
  }
  const sem = (mexer: (r: Obj) => void): boolean => {
    const r = clone(exemplo()) as unknown as Obj
    mexer(r)
    return respostaCapacidadeSchema.safeParse(r).success
  }
  const bm = (r: Obj): Obj => r.businessmap as Obj
  const cap = (r: Obj): Obj => bm(r).capacidade as Obj

  it('recorte: todas é um valor só; uma equipe leva id e rótulo; lista e rótulo em todas são recusados (G3)', () => {
    expect(quebra(() => undefined)).toBe(true)
    expect(quebra((r) => (r.recorte = { equipe: 'e7', rotulo: 'Equipe 7' }))).toBe(true)
    expect(
      quebra((r) => (r.recorte = { equipe: 'todas', rotulo: 'Todas as equipes' } as never)),
    ).toBe(false)
    expect(quebra((r) => (r.recorte = { equipe: 'e7' } as never))).toBe(false)
    expect(quebra((r) => (r.recorte = { equipe: ['e1', 'e2'] } as never))).toBe(false)
    expect(quebra((r) => (r.recorte = { equipe: 'todas', outra: 1 } as never))).toBe(false)
    expect(sem((r) => delete r.recorte)).toBe(false)
  })

  it('obrigatórios novos: trabalhadas, horas fora da vigência, escopo e linhaPlacar não podem faltar', () => {
    expect(sem((r) => delete (cap(r).total as Obj).trabalhadas)).toBe(false)
    expect(sem((r) => delete (cap(r).total as Obj).apontadasForaDaVigencia)).toBe(false)
    expect(sem((r) => delete (r.acelerato as Obj).escopo)).toBe(false)
    expect(quebra((r) => ((r.acelerato as Obj).escopo = 'equipe') as never)).toBe(false)
    expect(sem((r) => delete ((r.acelerato as Obj).indicadores as Obj[])[0]!.linhaPlacar)).toBe(
      false,
    )
  })

  it('trabalhadas = disponível + extras e as horas fora da vigência estão dentro das apontadas (O2, O3)', () => {
    expect(quebra((r) => (r.businessmap.capacidade.total.trabalhadas += 1))).toBe(false)
    expect(
      quebra((r) => {
        const t = r.businessmap.capacidade.total
        t.apontadasForaDaVigencia = t.apontadas + 1
      }),
    ).toBe(false)
  })

  it('teto das apontadas por dia deixa de ser nulo (06:43: 31.680 s)', () => {
    expect(
      quebra((r) => (r.businessmap.capacidade.tetoApontadasPorDiaSegundos = null as never)),
    ).toBe(false)
    expect(exemplo().businessmap.capacidade.tetoApontadasPorDiaSegundos).toBe(31680)
  })

  it('unidades do Placar: reais, dias e horas valem; outra unidade é recusada (O5)', () => {
    const s = indicadorPlacarSchema('businessmap')
    const comUnidade = (unidade: string) =>
      s.safeParse({
        id: 'x',
        rotulo: 'X',
        unidade,
        origem: 'businessmap',
        semDado: true,
        atual: null,
        base: null,
        situacao: null,
        amostraPequena: false,
        aviso: null,
      }).success
    for (const u of ['pct', 'numero', 'reais', 'dias', 'horas']) expect(comUnidade(u), u).toBe(true)
    expect(comUnidade('segundos')).toBe(false)
  })

  it('linhaPlacar do Acelerato aponta para uma linha que existe em businessmap.placar.linhas (O6)', () => {
    expect(quebra((r) => (r.acelerato.indicadores[0]!.linhaPlacar = 'regulatorio'))).toBe(false)
    expect(quebra((r) => (r.acelerato.indicadores[0]!.linhaPlacar = CATEGORIA_SUSTENTACAO))).toBe(
      true,
    )
  })

  it('todos os opcionais ausentes: a resposta continua válida (o L9 responde sem eles)', () => {
    expect(
      sem((r) => {
        delete r.cruzamentos
        delete bm(r).custo
        const inv = bm(r).investimento as Obj
        delete inv.grupos
        delete inv.governanca
        for (const p of inv.serie as Obj[]) delete p.grupos
        delete cap(r).base
        delete cap(r).serie
      }),
    ).toBe(true)
  })

  it('base da capacidade: mesmos meses do investimento e mesesBase é o tamanho da lista (P1)', () => {
    expect(quebra((r) => (r.businessmap.capacidade.base!.mesesBase = 2))).toBe(false)
    expect(
      quebra(
        (r) => (r.businessmap.capacidade.base!.mesesDaBase = [{ mes: '2026-09', parcial: false }]),
      ),
    ).toBe(false)
    expect(quebra((r) => (r.businessmap.capacidade.base!.coberturaPct = 120))).toBe(false)
  })

  it('série da capacidade: termina no mês escolhido, em ordem e com a amostra em dias úteis (P2)', () => {
    expect(quebra((r) => r.businessmap.capacidade.serie!.reverse())).toBe(false)
    expect(quebra((r) => r.businessmap.capacidade.serie!.pop())).toBe(false)
    expect(quebra((r) => (r.businessmap.capacidade.serie![0]!.amostraPequena = true))).toBe(false)
    expect(quebra((r) => (r.businessmap.capacidade.serie = []))).toBe(true)
  })

  it('grupos: os quatro ids fixos, cada um uma vez, no mês e em cada ponto da série (P3)', () => {
    expect(quebra((r) => r.businessmap.investimento.grupos!.pop())).toBe(false)
    expect(quebra((r) => (r.businessmap.investimento.grupos![0]!.id = 'sustentacao'))).toBe(false)
    expect(quebra((r) => (r.businessmap.investimento.grupos![0]!.id = 'outro' as never))).toBe(
      false,
    )
    expect(quebra((r) => r.businessmap.investimento.serie[0]!.grupos!.pop())).toBe(false)
    expect(quebra((r) => ((r.businessmap.investimento.grupos![0] as Obj).extra = 1))).toBe(false)
  })

  it('cruzamentos: sete ids fixos, indicador existente no bloco citado e sem padrão presente em amostra pequena ou sem dado (P4, G7)', () => {
    const c = (r: RespostaCapacidade, id: string) => r.cruzamentos!.find((x) => x.id === id)!
    expect(quebra((r) => r.cruzamentos!.pop())).toBe(false)
    expect(quebra((r) => (r.cruzamentos![0]!.id = 'discovery-alta'))).toBe(false)
    expect(quebra((r) => (r.cruzamentos![0]!.id = 'outro' as never))).toBe(false)
    expect(quebra((r) => (r.cruzamentos![0]!.estado = 'talvez' as never))).toBe(false)
    // o indicador citado existe no bloco citado
    expect(quebra((r) => (c(r, 'sustentacao-incidentes-alta').indicador!.id = 'inexistente'))).toBe(
      false,
    )
    expect(
      quebra((r) => (c(r, 'sustentacao-incidentes-alta').indicador!.bloco = 'businessmap')),
    ).toBe(false)
    // G7: indicador em amostra pequena ou sem dado nunca dá presente
    expect(quebra((r) => (c(r, 'administrativo-sem-melhora').estado = 'presente'))).toBe(false)
    expect(quebra((r) => (c(r, 'capacitacao-sem-evolucao').estado = 'presente'))).toBe(false)
    // CRZ-2: o C5 procura o indicador só na linha da Evolução de negócio; o mesmo id em outra linha não vale
    expect(LINHA_DO_INDICADOR_CRUZAMENTO['administrativo-sem-melhora']).toBe('evolucao-negocio')
    expect(
      quebra((r) => {
        const evo = r.businessmap.placar.linhas.find((l) => l.categoria === 'evolucao-negocio')!
        const [primeiro] = evo.indicadores
        r.businessmap.placar.linhas
          .find((l) => l.categoria === 'capacitacao')!
          .indicadores.push({ ...primeiro!, id: 'so-na-capacitacao' })
        c(r, 'administrativo-sem-melhora').indicador!.id = 'so-na-capacitacao'
      }),
    ).toBe(false)
    // consultoria e discovery testam só as horas, como no HTML
    expect(
      quebra(
        (r) => (c(r, 'consultoria-alta').indicador = { bloco: 'acelerato', id: 'incidentes-mes' }),
      ),
    ).toBe(false)
    // o cruzamento só leva bloco e id do indicador, nunca o valor
    expect(quebra((r) => ((c(r, 'sustentacao-incidentes-alta').indicador as Obj).atual = 7))).toBe(
      false,
    )
  })

  it('custo: valor da hora positivo e data real, sem custo por pessoa (P5)', () => {
    expect(quebra((r) => (r.businessmap.custo!.valorHoraReais = 0))).toBe(false)
    expect(quebra((r) => (r.businessmap.custo!.vigenteDesde = '2026-02-30'))).toBe(false)
    expect(quebra((r) => ((r.businessmap.custo as Obj).porPessoa = 1))).toBe(false)
  })

  it('governança: linhas com o total da distribuição, projeto + própria no máximo o total e Unidesk sem dado (P6)', () => {
    const g = (r: RespostaCapacidade) => r.businessmap.investimento.governanca!
    expect(quebra((r) => (g(r).linhas[0]!.total += 1))).toBe(false)
    expect(quebra((r) => (g(r).linhas[1]!.projetoPpm = 270001))).toBe(false)
    expect(
      quebra((r) => {
        g(r).linhas[1]!.categoriaPropria = 200000
      }),
    ).toBe(false)
    expect(quebra((r) => g(r).linhas.push(g(r).linhas[0]!))).toBe(false)
    expect(
      quebra((r) => (g(r).linhas[0]!.categoria = 'inexistente' as unknown as CategoriaCapacidade)),
    ).toBe(false)
    expect(quebra((r) => ((g(r).colunaUnidesk as Obj).semDado = false))).toBe(false)
    expect(quebra((r) => ((g(r).colunaUnidesk as Obj).valor = 3))).toBe(false)
  })
})

describe('contrato capacidade v1 (K-919 BK2a): Sustentação sem horas do BusinessMap', () => {
  const quebra = (mexer: (r: RespostaCapacidade) => void): boolean => {
    const r = clone(exemplo())
    mexer(r)
    return respostaCapacidadeSchema.safeParse(r).success
  }
  const categoriaDeHoras = (id: CategoriaCapacidade) => ({
    categoria: id,
    segundos: 0,
    apontamentos: 0,
    participacao: { status: 'insuficiente' as const, n: 0, minimo: 20 as const },
    pct: null,
    amostraPequena: false,
    baseAmostraPequena: false,
    basePct: null,
    variacaoPp: null,
    movimento: 'sem-base' as const,
  })

  it('K1: a constante lista só a sustentacao, e a versão do contrato continua 1', () => {
    expect([...CATEGORIAS_SEM_HORAS_BUSINESSMAP]).toEqual(['sustentacao'])
    expect(CATEGORIAS_SEM_HORAS_BUSINESSMAP[0]).toBe(CATEGORIA_SUSTENTACAO)
    expect(VERSAO_CONTRATO_CAPACIDADE).toBe(1)
  })

  it('K2: a resposta de exemplo (sem horas na Sustentação) é válida', () => {
    const r = exemplo()
    const linha = r.businessmap.placar.linhas.find((l) => l.categoria === 'sustentacao')
    expect(linha).toMatchObject({ pct: null, indicadores: [] })
  })

  it('K2: recusa sustentacao entre as categorias de horas do BusinessMap', () => {
    expect(
      quebra((r) => {
        const inv = r.businessmap.investimento
        inv.categorias.splice(inv.categorias.length - 1, 0, categoriaDeHoras('sustentacao'))
      }),
    ).toBe(false)
  })

  it('K2: a mesma categoria de horas, com outro id, é aceita (a recusa é só da Sustentação)', () => {
    expect(
      quebra((r) => {
        const inv = r.businessmap.investimento
        inv.categorias.splice(inv.categorias.length - 1, 0, categoriaDeHoras('consultoria'))
        inv.serie[0]!.categorias.push({
          categoria: 'consultoria',
          segundos: 0,
          pct: null,
          amostraPequena: false,
        })
      }),
    ).toBe(true)
  })

  it('K2: recusa sustentacao em serie[].categorias', () => {
    expect(
      quebra((r) => {
        r.businessmap.investimento.serie[0]!.categorias.push({
          categoria: 'sustentacao',
          segundos: 0,
          pct: null,
          amostraPequena: false,
        })
      }),
    ).toBe(false)
  })

  it('K2: recusa a linha Sustentação do Placar com pct numérico (nunca 0 nem valor)', () => {
    expect(
      quebra((r) => {
        r.businessmap.placar.linhas[1]!.pct = 25
      }),
    ).toBe(false)
    expect(
      quebra((r) => {
        r.businessmap.placar.linhas[1]!.pct = 0
      }),
    ).toBe(false)
  })

  it('K2: recusa a linha Sustentação com indicador do BusinessMap', () => {
    expect(
      quebra((r) => {
        r.businessmap.placar.linhas[1]!.indicadores = clone(
          r.businessmap.placar.linhas[0]!.indicadores,
        )
      }),
    ).toBe(false)
  })

  it('K2: as outras linhas do Placar seguem livres (pct numérico e indicadores)', () => {
    expect(quebra((r) => (r.businessmap.placar.linhas[0]!.pct = 30))).toBe(true)
  })
})

describe('contrato capacidade v1 (119 CT-031): semProjetoSegundos e leitura tolerante', () => {
  const sem = (mexer: (r: RespostaCapacidade) => void, schema: z.ZodType): boolean => {
    const r = clone(exemplo())
    mexer(r)
    return schema.safeParse(r).success
  }

  it('GV-0a: governanca sem semProjetoSegundos, ou com valor fora de segundos, é recusada', () => {
    expect(sem(() => {}, respostaCapacidadeSchema)).toBe(true)
    expect(
      sem((r) => {
        delete (r.businessmap.investimento.governanca as Obj).semProjetoSegundos
      }, respostaCapacidadeSchema),
    ).toBe(false)
    expect(
      sem((r) => {
        r.businessmap.investimento.governanca!.semProjetoSegundos = -1
      }, respostaCapacidadeSchema),
    ).toBe(false)
    expect(
      sem((r) => {
        r.businessmap.investimento.governanca!.semProjetoSegundos = 1.5
      }, respostaCapacidadeSchema),
    ).toBe(false)
  })

  it('GV-0a: a resposta sem governanca continua válida (o campo é opcional, nenhum servidor a emite ainda)', () => {
    expect(
      sem((r) => {
        delete r.businessmap.investimento.governanca
      }, respostaCapacidadeSchema),
    ).toBe(true)
  })

  it('GV-0b: provaReal é opcional; com ela, abaixoDoLimite precisa casar com segundosAcumulados < limiteSegundos', () => {
    const prova = (): Obj => ({
      limiteSegundos: 360000,
      projetos: [
        { cardId: '1001', segundosMes: 3600, segundosAcumulados: 359999, abaixoDoLimite: true },
        {
          cardId: '1002',
          titulo: 'Projeto B',
          segundosMes: 3600,
          segundosAcumulados: 360000,
          abaixoDoLimite: false,
        },
      ],
    })
    const com = (mexer: (p: Obj) => void): boolean =>
      sem((r) => {
        const p = prova()
        mexer(p)
        ;(r.businessmap.investimento.governanca as Obj).provaReal = p
      }, respostaCapacidadeSchema)
    expect(com(() => {})).toBe(true)
    // 99 h 59 min 59 s: abaixo; exatamente 100 h: não abaixo
    expect(com((p) => ((p.projetos as Obj[])[0]!.abaixoDoLimite = false))).toBe(false)
    expect(com((p) => ((p.projetos as Obj[])[1]!.abaixoDoLimite = true))).toBe(false)
    expect(com((p) => ((p.projetos as Obj[])[1]!.segundosAcumulados = 359999))).toBe(false)
    // título é opcional; id repetido, campo de pessoa e valor fora de segundos são recusados
    expect(com((p) => delete (p.projetos as Obj[])[1]!.titulo)).toBe(true)
    expect(com((p) => ((p.projetos as Obj[])[1]!.cardId = '1001'))).toBe(false)
    expect(com((p) => ((p.projetos as Obj[])[0]!.responsavel = 'x'))).toBe(false)
    expect(com((p) => ((p.projetos as Obj[])[0]!.segundosMes = 1.5))).toBe(false)
    expect(com((p) => (p.extra = 1))).toBe(false)
    expect(com((p) => (p.projetos = []))).toBe(true)
  })

  it('B-LT: a leitura ignora chave nova em objeto fechado e a estrita a recusa', () => {
    const mexer = (r: RespostaCapacidade): void => {
      ;(r.businessmap.investimento.governanca as Obj).chaveFutura = 1
      ;(r.businessmap.investimento as Obj).campoNovo = 'x'
    }
    expect(sem(mexer, respostaCapacidadeSchema)).toBe(false)
    expect(sem(mexer, respostaCapacidadeLeitura)).toBe(true)
    const r = clone(exemplo())
    mexer(r)
    const lida = respostaCapacidadeLeitura.parse(r)
    expect('campoNovo' in lida.businessmap.investimento).toBe(false)
    expect('chaveFutura' in (lida.businessmap.investimento.governanca as Obj)).toBe(false)
  })

  it('B-LT: a leitura mantém o superRefine e os checks da resposta', () => {
    expect(
      sem((r) => {
        r.businessmap.investimento.governanca!.linhas.push(
          r.businessmap.investimento.governanca!.linhas[0]!,
        )
      }, respostaCapacidadeLeitura),
    ).toBe(false)
    expect(
      sem((r) => {
        r.businessmap.investimento.grupos!.pop()
      }, respostaCapacidadeLeitura),
    ).toBe(false)
    expect(
      sem((r) => {
        delete (r.businessmap.investimento.governanca as Obj).semProjetoSegundos
      }, respostaCapacidadeLeitura),
    ).toBe(false)
  })
})

describe('contrato capacidade v1 (F-ID1): categoriaCapacidadeSchema só aceita id da lista', () => {
  it('rejeita id fora da lista e aceita cada id de CATEGORIAS_CAPACIDADE', () => {
    for (const id of CATEGORIAS_CAPACIDADE) {
      expect(categoriaCapacidadeSchema.safeParse(id).success).toBe(true)
    }
    for (const fora of ['consultoria-x', 'Discovery', '', ' ', 'qualquer-coisa']) {
      expect(categoriaCapacidadeSchema.safeParse(fora).success).toBe(false)
    }
    expect(categoriaCapacidadeSchema.safeParse(undefined).success).toBe(false)
    expect(categoriaCapacidadeSchema.safeParse(1).success).toBe(false)
  })
})
