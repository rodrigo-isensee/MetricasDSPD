import { describe, expect, it } from 'vitest'
import { montarEsquemas } from '../src/plataforma/db/esquemas.js'
import { montarApontamento, setorDaPessoa } from '../src/modulos/apontamento/servico.js'
import { ID_SEM_PROJETO } from '@metricas-dspd/contratos'
import { lerCardsIncompletos } from '../src/modulos/apontamento/repositorio.js'
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js'

// K-600 L4b (113): modo equipe do Apontamento no serviço, contra banco falso (o SQL de verdade é provado em `apontamento-modo-equipe.pg.test.ts`).
// Setor da pessoa: CLT pelo centro vigente na data (lista do RH), terceiro pelo quadro do lançamento (21a); equipe pelo card (19a).
const S = montarEsquemas('')
const AGORA = new Date('2026-11-26T15:00:00Z')
type L = {
  data: string
  segundos: number
  pessoa_ref: string | null
  equipe: string | null
  quadro_id: string | null
}
const l = (o: Partial<L> & Pick<L, 'pessoa_ref'>): Record<string, unknown> => ({
  data: '2026-11-10',
  segundos: 3600,
  subgrupo: 'desenvolvimento',
  flags: 0,
  em_subtarefa: false,
  projeto_id: '900',
  projeto_titulo: 'Projeto',
  fora: false,
  tipo: 'Melhoria',
  type_id: '5',
  equipe: 'Time A',
  quadro_id: '27',
  ...o,
})
// p1 = CLT do centro 65305 (Sistemas Corporativos, quadro 23); lança em card do quadro 27 (Plataformas), do Time B, e em card do quadro 23.
// p2 = terceiro: 1 h no quadro 31 (Ciência de Dados) e 2 h no quadro 27 (Plataformas). p3 = fora do DSPD (Outra área).
const LINHAS = [
  l({ pessoa_ref: '1', quadro_id: '27', equipe: 'Time B', segundos: 3600 }),
  l({ pessoa_ref: '1', quadro_id: '23', equipe: 'Time A', segundos: 7200 }),
  l({ pessoa_ref: '2', quadro_id: '31', equipe: 'Time C', segundos: 1800 }),
  l({ pessoa_ref: '2', quadro_id: '27', equipe: 'Time B', segundos: 900 }),
  l({ pessoa_ref: '3', quadro_id: '23', equipe: 'Time A', segundos: 600 }),
]
const QUADROS = [
  { codigo: '23', rotulo: 'Sistemas Corporativos' },
  { codigo: '27', rotulo: 'Plataformas' },
  { codigo: '31', rotulo: 'Ciência de Dados' },
  { codigo: '79', rotulo: 'Marketing e Vendas' },
  { codigo: '80', rotulo: 'Financeiro' },
]
const CENTROS = [{ codigo: '65305', rotulo: 'Sistemas Corporativos' }]

function db(
  vigencias: { pessoa_ref: string; centro_custo: string; de: string; ate: string | null }[],
  linhas = LINHAS,
) {
  return criarDublePg((c: Chamada): Resposta => {
    const t = c.texto
    if (t.includes('apt_pessoa_time')) return ['1', '2'].map((pessoa_ref) => ({ pessoa_ref }))
    if (t.includes('ref_pessoa_setor')) return vigencias
    if (t.includes('FROM dspd_bm.ref_dominio'))
      return c.valores[0] === 'setor_centro_custo' ? CENTROS : QUADROS
    if (t.includes('ctl_apontamento_cobertura')) return []
    if (t.includes('SELECT DISTINCT equipe FROM dspd_bm.dim_card'))
      return ['Time A', 'Time B', 'Time C'].map((equipe) => ({ equipe }))
    if (t.includes('fato_apontamento h')) return [{ tipo: 'Melhoria', type_id: '5' }]
    if (t.includes('FROM dspd_bm.fato_apontamento f')) return linhas
    if (t.includes('min(data_apontamento)')) return [{ inicio: '2026-01-05', fim: '2026-11-20' }]
    if (t.includes('FROM dspd_bm.ref_apontamento_subgrupo'))
      return [{ codigo: 'desenvolvimento', rotulo: 'Desenvolvimento' }]
    return []
  })
}
const CLT_1 = [{ pessoa_ref: '1', centro_custo: '65305', de: '2026-11-23', ate: null }]
const consulta = async (d: ReturnType<typeof db>, q: Record<string, unknown>) =>
  montarApontamento({ db: d.pool, S, agora: () => AGORA, nomesReais: false }, {
    nivelMatriz: 'tipo',
    ...q,
  } as never)

describe('setorDaPessoa (22a: a lista vale para trás; depois de fechada volta a terceiro)', () => {
  const centros = new Map([['65305', 'Sistemas Corporativos']])
  const v = (de: string, ate: string | null, centro = '65305') => ({
    pessoaRef: '1',
    centro,
    de,
    ate,
  })
  it('sem linha na lista: terceiro (undefined)', () =>
    expect(setorDaPessoa(undefined, '2026-11-10', centros)).toBeUndefined())
  it('no intervalo entre duas vigências a pessoa é terceira', () => {
    const vig = [v('2026-11-01', '2026-11-05'), v('2026-11-15', null)]
    expect(setorDaPessoa(vig, '2026-11-03', centros)?.id).toBe('sistemas-corporativos')
    expect(setorDaPessoa(vig, '2026-11-10', centros)).toBeUndefined()
    expect(setorDaPessoa(vig, '2026-11-20', centros)?.id).toBe('sistemas-corporativos')
  })
  it('antes da primeira vigência vale a primeira; na vigência, o centro; depois de fechada, terceiro', () => {
    const vig = [v('2026-11-23', '2026-12-01'), v('2026-12-02', null, '1')]
    expect(setorDaPessoa(vig, '2026-01-05', centros)).toEqual({
      id: 'sistemas-corporativos',
      rotulo: 'Sistemas Corporativos',
    })
    expect(setorDaPessoa(vig, '2026-11-30', centros)?.id).toBe('sistemas-corporativos')
    expect(setorDaPessoa(vig, '2026-12-05', centros)?.id).toBe('sem-setor') // centro 1 fora do mapa
    expect(setorDaPessoa([v('2026-11-23', '2026-11-24')], '2026-11-30', centros)).toBeUndefined()
  })
  it('rótulo fora da lista fechada: Sem setor', () =>
    expect(
      setorDaPessoa([v('2026-11-01', null)], '2026-11-10', new Map([['65305', 'Setor Inventado']]))
        ?.id,
    ).toBe('sem-setor'))
})

describe('montarApontamento no modo equipe', () => {
  it('CLT entra com todas as horas no setor do centro, em qualquer quadro; terceiro só com as horas do quadro do setor; Outra área entra pelo setor do quadro do card (P-K600-5)', async () => {
    const r = await consulta(db(CLT_1), { modo: 'equipe', setor: ['sistemas-corporativos'] })
    expect(r.kpis).toMatchObject({ segundos: 3600 + 7200 + 600, apontamentos: 3 }) // as 2 do CLT e a da Outra área (quadro 23); nada do terceiro (quadros 31 e 27)
    const p = await consulta(db(CLT_1), { modo: 'equipe', setor: ['plataformas'] })
    expect(p.kpis).toMatchObject({ segundos: 900, apontamentos: 1 }) // só a hora do terceiro no quadro 27; o CLT é de outro setor
    const c = await consulta(db(CLT_1), { modo: 'equipe', setor: ['ciencia-de-dados'] })
    expect(c.kpis).toMatchObject({ segundos: 1800, apontamentos: 1 })
  })
  it('equipe vale pelo card, dentro do setor da pessoa (19a)', async () => {
    const r = await consulta(db(CLT_1), {
      modo: 'equipe',
      setor: ['sistemas-corporativos'],
      equipe: ['time-b'],
    })
    expect(r.kpis).toMatchObject({ segundos: 3600, apontamentos: 1 })
  })
  it('setor sem ninguém: recorte vazio, nunca "tudo"', async () => {
    const r = await consulta(db(CLT_1), { modo: 'equipe', setor: ['financeiro'] })
    expect(r.kpis).toMatchObject({ segundos: 0, apontamentos: 0 })
  })
  it('opções batem com o recorte: setor da Outra área é oferecido e devolve horas; linha sem pessoa não gera opção', async () => {
    const extras = [
      ...LINHAS,
      l({ pessoa_ref: '3', quadro_id: '79', equipe: 'Time D', segundos: 300 }),
      l({ pessoa_ref: null, quadro_id: '80', equipe: 'Time E', segundos: 300 }),
    ]
    const r = await consulta(db(CLT_1, extras), { modo: 'equipe' })
    const setores = r.opcoes.setores?.map((s) => s.id) ?? []
    expect(setores).toContain('marketing-e-vendas')
    expect(setores).not.toContain('financeiro')
    expect(r.opcoes.equipes?.map((e) => e.id)).not.toContain('time-e')
    for (const setor of setores) {
      const x = await consulta(db(CLT_1, extras), { modo: 'equipe', setor: [setor] })
      expect(x.kpis.apontamentos, setor).toBeGreaterThan(0)
    }
    const m = await consulta(db(CLT_1, extras), { modo: 'equipe', setor: ['marketing-e-vendas'] })
    expect(m.kpis).toMatchObject({ segundos: 300, apontamentos: 1 })
    expect(m.opcoes.equipes?.map((e) => e.id)).toEqual(['time-d'])
  })
  it('opções do modo: setores da pessoa e equipes só do setor escolhido; sem Outra área', async () => {
    const r = await consulta(db(CLT_1), { modo: 'equipe', setor: ['sistemas-corporativos'] })
    expect(r.opcoes.setores?.map((s) => s.id)).toEqual([
      'ciencia-de-dados',
      'plataformas',
      'sistemas-corporativos',
    ])
    expect(r.opcoes.equipes?.map((e) => e.id)).toEqual(['time-a', 'time-b'])
  })
  it('cards incompletos seguem o recorte por pessoa (refs sem prefixo, [] quando vazio) e não levam o setor do card', async () => {
    const d = db(CLT_1)
    await consulta(d, { modo: 'equipe', setor: ['sistemas-corporativos'] })
    const q = d.chamadas.find((x) => x.texto.includes('ctl_apontamento_cobertura'))
    expect(q?.valores.slice(6)).toEqual([null, false, [], false, ['1']])
    const v = db(CLT_1)
    await consulta(v, { modo: 'equipe', setor: ['marketing-e-vendas'] })
    expect(
      v.chamadas.find((x) => x.texto.includes('ctl_apontamento_cobertura'))?.valores[10],
    ).toEqual([])
  })
  it('incompletos com equipe: só equipe, ou setor e equipe juntos (setor e equipe nunca na mesma linha: nada)', async () => {
    const refs = async (q: Record<string, unknown>) => {
      const d = db(CLT_1)
      await consulta(d, { modo: 'equipe', ...q })
      return d.chamadas.find((x) => x.texto.includes('ctl_apontamento_cobertura'))?.valores[10]
    }
    expect(await refs({ equipe: ['time-b'] })).toEqual(['1', '2'])
    expect(await refs({ setor: ['sistemas-corporativos'], equipe: ['time-b'] })).toEqual(['1'])
    expect(await refs({ setor: ['ciencia-de-dados'], equipe: ['time-b'] })).toEqual([])
  })
  it('sem modo ou no modo projeto: nada muda (setor do card, sem leitura da lista do RH, sem recorte por pessoa)', async () => {
    for (const q of [{ setor: ['plataformas'] }, { modo: 'projeto', setor: ['plataformas'] }]) {
      const d = db(CLT_1)
      const r = await consulta(d, q)
      expect(r.kpis).toMatchObject({ segundos: 3600 + 900, apontamentos: 2 }) // lançamentos em cards do quadro 27, de qualquer pessoa
      expect(d.chamadas.some((x) => x.texto.includes('ref_pessoa_setor'))).toBe(false)
      expect(
        d.chamadas.find((x) => x.texto.includes('ctl_apontamento_cobertura'))?.valores[10],
      ).toBeNull()
    }
  })
  it('a resposta não ganha campo de pessoa nem de vínculo', async () => {
    const r = await consulta(db(CLT_1), { modo: 'equipe', setor: ['sistemas-corporativos'] })
    const texto = JSON.stringify(r)
    expect(texto).not.toMatch(/65305|centro|vigente|clt|terceir/i)
  })
  it('repositório direto: sem-projeto ($10) e pessoas ($11) juntos vão cada um à sua posição (falha se trocar 10 e 11)', async () => {
    const d = criarDublePg(() => [])
    await lerCardsIncompletos(
      d.pool,
      S,
      '2026-11-01',
      '2026-11-30',
      [ID_SEM_PROJETO, '900'],
      undefined,
      undefined,
      undefined,
      ['1', '2'],
    )
    const v = d.chamadas[0]!.valores
    expect(v).toHaveLength(11)
    expect(v[2]).toEqual(['900'])
    expect(v[9]).toBe(true)
    expect(v[10]).toEqual(['1', '2'])
    expect(d.chamadas[0]!.texto).toMatch(/\$10::boolean AND f\.iniciativa_card_id IS NULL/)
    expect(d.chamadas[0]!.texto).toMatch(
      /\$11::bigint\[\] IS NULL OR f\.pessoa_ref = ANY\(\$11::bigint\[\]\)/,
    )
    const sem = criarDublePg(() => [])
    await lerCardsIncompletos(
      sem.pool,
      S,
      '2026-11-01',
      '2026-11-30',
      undefined,
      undefined,
      undefined,
      undefined,
      [],
    )
    expect(sem.chamadas[0]!.valores.slice(9)).toEqual([false, []])
  })
})
