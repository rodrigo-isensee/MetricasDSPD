import { describe, expect, it } from 'vitest'
import {
  CATEGORIAS_SEM_HORAS_BUSINESSMAP,
  respostaCapacidadeSchema,
  type RespostaCapacidade,
} from '@metricas-dspd/contratos'
import { respostaCapacidadeLeitura } from '@metricas-dspd/contratos/validacao'
import { leituraDaLinha, type IndicadorPlacar } from '@metricas-dspd/metricas/businessmap'
import { PARAMETROS_PLACAR_V1, VERSOES_DA_CAPACIDADE } from '@metricas-dspd/metricas/core'
import {
  CONFIG_PADRAO,
  gerarBaseMock,
  gerarCapacidadeMock,
  gerarCapacidadeMockSemOpcionais,
} from '.'
import { CENARIO_CAPACIDADE_MOCK as C } from './capacidade'
import { hashJson } from './prng'

const r = gerarCapacidadeMock(CONFIG_PADRAO)
const par = PARAMETROS_PLACAR_V1

describe('capacidade mock (L8): contrato, determinismo e isolamento da base congelada', () => {
  it('cumpre o contrato capacidade v1 (strict) e carrega a versão 1', () => {
    const p = respostaCapacidadeSchema.safeParse(r)
    expect(p.error?.issues).toBeUndefined()
    expect(r.versaoContrato).toBe(1)
  })

  it('hash fixo da fixture (muda só de propósito: a K-919 BK2a tirou a Sustentação das horas; a CT-031 pôs semProjetoSegundos na governança; a CRZ-2 pôs Prazos cumpridos na Evolução; a GV-0b pôs provaReal na governança)', () => {
    expect(hashJson(r)).toBe('e81b9f40')
  })

  it('é determinística; só as datas seguem o hoje e a semente não a muda', () => {
    expect(hashJson(gerarCapacidadeMock(CONFIG_PADRAO))).toBe(hashJson(r))
    const outraSemente = { ...CONFIG_PADRAO, semente: 7 }
    expect(hashJson(gerarCapacidadeMock(outraSemente))).toBe(hashJson(r))
    const outro = gerarCapacidadeMock({ hoje: '2027-01-15T10:00:00-03:00' })
    expect(respostaCapacidadeSchema.safeParse(outro).success).toBe(true)
    expect(outro.mes).toBe('2026-12')
    expect(outro.periodo).toEqual({ de: '2026-12-01', ate: '2026-12-31' })
    expect(outro.businessmap.investimento.mesesDaBase.map((m) => m.mes)).toEqual([
      '2026-11',
      '2026-10',
    ])
    // vira o ano: janeiro olha dezembro e as bases são novembro e outubro
    expect(gerarCapacidadeMock({ hoje: '2026-02-03T10:00:00-03:00' }).mes).toBe('2026-01')
  })

  it('o mês escolhido é o último mês fechado antes do hoje do mock', () => {
    expect(r.mes).toBe('2026-09')
    expect(r.periodo).toEqual({ de: '2026-09-01', ate: '2026-09-30' })
  })

  it('não toca a base de BusinessMap e Acelerato: hashes 829a31b4 e bbd0ba1c intactos', () => {
    gerarCapacidadeMock(CONFIG_PADRAO)
    expect(hashJson(gerarBaseMock())).toBe('829a31b4')
    expect(hashJson(gerarBaseMock({ escala: 0.2 }))).toBe('bbd0ba1c')
  })

  it('os critérios da fixture são ids reais da família capacidade', () => {
    const reais = new Set(VERSOES_DA_CAPACIDADE.map((v) => v.id))
    for (const c of r.criterios) expect(reais.has(c.id), c.id).toBe(true)
  })
})

describe('capacidade mock (L8v): recorte e a segunda resposta sem os opcionais', () => {
  const sem = gerarCapacidadeMockSemOpcionais(CONFIG_PADRAO)

  it('o recorte padrão é Todas as equipes: um valor só, sem lista de equipes (G3)', () => {
    expect(r.recorte).toEqual({ equipe: 'todas' })
    expect(JSON.stringify(r)).not.toMatch(/"equipes"/)
    expect(r.acelerato.escopo).toBe('departamento')
  })

  it('a fixture traz todos os opcionais preenchidos', () => {
    expect(r.cruzamentos).toHaveLength(7)
    expect(r.businessmap.custo).toEqual({ valorHoraReais: 140, vigenteDesde: '2026-11-13' })
    expect(r.businessmap.investimento.grupos).toHaveLength(4)
    expect(r.businessmap.investimento.governanca).toBeDefined()
    expect(r.businessmap.investimento.serie.every((p) => p.grupos?.length === 4)).toBe(true)
    expect(r.businessmap.capacidade.base).toBeDefined()
    expect(r.businessmap.capacidade.serie).toHaveLength(3)
  })

  it('a resposta sem opcionais cumpre o contrato e é a mesma sem eles', () => {
    expect(respostaCapacidadeSchema.safeParse(sem).error?.issues).toBeUndefined()
    for (const k of ['cruzamentos'] as const) expect(k in sem).toBe(false)
    expect('custo' in sem.businessmap).toBe(false)
    expect('grupos' in sem.businessmap.investimento).toBe(false)
    expect('governanca' in sem.businessmap.investimento).toBe(false)
    expect(sem.businessmap.investimento.serie.some((p) => 'grupos' in p)).toBe(false)
    expect('base' in sem.businessmap.capacidade).toBe(false)
    expect('serie' in sem.businessmap.capacidade).toBe(false)
    // o resto é igual: a segunda resposta só tira os opcionais
    expect(sem.businessmap.capacidade.total).toEqual(r.businessmap.capacidade.total)
    expect(sem.businessmap.placar).toEqual(r.businessmap.placar)
    expect(sem.leitura).toEqual(r.leitura)
    // a fixture completa não foi alterada pela segunda
    expect(r.cruzamentos).toBeDefined()
  })
})

describe('capacidade mock (L8): investimento e Placar conferem com a regra da versão de critério', () => {
  const inv = r.businessmap.investimento
  const total = (t: readonly number[]) => t.reduce((s, x) => s + x, 0)
  const pct = (t: readonly number[], i: number) => ((t[i] as number) / total(t)) * 100

  it('as 9 categorias seguem a ordem do cenário, com nao-classificado por último, e somam o mês', () => {
    expect(inv.categorias.map((c) => c.categoria)).toEqual([...C.CATEGORIAS])
    expect(inv.categorias).toHaveLength(9)
    expect(inv.categorias.map((c) => c.categoria)).not.toContain('sustentacao')
    expect(inv.categorias.at(-1)?.categoria).toBe('nao-classificado')
    expect(inv.categorias.reduce((s, c) => s + c.segundos, 0)).toBe(inv.total.segundos)
    expect(inv.serie.at(-1)?.segundos).toBe(inv.total.segundos)
    expect(inv.baseIncompleta).toBe(inv.mesesBase < par.mesesBaseMax)
  })

  it('percentual, base, variação em p.p. e movimento conferem com os limiares da versão (P12)', () => {
    inv.categorias.forEach((c, i) => {
      const atual = pct(C.SEGUNDOS.mes, i)
      const base = (pct(C.SEGUNDOS.base2, i) + pct(C.SEGUNDOS.base1, i)) / 2
      const var1 = Math.round((atual - base) * 10) / 10
      expect(c.pct).toBeCloseTo(atual, 9)
      expect(c.basePct).toBeCloseTo(base, 9)
      expect(c.variacaoPp).toBe(var1)
      const esperado =
        var1 >= par.limiarEsforcoPontosPercentuais
          ? 'alta'
          : var1 <= -par.limiarEsforcoPontosPercentuais
            ? 'queda'
            : 'estavel'
      expect(c.movimento, c.categoria).toBe(esperado)
    })
    // os três movimentos aparecem
    expect(new Set(inv.categorias.map((c) => c.movimento))).toEqual(
      new Set(['alta', 'queda', 'estavel']),
    )
  })

  it('os grupos somam as categorias no mesmo denominador (P3) e o cartão lê evolucao-adequacao', () => {
    const grupos = inv.grupos ?? []
    expect(grupos.map((g) => g.id)).toEqual([
      'evolucao-adequacao',
      'sustentacao',
      'consultoria-discovery',
      'capacitacao-administrativo',
    ])
    for (const [g, [id, indices]] of grupos.map((x, k) => [x, C.GRUPOS[k]!] as const)) {
      expect(g.id).toBe(id)
      if (indices.length === 0) {
        // Sustentação: sem horas do BusinessMap, o grupo sai com tudo nulo (nunca 0)
        expect([g.pct, g.basePct, g.variacaoPp]).toEqual([null, null, null])
        continue
      }
      const esperado = indices.reduce<number>((s, i) => s + (inv.categorias[i]?.pct ?? 0), 0)
      expect(g.pct).toBeCloseTo(esperado, 9)
    }
    // com a faixa não classificada, os quatro grupos somam 100% menos o nao-classificado
    const naoClass = inv.categorias.at(-1)?.pct ?? 0
    expect(grupos.reduce((s, g) => s + (g.pct ?? 0), 0) + naoClass).toBeCloseTo(100, 9)
  })

  const direcao: Record<string, 'maior-melhor' | 'menor-melhor' | 'contexto'> = {
    entregas: 'maior-melhor',
    'ciclo-mediana': 'menor-melhor',
    'estoque-divida': 'menor-melhor',
    retrabalho: 'menor-melhor',
    'custo-por-entrega': 'menor-melhor',
    'custo-administrativo': 'menor-melhor',
    'prazos-cumpridos': 'maior-melhor',
    'incidentes-mes': 'menor-melhor',
    'incidentes-contexto': 'contexto',
    'mttr-p1': 'menor-melhor',
    'mttr-p2': 'menor-melhor',
    reincidencia: 'menor-melhor',
  }
  const situacaoEsperada = (i: {
    atual: number
    base: number
    unidade: string
    id: string
  }): string => {
    const d = i.atual - i.base
    const pequena =
      i.unidade === 'pct'
        ? Math.abs(d) < par.limiarPontosPercentuais
        : Math.abs(d) < Math.max(par.limiarRelativo * Math.abs(i.base), par.limiarMinimoAbsoluto)
    if (direcao[i.id] === 'contexto') return 'contexto'
    if (pequena) return 'estavel'
    return (direcao[i.id] === 'maior-melhor' ? d > 0 : d < 0) ? 'melhor' : 'pior'
  }
  const todos = [
    ...r.businessmap.placar.linhas.flatMap((l) => l.indicadores),
    ...r.acelerato.indicadores,
  ]
  const comDado = todos.filter((i) => !i.semDado)

  it('a situação de cada indicador com dado confere com os limiares da versão', () => {
    expect(comDado.length).toBe(13)
    for (const i of comDado)
      expect(i.situacao, i.id).toBe(
        situacaoEsperada({ ...i, atual: i.atual ?? 0, base: i.base ?? 0 }),
      )
  })

  it('as unidades novas (reais, dias, horas) aparecem nos indicadores', () => {
    expect(new Set(todos.map((i) => i.unidade))).toEqual(
      new Set(['pct', 'numero', 'reais', 'dias', 'horas']),
    )
  })

  it('a frase de cada linha da leitura é a da biblioteca (leituraDaLinha), sem cópia da regra', () => {
    const porId = new Map(todos.map((i) => [i.id, i]))
    for (const l of r.leitura.linhas) {
      const linha = r.businessmap.placar.linhas.find((x) => x.categoria === l.categoria)
      const ind = [
        ...(linha?.indicadores ?? []),
        ...l.indicadoresAcelerato.map((id) => porId.get(id)),
      ].filter((i) => i !== undefined)
      const esperado = leituraDaLinha(linha?.movimento ?? 'sem-base', ind as IndicadorPlacar[], par)
      expect(l.frase, l.categoria).toBe(esperado)
    }
  })

  it('cada indicador do Acelerato aparece na linha do Placar que diz (linhaPlacar), por id, sem categoria', () => {
    const linhas = new Set(r.businessmap.placar.linhas.map((l) => l.categoria))
    for (const i of r.acelerato.indicadores) expect(linhas.has(i.linhaPlacar), i.id).toBe(true)
    const porLinha = (l: string): string[] =>
      r.acelerato.indicadores.filter((i) => i.linhaPlacar === l).map((i) => i.id)
    expect(porLinha('saude-tecnologica')).toEqual(['incidentes-mes'])
    expect(porLinha('sustentacao')).toEqual([
      'incidentes-contexto',
      'mttr-p1',
      'mttr-p2',
      'reincidencia',
    ])
    // o MTTR é um por prioridade, nunca agregado (Q-F = a)
    expect(r.acelerato.indicadores.filter((i) => i.id.startsWith('mttr-')).length).toBe(
      r.acelerato.mttr.prioridades.length,
    )
    // a leitura cita os do Acelerato da mesma linha
    for (const l of r.leitura.linhas)
      for (const id of l.indicadoresAcelerato)
        expect(r.acelerato.indicadores.find((i) => i.id === id)?.linhaPlacar, id).toBe(l.categoria)
  })

  it('indicador sem fonte é semDado, sem valor simulado (P10)', () => {
    const sem = todos.filter((i) => i.semDado)
    expect(sem.map((i) => i.id)).toEqual([
      'custo-por-faixa',
      'hipoteses-testadas',
      'descartadas-cedo',
      'avaliacoes-com-evolucao',
    ])
    for (const i of sem)
      expect([i.atual, i.base, i.situacao, i.aviso]).toEqual([null, null, null, null])
  })

  it('amostra pequena sai com o aviso e a quantidade, e fica fora das linhas firmes', () => {
    const pequenos = comDado.filter((i) => i.amostraPequena)
    expect(pequenos.map((i) => i.id)).toEqual(['prazos-cumpridos', 'mttr-p2'])
    expect(pequenos[0]?.aviso).toBe('Amostra pequena: 5 itens (menos de 20)')
    expect(pequenos[1]?.aviso).toBe('Amostra pequena: 9 itens (menos de 20)')
    expect(r.businessmap.indicadores.obrigacaoLegal.pct).toBeNull()
    expect(r.businessmap.indicadores.obrigacaoLegal.pctAmostraPequena).toEqual({ n: 6, valor: 50 })
  })

  it('os cruzamentos citam indicadores que existem no bloco citado e a amostra pequena nunca é presente (G7)', () => {
    const cruz = r.cruzamentos ?? []
    expect(cruz.map((c) => c.id)).toEqual([
      'sustentacao-incidentes-alta',
      'sustentacao-incidentes-estaveis',
      'saude-incidentes-queda',
      'capacitacao-sem-evolucao',
      'administrativo-sem-melhora',
      'consultoria-alta',
      'discovery-alta',
    ])
    expect(new Set(cruz.map((c) => c.estado)).size).toBeGreaterThanOrEqual(4)
    const porBloco = {
      businessmap: new Map(
        r.businessmap.placar.linhas.flatMap((l) => l.indicadores).map((i) => [i.id, i]),
      ),
      acelerato: new Map(r.acelerato.indicadores.map((i) => [i.id, i])),
    }
    for (const c of cruz) {
      if (c.indicador === null) continue
      const ind = porBloco[c.indicador.bloco].get(c.indicador.id)
      expect(ind, c.id).toBeDefined()
      if (ind?.semDado || ind?.amostraPequena) expect(c.estado, c.id).not.toBe('presente')
    }
    // o cruzamento do Capacitação usa o indicador sem dado e dá sem-dado
    expect(cruz.find((c) => c.id === 'capacitacao-sem-evolucao')?.estado).toBe('sem-dado')
    // C1 e C2: sem horas de sustentação não há lado das horas; continuam citando o indicador do Acelerato (K4)
    for (const id of ['sustentacao-incidentes-alta', 'sustentacao-incidentes-estaveis'])
      expect(cruz.find((c) => c.id === id)).toMatchObject({
        estado: 'sem-dado',
        indicador: { bloco: 'acelerato', id: 'incidentes-contexto' },
      })
  })

  it('a governança fecha com a distribuição: total igual, projeto só nas finalidades, Unidesk sem dado (G5)', () => {
    const g = inv.governanca
    expect(g?.colunaUnidesk).toEqual({ semDado: true })
    const linhas = g?.linhas ?? []
    // GV-0a: o campo da frase é a soma de total - projetoPpm nas finalidades (as 4 primeiras linhas)
    expect(g?.semProjetoSegundos).toBe(
      linhas.slice(0, 4).reduce((s, l) => s + l.total - (l.projetoPpm ?? 0), 0),
    )
    expect(linhas.map((l) => l.categoria)).toEqual([...C.CATEGORIAS])
    expect(linhas.reduce((s, l) => s + l.total, 0)).toBe(inv.total.segundos)
    for (const [i, l] of linhas.entries()) {
      expect(l.total, l.categoria).toBe(inv.categorias[i]?.segundos)
      expect((l.projetoPpm ?? 0) + (l.categoriaPropria ?? 0), l.categoria).toBeLessThanOrEqual(
        l.total,
      )
      if (i < 4)
        expect([l.projetoPpm !== null, l.categoriaPropria], l.categoria).toEqual([true, null])
      else if (l.categoria === 'nao-classificado')
        expect([l.projetoPpm, l.categoriaPropria]).toEqual([null, null])
      else expect([l.projetoPpm, l.categoriaPropria !== null], l.categoria).toEqual([null, true])
    }
  })
})

describe('capacidade mock (CT-031): as duas respostas da fixture passam no schema e na leitura', () => {
  it('com e sem opcionais, pela estrita e pela leitura tolerante', () => {
    for (const x of [r, gerarCapacidadeMockSemOpcionais(CONFIG_PADRAO)]) {
      expect(respostaCapacidadeSchema.safeParse(x).error?.issues).toBeUndefined()
      expect(respostaCapacidadeLeitura.safeParse(x).error?.issues).toBeUndefined()
    }
  })
})

describe('capacidade mock (L8): capacidade por pessoa e fronteira das fontes', () => {
  const cap = r.businessmap.capacidade

  it('extras, ausência, horas fora da vigência e amostra pequena aparecem no cenário', () => {
    expect(cap.pessoas.some((p) => p.totais.extras > 0)).toBe(true)
    expect(cap.pessoas.some((p) => p.totais.ausencia > 0)).toBe(true)
    expect(cap.total.apontadasForaDaVigencia).toBeGreaterThan(0)
    // por pessoa: os cinco números em segundos e os quatro campos novos (F = B)
    for (const p of cap.pessoas)
      expect(Object.keys(p.totais), p.nome).toEqual([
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
    expect(cap.total.amostraPequena).toBe(false)
    expect(cap.total.coberturaPct).not.toBeNull()
    expect(cap.jornadaSegundos).toBe(31680)
    expect(cap.tetoApontadasPorDiaSegundos).toBe(31680)
  })

  it('a amostra pequena por pessoa conta dias úteis (G10): 12 dias é pequena, 21 não', () => {
    const pequena = cap.pessoas.filter((p) => p.totais.amostraPequena)
    expect(pequena.map((p) => [p.nome, p.totais.diasNominais])).toEqual([['Carla Exemplo', 12]])
    for (const p of cap.pessoas)
      expect(p.totais.amostraPequena, p.nome).toBe(
        p.totais.diasNominais >= 1 && p.totais.diasNominais < 20,
      )
  })

  it('a cobertura leva o teto diário: nunca passa de 100% por pessoa nem no total', () => {
    C.PESSOAS.forEach(([nome, dias, apontadas, extras, , fora], k) => {
      const t = cap.pessoas[k]!.totais
      expect(t.coberturaPct, nome).toBeLessThanOrEqual(100)
      expect(t.coberturaPct, nome).toBeCloseTo(
        ((apontadas - extras - fora) / (dias * C.JORNADA)) * 100,
        9,
      )
    })
    expect(cap.total.coberturaPct).toBeLessThanOrEqual(100)
    // as horas extras e as de fora da vigência não entram na cobertura (4b)
    expect(cap.total.apontadasParaCobertura).toBe(
      cap.total.apontadas - cap.total.extras - cap.total.apontadasForaDaVigencia,
    )
  })

  it('as trabalhadas são disponível + extras e a conta das apontadas fecha com as horas fora da vigência', () => {
    expect(cap.total.trabalhadas).toBe(cap.total.disponivel + cap.total.extras)
    expect(cap.total.apontadas).toBe(
      cap.total.nominal - cap.total.ausencia + cap.total.extras + cap.total.apontadasForaDaVigencia,
    )
    // cada pessoa: apontadas no mínimo nominal - ausência + extras (as horas fora da vigência ficam só no total)
    for (const p of cap.pessoas)
      expect(p.totais.apontadas, p.nome).toBeGreaterThanOrEqual(
        p.totais.nominal - p.totais.ausencia + p.totais.extras,
      )
  })

  it('a base e a série da capacidade usam os meses da base do investimento (regra única do L5)', () => {
    expect(cap.base?.mesesDaBase).toEqual(r.businessmap.investimento.mesesDaBase)
    expect(cap.base?.mesesBase).toBe(r.businessmap.investimento.mesesBase)
    expect(cap.serie?.map((p) => p.mes)).toEqual(r.businessmap.investimento.serie.map((p) => p.mes))
    expect(cap.serie?.at(-1)?.diasNominais).toBe(cap.total.diasNominais)
    expect(cap.base?.variacao.trabalhadas).toBe(
      cap.total.trabalhadas - (cap.base?.trabalhadas ?? 0),
    )
  })

  it('as horas do investimento são as apontadas da capacidade (mesma base)', () => {
    expect(r.businessmap.investimento.total.segundos).toBe(cap.total.apontadas)
  })

  it('a lista vem em ordem neutra (alfabética do nome), sem posição nem meta', () => {
    const nomes = cap.pessoas.map((p) => p.nome)
    expect([...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR'))).toEqual(nomes)
  })

  it('o nome de pessoa só existe em businessmap.capacidade.pessoas[]', () => {
    const nomes = cap.pessoas.map((p) => p.nome)
    const semPessoas = {
      ...r,
      businessmap: { ...r.businessmap, capacidade: { ...cap, pessoas: [] } },
    }
    const texto = JSON.stringify(semPessoas)
    for (const n of nomes) expect(texto).not.toContain(n)
    expect(texto).not.toMatch(/"nome"/)
  })

  it('a Sustentação não tem horas do BusinessMap: fora da distribuição e da série, linha do Placar sem esforço (K4)', () => {
    const sust = (v: unknown): boolean =>
      JSON.stringify(v, (k, x: unknown) => (k === 'linhaPlacar' ? undefined : x)).includes(
        'sustentacao',
      )
    const inv = r.businessmap.investimento
    expect(C.CATEGORIAS).not.toContain(CATEGORIAS_SEM_HORAS_BUSINESSMAP[0])
    expect(inv.categorias.some((c) => c.categoria === 'sustentacao')).toBe(false)
    expect(inv.serie.some((p) => p.categorias.some((c) => c.categoria === 'sustentacao'))).toBe(
      false,
    )
    expect(inv.governanca?.linhas.some((l) => l.categoria === 'sustentacao')).toBe(false)
    const linha = r.businessmap.placar.linhas.find((l) => l.categoria === 'sustentacao')
    expect(linha).toEqual({
      categoria: 'sustentacao',
      pct: null,
      variacaoPp: null,
      movimento: 'sem-base',
      indicadores: [],
    })
    // nenhum indicador do BusinessMap de sustentação (entregas, satisfação) e nenhuma hora no bloco
    expect(JSON.stringify(r.businessmap)).not.toContain('entregas-sustentacao')
    expect(sust(r.acelerato)).toBe(false)
    expect(JSON.stringify(r.acelerato)).not.toMatch(/"categoria"/)
  })

  it('a origem de cada indicador é a do bloco onde está (guarda por nome de bloco)', () => {
    const origens = (
      v: RespostaCapacidade['businessmap'] | RespostaCapacidade['acelerato'],
    ): string[] =>
      [...JSON.stringify(v).matchAll(/"origem":"([a-z]+)"/g)].map((m) => m[1] as string)
    expect(new Set(origens(r.businessmap))).toEqual(new Set(['businessmap']))
    expect(new Set(origens(r.acelerato))).toEqual(new Set(['acelerato']))
    expect(origens(r.businessmap).length).toBeGreaterThan(0)
    expect(origens(r.acelerato).length).toBeGreaterThan(0)
  })

  it('o bloco acelerato não traz horas nem pessoa, e o businessmap não traz chamado nem incidente', () => {
    expect(JSON.stringify(r.acelerato)).not.toMatch(
      /segundos"|apontad|extras|ausencia|nominal|pessoa|"nome"/,
    )
    expect(JSON.stringify(r.businessmap)).not.toMatch(/incidente|mttr|reincid|restaura|chamado/i)
  })
})
