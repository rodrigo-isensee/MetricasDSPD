import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { FiltrosSustentacao } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  ALVOS_PADRAO,
  calcularEIAcelerato,
  calcularO17,
  calcularS1,
  calcularS10,
  calcularS11,
  calcularS12,
  calcularS2,
  calcularS3,
  calcularS4,
  calcularS5,
  calcularS6,
  calcularS7,
  calcularS8,
  calcularS9,
  calcularTendenciaSust,
  criarContextoAC,
  type BaseAC,
  type Chamado,
} from './index'
import { selecionarReclassificacaoS7 } from './comum'
import { calcularMetrica, type ContextosMetricas } from '../calcular'

// K-664 B3a: recorte por setor na biblioteca do Acelerato (interseção com equipe; setor só recorta).
const HOJE = '2026-10-09T18:00:00-03:00'
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const F = (extra: Partial<FiltrosSustentacao> = {}): FiltrosSustentacao => ({
  equipe: [],
  prioridade: [],
  periodo: { tipo: '12s' },
  ...extra,
})

const chamado = (i: number, equipe: string, extra: Partial<Chamado> = {}): Chamado => ({
  chamado_id: `T${String(i)}`,
  organizacao: 'DSPD Sustentação',
  tipo_fila: 'DSPD - SSSC',
  equipe,
  natureza: 'incidente',
  categoria_sistema: 'Protheus - Financeiro',
  excluido: false,
  status: 'Concluído',
  impacto: 'Alto',
  urgencia: 'Baixa',
  prioridade: 'P3',
  prioridade_ajustada_manualmente: false,
  justificativa_ajuste: null,
  aberto_em: t('2026-09-14T09:00-03:00'),
  primeiro_atendimento_em: t('2026-09-14T09:30-03:00'),
  restaurado_em: t('2026-09-15T17:00-03:00'),
  data_finalizado: t('2026-09-15T17:00-03:00'),
  status_sla_r: 'REALIZADO_NO_PRAZO',
  status_sla_pa: 'NO_PRAZO',
  motivo_escalacao: null,
  motivo_pendencia_atual: null,
  previsao_retorno: null,
  motivo_encerramento: 'Resolução definitiva',
  avaliacao_problema: null,
  excecao_sla_registro_posterior: false,
  incidente_critico_coordenado: false,
  nivel_resolucao: 'N1',
  ...extra,
})

// Equipes A (3 chamados) e B (2) no setor X; C (4) no setor Y; D (1) sem setor.
const MAPA = [
  { equipe: 'Equipe A', setor: 'Setor X' },
  { equipe: 'Equipe B', setor: 'Setor X' },
  { equipe: 'Equipe C', setor: 'Setor Y' },
]
const chamados = (): Chamado[] => [
  ...[0, 1, 2].map((i) => chamado(i, 'Equipe A')),
  ...[3, 4].map((i) => chamado(i, 'Equipe B')),
  ...[5, 6, 7, 8].map((i) => chamado(i, 'Equipe C')),
  chamado(9, 'Equipe D'),
]
const ctxDe = (mapa: BaseAC['config']['setores_equipe'], cs = chamados()) =>
  criarContextoAC(
    {
      chamados: cs,
      etapas: [],
      config: { alvos: ALVOS_PADRAO, criterios: [], ...(mapa && { setores_equipe: mapa }) },
    },
    HOJE,
    CALENDARIO_PADRAO,
  )
const total = (r: { base: { n: number } }) => r.base.n

describe('recorte por setor (K-664 B3a)', () => {
  it('setor X dá o mesmo que as equipes A e B', () => {
    const ctx = ctxDe(MAPA)
    expect(calcularS3(ctx, F({ setor: ['setor-x'] }))).toEqual(
      calcularS3(ctx, F({ equipe: ['equipe-a', 'equipe-b'] })),
    )
    expect(total(calcularS3(ctx, F({ setor: ['setor-x'] })))).toBe(5)
  })

  it('setor e equipe são interseção: setor X com a equipe C dá recorte vazio', () => {
    const r = calcularS3(ctxDe(MAPA), F({ setor: ['setor-x'], equipe: ['equipe-c'] }))
    expect(total(r)).toBe(0)
  })

  it('os dois setores dão o mesmo que "Todos" menos a equipe sem setor', () => {
    const ctx = ctxDe(MAPA)
    expect(total(calcularS3(ctx, F({ setor: ['setor-x', 'setor-y'] })))).toBe(9)
    expect(total(calcularS3(ctx, F()))).toBe(10)
    const todasComSetor = ctxDe([...MAPA, { equipe: 'Equipe D', setor: 'Setor Y' }])
    expect(calcularS3(todasComSetor, F({ setor: ['setor-x', 'setor-y'] }))).toEqual(
      calcularS3(todasComSetor, F()),
    )
  })

  it('setor desconhecido dá n = 0 sem erro', () => {
    expect(total(calcularS3(ctxDe(MAPA), F({ setor: ['nao-existe'] })))).toBe(0)
  })

  it('sem mapa na config, setor dá vazio e "Todos" segue igual', () => {
    const semMapa = ctxDe(undefined)
    expect(total(calcularS3(semMapa, F({ setor: ['setor-x'] })))).toBe(0)
    expect(calcularS3(semMapa, F())).toEqual(calcularS3(ctxDe(MAPA), F()))
  })

  it('o nome da equipe e do setor casa pelo slug, sem depender de caixa ou acento', () => {
    const ctx = ctxDe([{ equipe: 'EQUIPE a', setor: 'Setor  X' }])
    expect(total(calcularS3(ctx, F({ setor: ['setor-x'] })))).toBe(3)
  })

  it('propriedade: com setor ausente ou vazio, todas as métricas da Sustentação dão o resultado de antes, com e sem mapa', () => {
    const calculos: ((c: ReturnType<typeof ctxDe>, f: FiltrosSustentacao) => unknown)[] = [
      calcularS1,
      calcularS2,
      calcularS3,
      calcularS4,
      calcularS5,
      calcularS6,
      calcularS7,
      (c, f) => calcularS8(c, f),
      calcularS9,
      calcularS10,
      calcularS11,
      (c, f) => calcularS12(c, f),
      (c, f) => calcularO17(c, f),
      calcularEIAcelerato,
      (c, f) => calcularTendenciaSust(c, f.equipe, f.setor ?? []),
    ]
    const antes = ctxDe(undefined)
    const com = ctxDe(MAPA)
    for (const calc of calculos) {
      const base = calc(antes, F())
      expect(calc(com, F())).toEqual(base)
      expect(calc(com, F({ setor: [] }))).toEqual(base)
    }
  })

  it('setor ausente dá o resultado do código da base 644c2b6f8 (resumo sha256 de cada métrica, medido naquele código)', () => {
    // Gerado rodando estas mesmas 15 chamadas, com a mesma base de chamados, no código de 644c2b6f8 (antes do setor).
    const DE_ANTES = [
      '432b8648f0aad60c',
      'aa45681b374b7ffb',
      '55b5559a933e127d',
      'a5dde997b6cfb2d6',
      'b24a10ce159e1301',
      '8ebe7cbb52f7fdab',
      'd894367ea3033da7',
      'be6930c8bb9b8241',
      '93b48bcca73162ab',
      'd28ff28fd537b684',
      '89d8e9ea88c9b1a9',
      '8b7470bf808449d9',
      'dd07aff25c736fa5',
      '2c20ca8047eae77e',
      '1352893d9d754134',
    ]
    const chamadas: ((c: ReturnType<typeof ctxDe>, f: FiltrosSustentacao) => unknown)[] = [
      calcularS1,
      calcularS2,
      calcularS3,
      calcularS4,
      calcularS5,
      calcularS6,
      calcularS7,
      // O S8 ganhou o campo aditivo `abertos` (K-892, K-940; mesmo valor de `encerrados`, sem mudar regra): sai do resumo
      // para o hash continuar medindo o resultado do código de 644c2b6f8.
      (c, f) => {
        const r = calcularS8(c, f)
        return { ...r, meses: r.meses.map(({ abertos: _abertos, ...resto }) => resto) }
      },
      calcularS9,
      calcularS10,
      calcularS11,
      (c, f) => calcularS12(c, f),
      (c, f) => calcularO17(c, f),
      calcularEIAcelerato,
      (c, f) => calcularTendenciaSust(c, f.equipe),
    ]
    const resumo = (c: ReturnType<typeof ctxDe>, f: FiltrosSustentacao) =>
      chamadas.map((k) =>
        createHash('sha256')
          .update(JSON.stringify(k(c, f)))
          .digest('hex')
          .slice(0, 16),
      )
    expect(resumo(ctxDe(undefined), F())).toEqual(DE_ANTES)
    expect(resumo(ctxDe(MAPA), F())).toEqual(DE_ANTES)
    expect(resumo(ctxDe(MAPA), F({ setor: [] }))).toEqual(DE_ANTES)
  })

  it('a tendência da Sustentação respeita o setor', () => {
    const ctx = ctxDe(MAPA)
    expect(calcularTendenciaSust(ctx, [], ['setor-x'])).toEqual(
      calcularTendenciaSust(ctx, ['equipe-a', 'equipe-b']),
    )
    expect(calcularTendenciaSust(ctx, [], ['setor-x']).base.n).toBe(5)
    expect(calcularTendenciaSust(ctx, [], [])).toEqual(calcularTendenciaSust(ctx))
  })

  it('o despacho da TENDENCIA_SUST repassa o setor (sem a linha em calcular.ts o filtro seria ignorado)', () => {
    const c = { ac: ctxDe(MAPA) } as unknown as ContextosMetricas
    const porSetor = calcularMetrica('TENDENCIA_SUST', { setor: ['setor-x'] }, c)
    expect(porSetor).toEqual(
      calcularMetrica('TENDENCIA_SUST', { equipe: ['equipe-a', 'equipe-b'] }, c),
    )
    expect(porSetor).not.toEqual(calcularMetrica('TENDENCIA_SUST', {}, c))
  })

  it('a reclassificação do S7 também respeita o setor (qualquer natureza)', () => {
    const cs = [
      ...chamados(),
      chamado(10, 'Equipe C', { natureza: 'requisição' as Chamado['natureza'] }),
    ]
    const ctx = ctxDe(MAPA, cs)
    expect(selecionarReclassificacaoS7(ctx, F({ setor: ['setor-x'] }))).toHaveLength(5)
    expect(selecionarReclassificacaoS7(ctx, F({ setor: ['setor-y'] }))).toHaveLength(5)
    expect(selecionarReclassificacaoS7(ctx, F())).toHaveLength(11)
  })

  it('guarda: nada em acelerato/ agrupa, conta ou ordena por setor, nem cita o setor do BusinessMap', () => {
    const dir = new URL('.', import.meta.url).pathname
    const fontes = readdirSync(dir).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'))
    for (const n of fontes) {
      const f = readFileSync(`${dir}${n}`, 'utf8')
      expect(f, n).not.toMatch(/slugSetor|setorDoQuadro|setor_quadro|dspd_bm/)
      expect(f, n).not.toMatch(
        /GROUP BY|porSetor|Map<[^>]*[sS]etor|\.sort\([^)]*[sS]etor|\.reduce\([^)]*[sS]etor|count\([^)]*setor/,
      )
    }
  })
})
