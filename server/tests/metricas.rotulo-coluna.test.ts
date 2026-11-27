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

const base = () =>
  montarBaseBM({
    real: true,
    cards: [card('E1', '2026-09-22T10:00:00-03:00'), card('A1', null)],
    transicoes: [
      tr('E1', null, '5', '2026-09-01T08:00', 'avanco', 'fila'),
      tr('E1', '5', '1623', '2026-09-03T09:00', 'avanco', 'execucao'),
      tr('E1', '1623', '2000', '2026-09-08T09:00', 'avanco', 'execucao'),
      tr('E1', '2000', '1623', '2026-09-10T09:00', 'retorno', 'execucao'),
      tr('E1', '1623', '2000', '2026-09-14T09:00', 'avanco', 'execucao'),
      tr('E1', '2000', '900', '2026-09-22T10:00', 'avanco', 'fila'),
      tr('A1', null, '5', '2026-09-01T08:00', 'avanco', 'fila'),
      tr('A1', '5', '2000', '2026-09-03T09:00', 'avanco', 'execucao'),
    ],
    bloqueios: [],
    colunas: COLUNAS,
    ref: {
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
    },
  })
const F: FiltrosFluxo = {
  equipe: ['equipe-a'],
  tipo: [],
  sistema: [],
  periodo: { tipo: '12s' },
}
const ctx = () => criarContextoBM(base(), HOJE, CALENDARIO_PADRAO)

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
