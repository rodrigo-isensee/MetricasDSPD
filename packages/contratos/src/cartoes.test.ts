import { describe, expect, it } from 'vitest'
import {
  CARTOES_RETIRADOS,
  CATALOGO_CARTOES,
  type CartaoCatalogo,
  type CartaoId,
  COM_EXTENSAO_MOCK,
  PAINEIS_COM_CARTOES,
  PAINEIS_DO_PAPEL,
  PAPEIS,
  PREFERENCIAS_PADRAO,
  cartaoPorId,
  cartaoPorIdGlobal,
  cartoesDoPainel,
  idsDoC4,
  preferenciasMetricasSchema,
} from './cartoes'
import { METRICA_IDS } from './comum'
import { MARCACAO_PADRAO, habilitadaEfetiva, lugarEfetivo } from './exibicao'

describe('catálogo de cartões', () => {
  it('tem ids únicos por painel, em minúsculas, e métricas válidas', () => {
    for (const p of PAINEIS_COM_CARTOES) {
      const ids = cartoesDoPainel(p).map((c) => c.id)
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids.length).toBeGreaterThan(0)
    }
    for (const c of CATALOGO_CARTOES) {
      expect(c.id).toBe(c.codigo.toLowerCase())
      for (const m of c.metricas) expect(METRICA_IDS).toContain(m)
    }
  })

  it('aponta pares "leia junto" que existem no catálogo (podem ligar painéis diferentes, decisão 19)', () => {
    for (const c of CATALOGO_CARTOES)
      for (const par of c.leiaJunto ?? []) expect(cartaoPorIdGlobal(par), par).toBeDefined()
  })

  it('mantém ids únicos entre painéis e o mapa final da decisão 19', () => {
    const ids = CATALOGO_CARTOES.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(cartaoPorIdGlobal('inexistente')).toBeUndefined()
    const mapa: Record<string, string[]> = {
      o1: ['o20'],
      o3: ['o5', 'o6', 'o8', 'o26'],
      o4: ['o8', 'o25'],
      o7: ['o20', 'o25'],
      o9: ['o22'],
      o10: ['o11', 'o22', 'o24'],
      bloqueados: ['t10', 'o19'],
      o19: ['bloqueados', 'o5'],
      o20: ['o1', 'o7'],
      o21: ['o13', 'o5'],
      o22: ['o9', 'o10'],
      o24: ['o10', 't2'],
      o25: ['o4', 'o7'],
      o26: ['o5', 'o3'],
      t2: ['o24'],
      o14: ['t12'],
      o15: ['o13', 'o16', 'o27'],
      o27: ['o15', 'o16', 'o17'],
      t1: ['t6', 't13'],
      t4: ['t8', 't11'],
      t5: ['o14'],
      t9: ['t6', 'e5', 'e6', 't14'],
      t8: ['t15'], // pedido 105 (E7.504)
      t10: ['bloqueados', 'o12'],
      t11: ['t4', 't6'],
      t12: ['o14', 'o11'],
      t13: ['t1'],
      t14: ['t13', 't9'],
      e1: ['e4', 'e5', 'e9'],
      e2: ['e7'],
      e6: ['e5', 't9'],
      e7: ['e8', 't3', 'e2'],
      e8: ['e7'],
      s1: ['s9', 's10'],
      s2: ['s8', 's12'],
      s3: ['s8', 's12'],
      s5: ['s11'],
      s7: ['s11'],
    }
    for (const [de, para] of Object.entries(mapa)) {
      const c = CATALOGO_CARTOES.find((x) => x.id === de)
      for (const p of para) expect(c?.leiaJunto, `${de}->${p}`).toContain(p)
    }
    const dec19 = new Set(Object.keys(mapa))
    // fora do mapa só ficam ligações entre cartões do núcleo (T1<->T4, O18->O4).
    for (const c of CATALOGO_CARTOES.filter((x) => !dec19.has(x.id)))
      for (const p of c.leiaJunto ?? []) expect(cartaoPorIdGlobal(p)?.grupo).toBe('nucleo')
  })

  it('classifica os cartões: mock só onde falta fonte real (E4, E6, E8, O22, O26, T13, T14, S8, S11; o O17 é real por sistema e o S12 só com o volume)', () => {
    const compl = CATALOGO_CARTOES.filter((c) => c.grupo === 'complementar')
    expect(compl.map((c) => c.codigo).sort()).toEqual(
      [
        'O5',
        'O6',
        'O8',
        'O11',
        'O13',
        'O14',
        'O16',
        'O17',
        'O19',
        'O20',
        'O21',
        'O22',
        'O24',
        'O25',
        'O26',
        'O27',
        'T6',
        'T8',
        'T10',
        'T11',
        'T12',
        'T13',
        'T14',
        'T15',
        'E4',
        'E5',
        'E6',
        'E7',
        'E8',
        'E9',
        'S8',
        'S9',
        'S10',
        'S11',
        'S12',
      ].sort(),
    )
    const mock = ['E6', 'E8', 'O22', 'O26', 'T13', 'T14', 'S8']
    for (const c of compl) expect(c.status).toBe(mock.includes(c.codigo) ? 'mock' : 'disponivel')
    for (const c of CATALOGO_CARTOES.filter((x) => x.grupo === 'nucleo'))
      expect(c.status).toBe('disponivel')
    expect(CATALOGO_CARTOES.filter((c) => c.grupo === 'nucleo')).toHaveLength(32)
  })

  it('torna as 35 complementares alcançáveis por "leia junto" a partir do núcleo (em cadeia)', () => {
    const alcancadas = new Set<string>()
    const fila = CATALOGO_CARTOES.filter((c) => c.grupo === 'nucleo').flatMap(
      (c) => c.leiaJunto ?? [],
    )
    for (let id = fila.pop(); id; id = fila.pop()) {
      if (alcancadas.has(id)) continue
      alcancadas.add(id)
      fila.push(...(CATALOGO_CARTOES.find((c) => c.id === id)?.leiaJunto ?? []))
    }
    // O21 não tem origem na especificação de UX (CA-15 o liga pela página Métricas, não por "leia junto").
    for (const c of CATALOGO_CARTOES.filter((x) => x.grupo === 'complementar' && x.id !== 'o21'))
      expect(alcancadas.has(c.id), c.codigo).toBe(true)
  })

  it('põe a PV1 numa seção própria do painel Sustentação, mock, ligada a S1 e S2 nos dois sentidos', () => {
    const pv1 = cartaoPorId('sustentacao', 'pv1')
    expect(pv1).toMatchObject({
      grupo: 'percepcao',
      status: 'mock',
      secao: 'percepcao',
      metricas: ['PV1'],
    })
    expect(pv1?.leiaJunto).toEqual(['s1', 's2'])
    expect(cartaoPorId('sustentacao', 's1')?.leiaJunto).toContain('pv1')
    expect(cartaoPorId('sustentacao', 's2')?.leiaJunto).toContain('pv1')
    expect(cartaoPorId('operacional', 'pv1')).toBeUndefined()
    expect(CATALOGO_CARTOES.filter((c) => c.grupo === 'percepcao')).toHaveLength(1)
  })

  it('põe a O17 na Sustentação, nunca no BusinessMap', () => {
    expect(cartaoPorId('sustentacao', 'o17')?.grupo).toBe('complementar')
    expect(cartaoPorId('operacional', 'o17')).toBeUndefined()
  })

  it('acha por id e devolve undefined para o inexistente', () => {
    expect(cartaoPorId('operacional', 'o9')?.codigo).toBe('O9')
    expect(cartaoPorId('tatico', 'o9')).toBeUndefined()
    expect(CARTOES_RETIRADOS).toEqual({})
  })

  it('sugere conjuntos só por painéis', () => {
    expect(PAPEIS.map((p) => PAINEIS_DO_PAPEL[p])).toEqual([
      ['operacional'],
      ['operacional', 'tatico'],
      ['tatico', 'estrategico'],
    ])
  })

  it('valida o formato das preferências', () => {
    expect(preferenciasMetricasSchema.safeParse(PREFERENCIAS_PADRAO).success).toBe(true)
    expect(preferenciasMetricasSchema.safeParse({ versao: 2 }).success).toBe(false)
  })

  it('ignora em silêncio chave de painel inexistente (a antiga `espera-invisivel`) e mantém os ocultos válidos', () => {
    const r = preferenciasMetricasSchema.safeParse({
      versao: 1,
      paineis: {
        operacional: { ocultar: ['ei-fl1'] },
        'espera-invisivel': { ocultar: ['ei-fl2'] },
      },
      atualizadoEm: '2026-10-10T00:00:00.000Z',
    })
    expect(r.success && r.data.paineis).toEqual({ operacional: { ocultar: ['ei-fl1'] } })
  })

  it('a espera invisível de cada nível está no painel do nível, na seção própria, e os ids não mudaram', () => {
    const ei = CATALOGO_CARTOES.filter((c) => c.codigo.startsWith('EI-'))
    expect(ei.map((c) => [c.id, c.painel, c.secao])).toEqual([
      ['ei-fl1', 'operacional', 'espera-invisivel'],
      ['ei-fl2', 'tatico', 'espera-invisivel'],
      ['ei-fl3', 'estrategico', 'espera-invisivel'],
      ['ei-sust', 'sustentacao', 'espera'],
    ])
    expect(new Set(ei.map((c) => c.secaoTitulo))).toEqual(
      new Set(['Quanto do tempo do solicitante fica fora da nossa gestão?']),
    )
  })
})

describe('COM_EXTENSAO_MOCK (pedido 011, fase 2)', () => {
  it('recebe O22, O26, T13, T14, E6 e E8; T11 e E7 não entram (sem extração nova nem custo no mock)', () => {
    for (const c of ['O22', 'O26', 'T13', 'T14', 'E6', 'E8'])
      expect(COM_EXTENSAO_MOCK.has(c), c).toBe(true)
    for (const c of ['T11', 'E7', 'O19', 'T10', 'S12', 'T8', 'E4'])
      // E4: real desde o pedido 111 (K-494)
      expect(COM_EXTENSAO_MOCK.has(c), c).toBe(false)
  })
})

describe('idsDoC4 (fonte única do C4, ADR 0003)', () => {
  it('Operacional fechada: diária e semanal, sem VISAO_GERAL', () => {
    expect(idsDoC4('operacional', 'fechada', 'diaria')).toEqual(['O2', 'BLOQUEADOS', 'O1'])
    expect(idsDoC4('operacional', 'fechada', 'semanal')).toEqual([
      'O3',
      'O9',
      'O4',
      'O12',
      'O10',
      'O7',
      'O15',
      'O18',
      'EI_FL1',
    ])
  })
  it('aberta = fechada + todas as complementares do painel (catálogo e 011)', () => {
    const f = idsDoC4('operacional', 'fechada', 'diaria')
    const a = idsDoC4('operacional', 'aberta', 'diaria')
    expect(a.slice(0, f.length)).toEqual(f)
    expect(a).toEqual(
      expect.arrayContaining(['O5', 'O16', 'O19', 'O20', 'O21', 'O22', 'O24', 'O25', 'O26']),
    )
    expect(a).not.toContain('VISAO_GERAL')
    expect(idsDoC4('tatico', 'aberta')).toEqual(
      expect.arrayContaining(['T6', 'T10', 'T11', 'T12', 'T13', 'T14']),
    )
    expect(idsDoC4('estrategico', 'aberta')).toEqual(
      expect.arrayContaining(['E6', 'E7', 'E8', 'E9']),
    )
  })
  it('marcação padrão: igual byte a byte aos ids de hoje, em todo painel e cadência (117 B2)', () => {
    for (const painel of PAINEIS_COM_CARTOES)
      for (const cadencia of ['diaria', 'semanal'] as const)
        for (const condicao of ['fechada', 'aberta'] as const) {
          const hoje = idsDoC4(painel, condicao, cadencia)
          const padrao = idsDoC4(painel, condicao, cadencia, (id) =>
            lugarEfetivo(painel, id, MARCACAO_PADRAO),
          )
          expect(JSON.stringify(padrao), `${painel} ${cadencia} ${condicao}`).toBe(
            JSON.stringify(hoje),
          )
        }
  })
  it('pior caso: toda complementar em painel entra na fechada; núcleo movido sai; percepção fica fora (117 B2)', () => {
    for (const painel of PAINEIS_COM_CARTOES) {
      const lugar: Record<string, 'painel'> = {}
      for (const c of CATALOGO_CARTOES)
        if (c.painel === painel && c.grupo === 'complementar') lugar[c.id] = 'painel'
      const marcacao = { ...MARCACAO_PADRAO, paineis: { [painel]: { lugar, desabilitar: [] } } }
      const pior = idsDoC4(painel, 'fechada', 'semanal', (id) => lugarEfetivo(painel, id, marcacao))
      for (const c of CATALOGO_CARTOES.filter(
        (x) => x.painel === painel && x.grupo === 'complementar',
      ))
        for (const m of c.metricas) expect(pior, `${painel} ${m}`).toContain(m)
      for (const c of CATALOGO_CARTOES.filter(
        (x) => x.painel === painel && x.grupo === 'percepcao',
      ))
        for (const m of c.metricas) expect(pior).not.toContain(m)
    }
    const nucleo = CATALOGO_CARTOES.find((c) => c.painel === 'tatico' && c.grupo === 'nucleo')!
    const movido = {
      ...MARCACAO_PADRAO,
      paineis: { tatico: { lugar: { [nucleo.id]: 'complementares' as const }, desabilitar: [] } },
    }
    const sem = idsDoC4('tatico', 'fechada', 'semanal', (id) => lugarEfetivo('tatico', id, movido))
    for (const m of nucleo.metricas) expect(sem).not.toContain(m)
  })
  it('habilitada: marcação padrão igual byte a byte; desabilitada fica fora da fechada e da aberta (122 B2)', () => {
    for (const painel of PAINEIS_COM_CARTOES)
      for (const cadencia of ['diaria', 'semanal'] as const)
        for (const condicao of ['fechada', 'aberta'] as const) {
          const lug = (id: string) => lugarEfetivo(painel, id, MARCACAO_PADRAO)
          const hab = (id: string) => habilitadaEfetiva(painel, id, MARCACAO_PADRAO)
          expect(JSON.stringify(idsDoC4(painel, condicao, cadencia, lug, hab))).toBe(
            JSON.stringify(idsDoC4(painel, condicao, cadencia)),
          )
        }
    for (const painel of PAINEIS_COM_CARTOES) {
      const lugar: Record<string, 'painel'> = {}
      const complementares = CATALOGO_CARTOES.filter(
        (c) => c.painel === painel && c.grupo === 'complementar',
      )
      for (const c of complementares) lugar[c.id] = 'painel'
      const nucleo = CATALOGO_CARTOES.find((c) => c.painel === painel && c.grupo === 'nucleo')
      const fora = [...complementares.slice(0, 1), ...(nucleo ? [nucleo] : [])]
      const marcacao = {
        ...MARCACAO_PADRAO,
        paineis: { [painel]: { lugar, desabilitar: fora.map((c) => c.id) } },
      }
      const lug = (id: string) => lugarEfetivo(painel, id, marcacao)
      const hab = (id: string) => habilitadaEfetiva(painel, id, marcacao)
      const cheia = idsDoC4(painel, 'fechada', 'semanal', lug)
      for (const condicao of ['fechada', 'aberta'] as const) {
        const ids = idsDoC4(painel, condicao, 'semanal', lug, hab)
        for (const c of fora)
          for (const m of c.metricas) {
            const outroCartao = CATALOGO_CARTOES.some(
              (x) => x.painel === painel && !fora.includes(x) && x.metricas.includes(m),
            )
            if (!outroCartao) expect(ids, `${painel} ${condicao} ${m}`).not.toContain(m)
          }
      }
      expect(idsDoC4(painel, 'fechada', 'semanal', lug, hab).length).toBeLessThanOrEqual(
        cheia.length,
      )
    }
  })
  it('métrica de cartão desabilitado fica se outro cartão habilitado do painel a exibe (K-923, review A2)', () => {
    const catalogo = CATALOGO_CARTOES as CartaoCatalogo[]
    const base = catalogo.find(
      (c) => c.painel === 'operacional' && c.grupo === 'nucleo' && c.secao !== 'diaria',
    )!
    const metrica = base.metricas[0]!
    const gemeo: CartaoCatalogo = { ...base, id: 'TESTE-GEMEO', grupo: 'complementar' }
    catalogo.push(gemeo)
    try {
      const sem = (id: CartaoId) => id !== gemeo.id
      const semBase = (id: CartaoId) => id !== base.id
      expect(idsDoC4('operacional', 'aberta', 'semanal', undefined, semBase)).toContain(metrica)
      expect(idsDoC4('operacional', 'aberta', 'semanal', undefined, sem)).toContain(metrica)
      expect(idsDoC4('operacional', 'aberta', 'semanal', undefined, () => false)).not.toContain(
        metrica,
      )
    } finally {
      catalogo.pop()
    }
  })
  it('painel sem 011 (sustentação) devolve só o catálogo', () => {
    const a = idsDoC4('sustentacao', 'aberta')
    expect(a.length).toBeGreaterThan(idsDoC4('sustentacao', 'fechada').length)
    expect(a).not.toEqual(expect.arrayContaining(['O19']))
  })
})

describe('nome do E7 (decisão do dono, pedido 021)', () => {
  it('o cartão E7 se chama "Entregas por sistema", nunca o nome antigo', () => {
    const e7 = CATALOGO_CARTOES.filter((c) => c.codigo === 'E7')
    expect(e7).toHaveLength(1)
    expect(e7[0]!.rotulo).toBe('Entregas por sistema')
    expect(e7[0]!.rotulo).not.toMatch(/capacidade/i)
  })
})
