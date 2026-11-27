import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO, criarCalendario } from './core/calendario'
import { criarContextoAC, type BaseAC, ALVOS_PADRAO } from './acelerato'
import { criarContextoBM, type BaseBM } from './businessmap'
import { HOJE_TESTE, trilhaSimples, umaBase } from './businessmap/testing'
import { calcularVisaoGeral } from './visaoGeral'

// K-686 (pedido 118, W3-1): sem limite de WIP no recorte a Visão geral não leva número do O1 e diz que não há limite;
// com limite, o indicador segue como antes (sem a marca).
const acVazio: BaseAC = { chamados: [], etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } }
const trilha = trilhaSimples(
  '2026-09-01T09:00-03:00',
  '2026-09-01T10:00-03:00',
  '2026-09-02T08:00-03:00',
  '2026-09-30T17:00-03:00',
).slice(0, 3)

function base(limiteFluxo: Record<string, number>, porColuna: boolean): BaseBM {
  const b = umaBase([{ id: 'W1', criado: '2026-09-01T09:00-03:00', trilha }])
  return {
    ...b,
    config: {
      ...b.config,
      limite_wip_fluxo: limiteFluxo,
      ...(porColuna ? { limite_wip_por_coluna: true } : {}),
    },
  }
}
const o1De = (b: BaseBM, cal = CALENDARIO_PADRAO) => {
  const r = calcularVisaoGeral(
    criarContextoBM(b, HOJE_TESTE, cal),
    criarContextoAC(acVazio, HOJE_TESTE, cal),
  )
  const o1 = r.niveis
    .find((n) => n.nivel === 'operacional')
    ?.indicadores.find((i) => i.codigo === 'O1')
  if (o1 === undefined) throw new Error('O1 ausente da Visão geral')
  return { r, o1 }
}

describe('K-686 O1 na Visão geral sem limite', () => {
  it('sem limite no recorte: valor nulo, sem meta e marca `semLimite`; nenhum alerta do O1', () => {
    const { r, o1 } = o1De(base({}, true))
    expect(o1.valor).toBeNull()
    expect(o1.status).toBe('sem-meta')
    expect(o1.semLimite).toBe(true)
    expect(r.alertas.some((a) => a.codigo === 'O1_WIP_ACIMA_LIMITE')).toBe(false)
  })
  it('com limite no recorte: sem a marca `semLimite`', () => {
    const { o1 } = o1De(base({ 'Equipe A': 5 }, false))
    expect(o1).not.toHaveProperty('semLimite')
  })
  // A1 do QA (M3): com limite e poucos dias úteis (1 a 19) o O1 é insuficiente e `statusMeta` também é `sem-referencia`; a marca não pode sair.
  it('com limite e poucos dias úteis na janela: sem a marca `semLimite` (amostra pequena não é sem limite)', () => {
    const feriados: string[] = []
    for (let d = new Date('2026-07-01T12:00:00Z'); d <= new Date('2026-12-31T12:00:00Z');) {
      const iso = d.toISOString().slice(0, 10)
      if (iso < '2026-10-05' || iso > '2026-10-09') feriados.push(iso)
      d = new Date(d.getTime() + 86_400_000)
    }
    const { r, o1 } = o1De(
      base({ 'Equipe A': 5 }, false),
      criarCalendario({ feriados: new Set(feriados) }),
    )
    expect(o1.base.n).toBeGreaterThanOrEqual(1)
    expect(o1.base.n).toBeLessThan(20)
    expect(o1.valor).toBeNull()
    expect(o1).not.toHaveProperty('semLimite')
    expect(r.alertas.some((a) => a.codigo === 'O1_WIP_ACIMA_LIMITE')).toBe(false)
  })
})
