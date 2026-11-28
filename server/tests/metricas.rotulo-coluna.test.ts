import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '@metricas-dspd/metricas/core'
import { calcularO2, calcularO21, criarContextoBM } from '@metricas-dspd/metricas/businessmap'
import { montarBaseBM } from '../src/modulos/metricas/mapa.js'
import type {
  LinhaCard,
  LinhaColunaReal,
  LinhaTransicao,
} from '../src/modulos/metricas/repositorio.js'

// K-765 (decisão do dono K-762 = a, 2026-11-27): o O2 e o O21 publicam o rótulo da coluna sem o id interno;
// colunas de mesmo nome no quadro saem como "Nome (1)" e "Nome (2)", na ordem crescente do id.
const HOJE = '2026-10-09T15:00:00-03:00'
const em = (iso: string) => new Date(`${iso}-03:00`).getTime()
const col = (
  id: string,
  nome: string,
  ordem: number,
  papel: string,
  tipo: string,
): LinhaColunaReal => ({
  quadro_id: '35',
  coluna_id: id,
  nome,
  tipo_coluna: tipo,
  papel,
  ordem,
  limite_wip: null,
  equipe: 'Equipe A',
})
// ids 1623 e 2000 com o mesmo nome; a leitura vem fora da ordem do id
const COLUNAS = [
  col('2000', 'Em andamento', 3, 'trabalho', 'execucao'),
  col('1623', 'Em andamento', 2, 'trabalho', 'execucao'),
  col('5', 'Backlog', 1, 'backlog', 'fila'),
  col('900', 'Concluído', 4, 'entrega', 'fila'),
]
const card = (id: string, concluido: string | null): LinhaCard => ({
  card_id: id,
  tipo: 'Melhoria',
  classe_servico: null,
  sistema: null,
  area_solicitante: null,
  fornecedor: null,
  objetivo_estrategico: null,
  card_pai: null,
  criado_em: new Date('2026-09-01T08:00:00-03:00'),
  comprometido_em: new Date('2026-09-02T08:00:00-03:00'),
  iniciado_em: new Date('2026-09-03T09:00:00-03:00'),
  saiu_backlog_em: new Date('2026-09-02T08:00:00-03:00'),
  concluido_em: concluido === null ? null : new Date(concluido),
  arquivado_em: null,
  motivo_descarte: null,
  tamanho_declarado: null,
  titulo: null,
  granularidade: 'story',
  equipe: 'Equipe A',
  quadro_id: '35',
  coluna_atual_id: concluido === null ? '2000' : '900',
  excluido_em: null,
  eh_subtarefa: false,
  data_acordada: null,
  responsabilidade_atraso: null,
  origem_demanda: null,
  fase_deteccao: null,
  etapa_deteccao: null,
  severidade: 'Média',
  origem_bug: null,
  causa_raiz: null,
  adicionado_apos_inicio_pai: null,
})
const tr = (
  card_id: string,
  origem: string | null,
  destino: string,
  quando: string,
  direcao: string,
  tipo: string,
): LinhaTransicao => ({
  card_id,
  quadro_id: '35',
  coluna_origem_id: origem,
  coluna_destino_id: destino,
  tipo_coluna: tipo,
  direcao,
  ocorrido_em: em(quando),
})

const TRANSICOES: LinhaTransicao[] = [
  tr('E1', null, '5', '2026-09-01T08:00', 'avanco', 'fila'),
  tr('E1', '5', '1623', '2026-09-03T09:00', 'avanco', 'execucao'),
  tr('E1', '1623', '2000', '2026-09-08T09:00', 'avanco', 'execucao'),
  tr('E1', '2000', '1623', '2026-09-10T09:00', 'retorno', 'execucao'),
  tr('E1', '1623', '2000', '2026-09-14T09:00', 'avanco', 'execucao'),
  tr('E1', '2000', '900', '2026-09-22T10:00', 'avanco', 'fila'),
  tr('A1', null, '5', '2026-09-01T08:00', 'avanco', 'fila'),
  tr('A1', '5', '2000', '2026-09-03T09:00', 'avanco', 'execucao'),
]
const REF = {
  equipes: ['Equipe A'],
  sistemas: [],
  limitesWip: [],
  limiteFrentes: 3,
  sle: [],
  alocacao: [],
  objetivos: [],
  areasInternas: [],
  fichas: [],
  criterios: [],
}
const base = (
  colunas: LinhaColunaReal[] = COLUNAS,
  cards: LinhaCard[] = [card('E1', '2026-09-22T10:00:00-03:00'), card('A1', null)],
  transicoes: LinhaTransicao[] = TRANSICOES,
) => montarBaseBM({ real: true, cards, transicoes, bloqueios: [], colunas, ref: REF })
const F: FiltrosFluxo = {
  equipe: ['equipe-a'],
  tipo: [],
  sistema: [],
  periodo: { tipo: '12s' },
}
const ctx = (b = base()) => criarContextoBM(b, HOJE, CALENDARIO_PADRAO)

describe('K-765: rótulo da coluna sem o id interno no O2 e no O21', () => {
  it('O2: as etapas e o parado saem como Nome (1) e Nome (2), sem 1623 nem 2000', () => {
    const r = calcularO2(ctx(), F)
    expect(r.etapas).toEqual(['Em andamento (1)', 'Em andamento (2)'])
    expect(r.itens.find((i) => i.cardId === 'A1')?.etapa).toBe('Em andamento (2)')
    expect(r.parados.porEtapa.map((e) => e.etapa)).toEqual(['Em andamento (1)', 'Em andamento (2)'])
    expect(JSON.stringify(r)).not.toMatch(/1623|2000/)
  })

  it('O21: o par da volta sai por rótulo, e as colunas de mesmo nome não se fundem', () => {
    const r = calcularO21(ctx(), F)
    expect(r.matriz.eixo).toBe('coluna')
    expect(r.matriz.celulas.map((c) => [c.origem, c.destino])).toEqual([
      ['Em andamento (2)', 'Em andamento (1)'],
    ])
    expect(JSON.stringify(r)).not.toMatch(/1623|2000/)
  })
})

// A2 e A3 do QA E6.479 (K-809): ids de tamanhos diferentes (999 e 1000) e coluna de nome único (sem sufixo, sem id).
// K-827 (A1 do review do W4-1): a `ordem` de 999 e 1000 é inversa ao id, para separar a regra do id da regra da ordem.
describe('K-809: ordem numérica do id e coluna de nome único', () => {
  const COLUNAS2 = [
    col('1000', 'Em andamento', 2, 'trabalho', 'execucao'),
    col('999', 'Em andamento', 3, 'trabalho', 'execucao'),
    col('77', 'Teste', 4, 'trabalho', 'execucao'),
    col('5', 'Backlog', 1, 'backlog', 'fila'),
    col('900', 'Concluído', 5, 'entrega', 'fila'),
  ]
  const noCard = (id: string, coluna: string): LinhaCard => ({
    ...card(id, null),
    coluna_atual_id: coluna,
  })
  const b2 = () =>
    base(
      COLUNAS2,
      [
        noCard('C1', '1000'),
        noCard('C2', '77'),
        { ...card('C3', '2026-09-22T10:00:00-03:00'), coluna_atual_id: '900' },
      ],
      [
        tr('C1', null, '5', '2026-09-01T08:00', 'avanco', 'fila'),
        tr('C1', '5', '999', '2026-09-03T09:00', 'avanco', 'execucao'),
        tr('C1', '999', '1000', '2026-09-08T09:00', 'avanco', 'execucao'),
        tr('C2', null, '5', '2026-09-01T08:00', 'avanco', 'fila'),
        tr('C2', '5', '1000', '2026-09-03T09:00', 'avanco', 'execucao'),
        tr('C2', '1000', '77', '2026-09-10T09:00', 'avanco', 'execucao'),
        tr('C3', null, '5', '2026-09-01T08:00', 'avanco', 'fila'),
        tr('C3', '5', '1000', '2026-09-03T09:00', 'avanco', 'execucao'),
        tr('C3', '1000', '77', '2026-09-10T09:00', 'avanco', 'execucao'),
        tr('C3', '77', '1000', '2026-09-14T09:00', 'retorno', 'execucao'),
        tr('C3', '1000', '900', '2026-09-22T10:00', 'avanco', 'fila'),
      ],
    )

  it('A2: 999 vem antes de 1000 (ordem numérica, não por texto)', () => {
    const r = calcularO2(ctx(b2()), F)
    expect(r.itens.find((i) => i.cardId === 'C1')?.etapa).toBe('Em andamento (2)')
    expect(r.etapas).toEqual(expect.arrayContaining(['Em andamento (1)', 'Em andamento (2)']))
  })

  it('A3: a coluna de nome único sai só com o nome, no O2 e no O21', () => {
    const o2 = calcularO2(ctx(b2()), F)
    expect(o2.itens.find((i) => i.cardId === 'C2')?.etapa).toBe('Teste')
    const o21 = calcularO21(ctx(b2()), F)
    expect(o21.matriz.celulas.map((c) => [c.origem, c.destino])).toEqual([
      ['Teste', 'Em andamento (2)'],
    ])
    expect(JSON.stringify([o2, o21])).not.toMatch(/Teste \(|\b(77|999|1000)\b/)
  })
})
