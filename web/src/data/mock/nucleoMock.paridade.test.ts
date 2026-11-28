import { describe, expect, it } from 'vitest'
import {
  METRICA_IDS,
  fonteDaMetrica,
  type Dominio,
  type FiltrosFluxo,
  type FiltrosSustentacao,
  type MetricaId,
} from '@metricas-dspd/contratos'
import * as lib from '@metricas-dspd/metricas'
import * as mock from '@metricas-dspd/mock'
import { NucleoMock, paginarO2 } from './nucleoMock'

/**
 * Paridade 1 a 3 da ADR 0021: o núcleo (que roda no Worker e em processo) contra a biblioteca chamada direto sobre a
 * mesma base, atravessando a fronteira de clone. Aqui a "referência" monta os contextos por conta própria, sem o núcleo.
 */
const SEMENTES: (number | undefined)[] = [undefined, 12345]

function referencia(semente: number | undefined) {
  const base = mock.gerarBaseMock(semente === undefined ? {} : { semente })
  const cal = lib.CALENDARIO_PADRAO
  const bmBase = {
    ...base.bm,
    cards: base.bm.cards.map((c) =>
      c.data_acordada === null
        ? c
        : { ...c, data_acordada: lib.fimDoExpediente(lib.diaLocal(c.data_acordada, cal), cal) },
    ),
  }
  const pesq = lib.pesquisa.criarContextoPesquisa(
    mock.gerarPesquisaMock(base.config),
    base.config.hoje,
  )
  const ctx = {
    bm: lib.businessmap.criarContextoBM(bmBase, base.config.hoje, cal),
    ac: lib.acelerato.criarContextoAC(
      base.ac,
      base.config.hoje,
      lib.acelerato.CALENDARIO_SUSTENTACAO_PADRAO,
    ),
    pesq,
  }
  const ext = mock.gerarExtensoesMock({ ...base, bm: bmBase })
  const tambem = mock.gerarExtensaoTambemMock({ ...base, bm: bmBase })
  const hoje = lib.dataIso(lib.instanteDeIso(base.config.hoje, cal), cal)
  const inicioBm = lib.dataIso(lib.minimo(bmBase.cards.map((c) => c.criado_em)), cal)
  const inicioAc = lib.dataIso(lib.minimo(base.ac.chamados.map((c) => c.aberto_em)), cal)
  return { base, ctx, ext, tambem, hoje, inicioBm, inicioAc }
}

const COM_EXT = new Set<MetricaId>([
  'O5',
  'O6',
  'O8',
  'O11',
  'O13',
  'O14',
  'O16',
  'O17',
  'T6',
  'T8',
  'T15',
  'E4',
  'E5',
  'S8',
  'S9',
  'S10',
  'S11',
  'S12',
])
/** A referência passa a extensão a toda métrica do BusinessMap (a biblioteca ignora onde não lê): id faltando na produção quebra a paridade. */
const COM_TAMBEM = (id: MetricaId) => fonteDaMetrica(id) === 'businessmap'

const SEM_FILTRO = (id: MetricaId) => id === 'VISAO_GERAL' || id === 'PV1'

function filtrosDe(id: MetricaId, r: ReturnType<typeof referencia>): object[] {
  if (SEM_FILTRO(id)) return [{}]
  if (id.startsWith('TENDENCIA_')) return [{ dataReferencia: r.hoje }]
  if (fonteDaMetrica(id) === 'acelerato') {
    const padrao: FiltrosSustentacao = { equipe: [], prioridade: [], periodo: { tipo: '6m' } }
    return [padrao, { ...padrao, periodo: { tipo: 'custom', de: r.inicioAc, ate: r.hoje } }]
  }
  const padrao: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
  const filtros: FiltrosFluxo[] = [
    padrao,
    { ...padrao, periodo: { tipo: 'custom', de: r.inicioBm, ate: r.hoje } },
  ]
  // T14 só lê a extensão com exatamente uma equipe ("Todas" devolve semEquipe sem calcular).
  if (id === 'T14') {
    const equipe = r.base.bm.config.equipes[0]
    if (equipe === undefined) throw new Error('base do mock sem equipe para o T14')
    filtros.push({ ...padrao, equipe: [lib.slug(equipe.nome)] })
  }
  return filtros
}

/** Item 2: só objeto simples, array, string, número finito, booleano ou null. */
function formaInvalida(v: unknown, caminho: string): string | null {
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return null
  if (typeof v === 'number') return Number.isFinite(v) ? null : `${caminho}: número não finito`
  if (Array.isArray(v)) {
    for (const [i, x] of v.entries()) {
      const e = formaInvalida(x, `${caminho}[${i}]`)
      if (e) return e
    }
    return null
  }
  if (typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
    for (const [k, x] of Object.entries(v)) {
      const e = formaInvalida(x, `${caminho}.${k}`)
      if (e) return e
    }
    return null
  }
  return `${caminho}: ${typeof v} fora do formato de dados simples`
}

describe.each(SEMENTES)('paridade do núcleo, semente %s', (semente) => {
  it('toda MetricaId: o núcleo clonado é idêntico à biblioteca direta, e o DTO é só dado simples', async () => {
    const r = referencia(semente)
    const nucleo = new NucleoMock(semente === undefined ? {} : { semente })
    for (const id of METRICA_IDS) {
      for (const f of filtrosDe(id, r)) {
        const ctx = COM_TAMBEM(id)
          ? { ...r.ctx, ext: r.ext, tambem: r.tambem }
          : COM_EXT.has(id)
            ? { ...r.ctx, ext: r.ext }
            : r.ctx
        const direto = lib.calcularMetrica(id, f, ctx)
        const esperado = id === 'O2' ? paginarO2(direto as never) : direto
        const obtido = await nucleo.obter(id, f)
        expect(structuredClone(obtido), `${id} ${JSON.stringify(f)}`).toStrictEqual(esperado)
        expect(formaInvalida(obtido, id), id).toBeNull()
      }
    }
  }, 180_000)

  it('opcoesFiltro, criterios, dataReferencia, estadoColeta e historicoColetas', async () => {
    const r = referencia(semente)
    const nucleo = new NucleoMock(semente === undefined ? {} : { semente })
    const cal = lib.CALENDARIO_PADRAO
    const coletas = mock.gerarColetasMock(r.base)
    const versoes = await nucleo.criterios()
    const doms: Dominio[] = ['businessmap', 'acelerato']
    const lidos: unknown[] = [versoes, await nucleo.dataReferencia()]
    for (const d of doms) {
      lidos.push(
        await nucleo.opcoesFiltro(d),
        await nucleo.estadoColeta(d),
        await nucleo.historicoColetas(d, 1),
      )
      expect(await nucleo.estadoColeta(d)).toStrictEqual({
        ...lib.montarEstadoColeta(
          d,
          coletas[d],
          versoes,
          lib.instanteDeIso(r.base.config.hoje, cal),
          mock.foraDoRecorteMock(d, coletas[d]),
        ),
      })
      expect(await nucleo.historicoColetas(d, 1)).toStrictEqual(lib.paginarColetas(coletas[d], 1))
    }
    expect(await nucleo.dataReferencia()).toBe(r.hoje)
    expect((await nucleo.opcoesFiltro('businessmap')).historico).toStrictEqual({
      inicio: r.inicioBm,
      fim: r.hoje,
    })
    expect((await nucleo.opcoesFiltro('acelerato')).historico).toStrictEqual({
      inicio: r.inicioAc,
      fim: r.hoje,
    })
    lidos.forEach((v, i) => {
      expect(formaInvalida(v, `leitura${i}`)).toBeNull()
      expect(structuredClone(v)).toStrictEqual(v)
    })
  }, 60_000)

  it('as 20 primeiras latências são as do sorteio por semente de antes do Worker', async () => {
    const nucleo = new NucleoMock(semente === undefined ? {} : { semente })
    const rng = mock.derivar(semente ?? mock.CONFIG_PADRAO.semente, 'latencia')
    for (let i = 0; i < 20; i++) expect(await nucleo.latencia()).toBe(mock.sortearLatencia(rng))
  })
})

describe('determinismo da base', () => {
  // Hashes regravados (099 D3b): base de de6a8953 para dd6787b1 e Acelerato de 20541e9d para
  // b047a163, pelo dia útil de 528 min da Sustentação (Decisão 13) que o mock lê. O hash das
  // extensões segue o de antes.
  // Regravados de novo (099 K-314 B1): exibir_primeiro_atendimento e exibir_restauracao em
  // config.alvos (base de dd6787b1 para 52378641, Acelerato de b047a163 para 930570e9).
  // Regravada de novo (pedido 105): Intangível deixou de ser classe (base de 52378641 para 61ce1180; Acelerato e extensões iguais).
  // Regravada de novo (pedido 105 E7.184): motivos de bloqueio do BusinessMap (base de b6a3c384 para 88a5c095).
  // E7.210: id 14 Aguardando fornecedor e MOTIVOS_FORNECEDOR (base de 48333a46 para 88a5c095).
  // Regravada de novo (pedido 105, D6): S11 pela Decisão 18b muda o gerador do Acelerato do mock.
  // Regravada de novo (pedido 105, E7.100): a prioridade nativa separa T1, T2, T4, T6, O6 e O24 (base para ef67b23e).
  // Regravada com os pacotes 0.4.0 (semente do mock, 0de8ba1a): base de c2340ec0 para f7a52f35; Acelerato igual; extensão de 82329bc3 para fac7c94b.
  // Regravada no merge da develop nos motivos (pedido 105, E7.253): E7.184 junto do E7.100 (base de ef67b23e e 88a5c095 para c2340ec0).
  // Regravada com os pacotes 0.5.0 (E4.42): origem_campo49 no mock, O14 por Origem da demanda (base de f7a52f35 para 1e620137; Acelerato e extensões iguais).
  // Regravada com os pacotes 0.6.0 (115 K-662): só o hash das extensões mudou (de fac7c94b para 24ebdd3a); base e Acelerato iguais.
  // Regravada com os pacotes 0.10.0 (118 E6.426): base de 1e620137 para 9d6dd8b5 e Acelerato de 797abc95 para a0d024d4; extensoes iguais.
  // Regravada com os pacotes 0.18.0 (121 E1.154, decisão a do dono de 2026-11-28 05:50): base de 9d6dd8b5 para 829a31b4, igual à referência do back (docs/qa/evidencias/hash-base-fase-a.json em origin/develop); Acelerato e extensões iguais.
  it('os hashes da base, do Acelerato e das extensões seguem os de antes', () => {
    const base = mock.gerarBaseMock()
    expect(mock.hashJson(base)).toBe('829a31b4')
    expect(mock.hashJson(base.ac)).toBe('a0d024d4')
    expect(mock.hashJson(mock.gerarExtensaoTambemMock(base))).toBe('24ebdd3a')
  })

  it('a duração do boot é informada e a base do núcleo não altera a gerada (hash estável)', async () => {
    const { bootMs } = await new NucleoMock().iniciar()
    expect(bootMs).toBeGreaterThanOrEqual(0)
    expect(mock.hashJson(mock.gerarBaseMock())).toBe('829a31b4')
  })
})
