import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularE5 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

// QA do K-741 (P-118-D, 4a): o E5 publica a previsão do portfólio e nenhuma data por projeto.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const proj = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  gran: 'projeto',
  criado: '2026-06-01T09:00-03:00',
  trilha: [
    ['Aguardando priorização', '2026-06-01T09:00-03:00'],
    ['Pronto para desenvolver', '2026-06-02T09:00-03:00'],
    ['Em desenvolvimento', '2026-07-01T09:00-03:00'],
  ],
  ...extra,
})
const aberta = (id: string, pai: string, criado = '2026-06-10T09:00-03:00'): EspecCard => ({
  id,
  gran: 'frente',
  pai,
  criado,
  trilha: [['Aguardando priorização', criado]],
})
// 25 frentes concluídas em 25 dias úteis distintos de agosto a setembro (dentro das 12 semanas)
const concluidas = (n: number): EspecCard[] =>
  Array.from({ length: n }, (_, i) => {
    const d = 1 + (i % 28)
    const mes = i < 28 ? '08' : '09'
    const dd = String(d).padStart(2, '0')
    return {
      id: `C${i}`,
      gran: 'frente' as const,
      pai: 'PX',
      criado: `2026-06-03T09:00-03:00`,
      trilha: trilhaSimples(
        `2026-06-03T09:00-03:00`,
        `2026-06-04T09:00-03:00`,
        `2026-06-05T09:00-03:00`,
        `2026-${mes}-${dd}T15:00-03:00`,
      ),
    }
  })
const e5De = (e: EspecCard[], f: FiltrosFluxo = F) =>
  calcularE5(criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO), f)

describe('E5 portfólio (K-741)', () => {
  it('sem frente restante: previsão nula, zero frentes, projeto ainda conta', () => {
    const e5 = e5De([proj('P1'), ...concluidas(25)])
    expect(e5.portfolio?.projetosEmAndamento).toBeGreaterThanOrEqual(1)
    expect(e5.portfolio?.frentesRestantes).toBe(0)
    expect(e5.portfolio?.previsao).toBeNull()
    expect(e5.projetos).toEqual([])
  })

  it('uma frente restante e vazão suficiente: previsão ok com itens = 1 e p50<=p85<=p95', () => {
    const e5 = e5De([proj('P1'), aberta('F1', 'P1'), ...concluidas(25)])
    expect(e5.portfolio?.frentesRestantes).toBe(1)
    const p = e5.portfolio?.previsao
    expect(p?.status).toBe('ok')
    if (p?.status === 'ok') {
      expect(p.valor.itens).toBe(1)
      expect(p.valor.granularidade).toBe('semana')
      expect(p.valor.periodos.p50).toBeLessThanOrEqual(p.valor.periodos.p85)
      expect(p.valor.periodos.p85).toBeLessThanOrEqual(p.valor.periodos.p95)
    }
  })

  it('soma as restantes de vários projetos e conta só as criadas depois do início como adicionadas', () => {
    const e5 = e5De([
      proj('P1'),
      proj('P2'),
      aberta('F1', 'P1'),
      aberta('F2', 'P1', '2026-08-02T09:00-03:00'),
      aberta('F3', 'P2', '2026-09-02T09:00-03:00'),
      aberta('F4', 'P2'),
      ...concluidas(25),
    ])
    expect(e5.portfolio).toMatchObject({
      projetosEmAndamento: 2,
      frentesRestantes: 4,
      frentesAdicionadasAposInicio: 2,
    })
    const p = e5.portfolio?.previsao
    if (p?.status === 'ok') expect(p.valor.itens).toBe(4)
  })

  it('frente de projeto concluído ou fora do andamento não entra nas restantes', () => {
    const concluido = proj('PC')
    concluido.trilha = trilhaSimples(
      '2026-06-01T09:00-03:00',
      '2026-06-02T09:00-03:00',
      '2026-07-01T09:00-03:00',
      '2026-08-20T09:00-03:00',
    )
    const e5 = e5De([proj('P1'), concluido, aberta('F1', 'P1'), aberta('FX', 'PC')])
    expect(e5.portfolio?.projetosEmAndamento).toBe(1)
    expect(e5.portfolio?.frentesRestantes).toBe(1)
  })

  it('filtro que zera o portfólio: sem projetos, zero frentes, previsão nula e sem projetos por linha', () => {
    const e5 = e5De([proj('P1', { sistema: 'Protheus' }), aberta('F1', 'P1')], {
      ...F,
      sistema: ['SistemaInexistente'],
    })
    expect(e5.portfolio).toMatchObject({
      projetosEmAndamento: 0,
      frentesRestantes: 0,
      frentesAdicionadasAposInicio: 0,
      previsao: null,
    })
    expect(e5.projetos).toEqual([])
  })

  it('vazão pequena (menos de 20 frentes): a previsão não é publicada como ok, nunca inventa data', () => {
    const e5 = e5De([proj('P1'), aberta('F1', 'P1'), ...concluidas(5)])
    expect(e5.portfolio?.frentesRestantes).toBe(1)
    expect(e5.portfolio?.previsao?.status).not.toBe('ok')
  })

  it('determinismo: duas chamadas dão o mesmo portfólio', () => {
    const e = [proj('P1'), aberta('F1', 'P1'), ...concluidas(25)]
    expect(e5De(e).portfolio).toEqual(e5De(e).portfolio)
  })
})
