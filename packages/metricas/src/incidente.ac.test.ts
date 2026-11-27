import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { METRICAS_SUSTENTACAO, type FiltrosSustentacao } from '@metricas-dspd/contratos'
import { calcularMetrica, type ContextosMetricas } from './calcular'
import { criarContextoBM } from './businessmap/indice'
import { HOJE_TESTE, umaBase } from './businessmap/testing'
import { CALENDARIO_PADRAO, instanteDeIso as t } from './core/calendario'
import { NATUREZA_CONTADA } from './acelerato/comum'
import { calcularS7 } from './acelerato/s7'
import {
  ALVOS_PADRAO,
  calcularS2,
  calcularS3,
  criarContextoAC,
  type BaseAC,
  type Chamado,
} from './acelerato/index'

// Decisão 7a do dono (pedido 113): todo cálculo do Acelerato conta só incidente, e a regra mora só em `selecionarAC`.
// T1: base mista (incidente, requisição, natureza nula) dá o mesmo resultado que a base só com os incidentes, em todas as métricas.
const F: FiltrosSustentacao = { equipe: [], prioridade: [], periodo: { tipo: '12s' } }
const iso = (s: string) => t(s, CALENDARIO_PADRAO)

function chamado(id: string, extra: Partial<Chamado> = {}): Chamado {
  return {
    chamado_id: id,
    organizacao: 'DSPD Sustentação',
    tipo_fila: 'DSPD - SSSC',
    equipe: 'SSSC TOTVS',
    natureza: 'incidente',
    categoria_sistema: 'Protheus - Financeiro',
    excluido: false,
    status: 'Concluído',
    impacto: 'Alto',
    urgencia: 'Baixa',
    prioridade: 'P3',
    prioridade_ajustada_manualmente: false,
    justificativa_ajuste: null,
    aberto_em: iso('2026-09-14T09:00-03:00'),
    primeiro_atendimento_em: iso('2026-09-14T10:00-03:00'),
    restaurado_em: iso('2026-09-15T10:00-03:00'),
    data_finalizado: iso('2026-09-15T10:00-03:00'),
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
  }
}

const PRIOS: readonly ['P1', 'P2', 'P3', 'P4'] = ['P1', 'P2', 'P3', 'P4']
const prio = (i: number): 'P1' | 'P2' | 'P3' | 'P4' => PRIOS[i % 4] ?? 'P3'

const incidentes: Chamado[] = Array.from({ length: 24 }, (_, i) =>
  chamado(`I${i}`, {
    prioridade: prio(i),
    categoria_sistema: i % 3 === 0 ? 'SSSC-I-Protheus' : 'SSSC-I-Fluig',
    aberto_em: iso(`2026-09-${String(1 + (i % 10)).padStart(2, '0')}T09:00-03:00`),
  }),
)
const intrusos: Chamado[] = [
  ...Array.from({ length: 9 }, (_, i) =>
    chamado(`R${i}`, {
      natureza: 'requisicao',
      prioridade: prio(i),
      motivo_encerramento: 'Reclassificado, não é incidente',
    }),
  ),
  ...Array.from({ length: 6 }, (_, i) =>
    chamado(`N${i}`, {
      natureza: null,
      prioridade: prio(i + 1),
      categoria_sistema: 'SSSC-P-Outro',
    }),
  ),
]

const ctxAc = (chamados: Chamado[]) => {
  const base: BaseAC = { chamados, etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } }
  return criarContextoAC(base, HOJE_TESTE, CALENDARIO_PADRAO)
}
const contextos = (chamados: Chamado[]): ContextosMetricas => ({
  bm: criarContextoBM(umaBase([]), HOJE_TESTE, CALENDARIO_PADRAO),
  ac: ctxAc(chamados),
})

describe('K-597 T1: o Acelerato conta só incidente (decisão 7a)', () => {
  // S7 é a exceção da decisão 15b (reclassificação olha todos os chamados) e tem teste próprio abaixo.
  it.each([...METRICAS_SUSTENTACAO.filter((m) => m !== 'S7'), 'VISAO_GERAL' as const])(
    '%s: base mista e base só de incidentes dão o mesmo resultado',
    (id) => {
      const mista = calcularMetrica(id, F as never, contextos([...incidentes, ...intrusos]))
      const so = calcularMetrica(id, F as never, contextos(incidentes))
      expect(JSON.stringify(mista)).toBe(JSON.stringify(so))
    },
  )

  it('S3 conta os 24 incidentes à mão e S2 só os incidentes; requisição e natureza nula ficam fora', () => {
    const s3 = calcularS3(ctxAc([...incidentes, ...intrusos]), F)
    expect(s3.base.n).toBe(24)
    expect(s3.meses.reduce((a, l) => a + l.total, 0)).toBe(24)
    const s2 = calcularS2(ctxAc([...incidentes, ...intrusos]), F)
    expect(s2.base.n).toBe(24)
  })

  it('base sem nenhum incidente não publica nada (n = 0)', () => {
    expect(calcularS3(ctxAc(intrusos), F).base.n).toBe(0)
  })

  it('a constante da regra é incidente', () => {
    expect(NATUREZA_CONTADA).toBe('incidente')
  })
})

// Decisão 15b: o S7 conta todos os chamados na reclassificação; o ajuste de prioridade segue só com incidente.
describe('K-597 S7: exceção da decisão 15b', () => {
  const mista = calcularS7(ctxAc([...incidentes, ...intrusos]), F)
  const so = calcularS7(ctxAc(incidentes), F)

  it('conta requisição reclassificada (R0 a R8) na reclassificação', () => {
    expect(mista.reclassificacaoDeTipo.totais.ocorrencias).toBe(9)
    expect(so.reclassificacaoDeTipo.totais.ocorrencias).toBe(0)
    expect(mista.reclassificacaoDeTipo.totais.total).toBe(24 + 9 + 6)
    expect(mista.base.complemento?.n).toBe(24 + 9 + 6)
  })

  it('conta problema (natureza nula) reclassificado', () => {
    const p = chamado('P0', {
      natureza: null,
      motivo_encerramento: 'Reclassificado, não é incidente',
    })
    const r = calcularS7(ctxAc([...incidentes, p]), F)
    expect(r.reclassificacaoDeTipo.totais.ocorrencias).toBe(1)
  })

  it('o ajuste de prioridade segue só com incidente', () => {
    const aj = chamado('A0', { natureza: 'requisicao', prioridade_ajustada_manualmente: true })
    const r = calcularS7(ctxAc([...incidentes, aj]), F)
    expect(r.ajusteDePrioridade.totais).toEqual(so.ajusteDePrioridade.totais)
    expect(r.base.n).toBe(so.base.n)
  })
})

// T2: a regra de natureza mora só em comum.ts (nenhuma métrica com filtro próprio).
describe('K-597 T2: nenhum filtro de natureza fora de comum.ts', () => {
  it('nenhum arquivo de acelerato/ além de comum.ts compara natureza', () => {
    const dir = new URL('./acelerato/', import.meta.url)
    const arquivos = readdirSync(dir).filter(
      (f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== 'comum.ts',
    )
    expect(arquivos.length).toBeGreaterThan(10)
    for (const f of arquivos) {
      const src = readFileSync(new URL(f, dir), 'utf8')
      // Única exceção declarada: s7.ts usa `selecionarReclassificacaoS7` (comum.ts), sem comparar natureza.
      expect(src, f).not.toMatch(/natureza\s*(===|!==|==|!=)/)
      expect(src, f).not.toMatch(/(===|!==)\s*['"](incidente|requisicao)['"]/)
    }
  })

  it('só o s7.ts usa a exceção da decisão 15b; nenhum outro arquivo a chama', () => {
    const dir = new URL('./acelerato/', import.meta.url)
    const usam = readdirSync(dir)
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== 'comum.ts')
      .filter((f) => readFileSync(new URL(f, dir), 'utf8').includes('selecionarReclassificacaoS7'))
    expect(usam).toEqual(['s7.ts'])
  })
})
