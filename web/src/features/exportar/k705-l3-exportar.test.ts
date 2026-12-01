import { beforeAll, describe, expect, it } from 'vitest'
import type {
  FiltrosFluxo,
  FiltrosSustentacao,
  OpcoesFiltro,
  ResultadoVisaoGeral,
} from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { blocosVisaoGeral, construirBloco, contextoDosDados, semIndiceSust } from './modelo'
import { notaDaMetrica } from './notas'

const fonte = new MockFonteMetricas({ latenciaMs: 0 })
const SUST: FiltrosSustentacao = { equipe: [], prioridade: [], periodo: { tipo: '6m' } }
const FLUXO: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const CONTEXTO = contextoDosDados(undefined, [], false)
let opcoesAc: OpcoesFiltro
let opcoesBm: OpcoesFiltro
beforeAll(async () => {
  opcoesAc = await fonte.opcoesFiltro('acelerato')
  opcoesBm = await fonte.opcoesFiltro('businessmap')
}, 60000)

/** A tabela lê as colunas da primeira linha: o teste põe um segmento publicável (n >= 20) na frente. */
const comPublicavelPrimeiro = <T extends { estatistica: { status: string } }>(l: T[]): T[] => [
  ...l.filter((x) => x.estatistica.status === 'ok'),
  ...l.filter((x) => x.estatistica.status !== 'ok'),
]

const colunas = (t: { colunas: string[] } | null) => (t?.colunas ?? []).join('|').toLowerCase()

describe('K-705 L3: exportação da espera da Sustentação sem índice', () => {
  it('o bloco EI_SUST tem as três partes e nenhuma coluna de índice ou de acima de 50%', async () => {
    const dto = await fonte.obter('EI_SUST', SUST)
    dto.segmentos = comPublicavelPrimeiro(dto.segmentos)
    const b = construirBloco({
      id: 'EI_SUST',
      dto,
      filtros: SUST,
      opcoes: opcoesAc,
      nota: notaDaMetrica('EI_SUST'),
      contexto: CONTEXTO,
    })
    const c = colunas(b.tabela)
    expect(c).toContain('fila inicial')
    expect(c).toContain('espera')
    expect(c).not.toMatch(/indice|índice|acima de50|acima de 50/)
    expect(JSON.stringify(b.tabela)).not.toMatch(/indice/i)
  })

  it('o bloco EI_FL1 continua com o índice (a API e os níveis do BusinessMap não mudam)', async () => {
    const dto = await fonte.obter('EI_FL1', FLUXO)
    const b = construirBloco({
      id: 'EI_FL1',
      dto,
      filtros: FLUXO,
      opcoes: opcoesBm,
      nota: notaDaMetrica('EI_FL1'),
      contexto: CONTEXTO,
    })
    expect(colunas(b.tabela)).toContain('indice pct')
  })

  it('a espera da SUST na Visão geral sai sem índice; a do FL1 mantém', async () => {
    const vg: ResultadoVisaoGeral = await fonte.obter('VISAO_GERAL', {})
    for (const e of vg.esperaInvisivel) e.segmentos = comPublicavelPrimeiro(e.segmentos)
    const blocos = blocosVisaoGeral(vg, [], () => CONTEXTO)
    const sust = blocos.find((x) => x.id === 'VISAO_GERAL_EI_SUST')!
    const fl1 = blocos.find((x) => x.id === 'VISAO_GERAL_EI_FL1')!
    expect(colunas(sust.tabela)).not.toMatch(/indice|acima de50/)
    expect(colunas(sust.tabela)).toContain('fila inicial')
    expect(colunas(fl1.tabela)).toContain('indice pct')
  })

  it('semIndiceSust só tira indicePct e acimaDe50 das medianas e não muda a entrada', () => {
    const dto = {
      segmentos: [
        {
          chave: 'p1',
          estatistica: {
            status: 'ok',
            n: 30,
            valor: {
              cliente: 5,
              time: 2,
              indicePct: 60,
              acimaDe50: true,
              filaInicial: 1,
              espera: 2,
            },
          },
        },
        { chave: 'p2', estatistica: { status: 'insuficiente', n: 4 } },
      ],
    }
    const antes = JSON.stringify(dto)
    const r = semIndiceSust(dto) as typeof dto
    expect(r.segmentos[0]?.estatistica).toEqual({
      status: 'ok',
      n: 30,
      valor: { cliente: 5, time: 2, filaInicial: 1, espera: 2 },
    })
    expect(r.segmentos[1]).toEqual(dto.segmentos[1])
    expect(JSON.stringify(dto)).toBe(antes)
    expect(semIndiceSust('x')).toBe('x')
  })
})
