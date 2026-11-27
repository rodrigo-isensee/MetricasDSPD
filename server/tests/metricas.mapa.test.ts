import { describe, expect, it } from 'vitest'
import {
  bloqueioDe,
  cardDe,
  chamadoDe,
  colunasDe,
  PISO_PESSOAS_POR_TIME,
  comPisoDePessoas,
  configBM,
  etapaDe,
  extensaoVinculos,
  fichaDe,
  montarBaseAC,
  montarBaseBM,
  nomesDeColuna,
  transicaoDe,
} from '../src/modulos/metricas/mapa.js'
import type { LinhaCard, LinhaChamado, LinhaColuna } from '../src/modulos/metricas/repositorio.js'

const T = new Date('2026-10-01T12:00:00Z')
const cardNulo: LinhaCard = {
  card_id: 'c1',
  tipo: 'Melhoria',
  classe_servico: null,
  sistema: null,
  area_solicitante: null,
  fornecedor: null,
  objetivo_estrategico: null,
  card_pai: null,
  criado_em: T,
  comprometido_em: null,
  iniciado_em: null,
  saiu_backlog_em: null,
  concluido_em: null,
  arquivado_em: null,
  motivo_descarte: null,
  tamanho_declarado: null,
  titulo: null,
  granularidade: 'story',
  equipe: null,
  quadro_id: null,
  coluna_atual_id: null,
  excluido_em: null,
  eh_subtarefa: null,
  data_acordada: null,
  responsabilidade_atraso: null,
  origem_demanda: null,
  fase_deteccao: null,
  etapa_deteccao: null,
  severidade: null,
  origem_bug: null,
  causa_raiz: null,
  adicionado_apos_inicio_pai: null,
}
const col = (
  quadro: string,
  id: string,
  nome: string,
  extra: Partial<LinhaColuna> = {},
): LinhaColuna => ({
  quadro_id: quadro,
  coluna_id: id,
  nome,
  tipo_coluna: 'fila',
  papel: 'trabalho',
  ordem: 1,
  limite_wip: null,
  ...extra,
})

describe('mapa: linhas do banco -> base da biblioteca', () => {
  it('card com colunas nulas: texto vazio, booleanos falsos, instantes nulos; pessoa sempre vazia', () => {
    const c = cardDe(cardNulo, new Map())
    expect(c).toMatchObject({
      titulo: '',
      sistema: '',
      area_solicitante: '',
      equipe: '',
      quadro_id: '',
      coluna_atual: null,
      eh_subtarefa: false,
      adicionado_apos_inicio_pai: false,
      data_acordada: null,
      responsaveis: [],
      criado_em: T.getTime(),
      comprometido_em: null,
      concluido_em: null,
    })
  })
  it('K-623b: etapa_deteccao do banco passa só se é uma das etapas do contrato; nula ou fora do enum vira sem etapa', () => {
    expect(cardDe({ ...cardNulo, etapa_deteccao: 'Revisão pronta' }, new Map()).etapa_deteccao).toBe('Revisão pronta')
    expect(cardDe({ ...cardNulo, etapa_deteccao: 'Etapa inventada' }, new Map()).etapa_deteccao).toBeNull()
    expect(cardDe({ ...cardNulo, etapa_deteccao: null }, new Map()).etapa_deteccao).toBeNull()
  })
  it('E7.203: origem_demanda das 5 falhas do contrato passa; "Demanda nova" (sexta opção) e valor fora da lista viram nulo (demanda de valor no O14)', () => {
    expect(
      cardDe({ ...cardNulo, origem_demanda: 'Configuração incorreta' }, new Map()).origem_demanda,
    ).toBe('Configuração incorreta')
    expect(
      cardDe({ ...cardNulo, origem_demanda: 'Demanda nova' }, new Map()).origem_demanda,
    ).toBeNull()
    expect(cardDe({ ...cardNulo, origem_demanda: 'qualquer' }, new Map()).origem_demanda).toBeNull()
  })
  it('E2.398: origem_campo49 guarda as 6 opções do campo 49 (Demanda nova inclusive); nulo e valor fora da lista ficam sem origem, nunca inferidos', () => {
    expect(cardDe({ ...cardNulo, origem_demanda: 'Demanda nova' }, new Map()).origem_campo49).toBe(
      'Demanda nova',
    )
    expect(
      cardDe({ ...cardNulo, origem_demanda: 'Configuração incorreta' }, new Map()).origem_campo49,
    ).toBe('Configuração incorreta')
    expect(cardDe({ ...cardNulo, origem_demanda: 'qualquer' }, new Map()).origem_campo49).toBeNull()
    expect(cardDe(cardNulo, new Map()).origem_campo49).toBeNull()
  })
  it('card preenchido: nome da coluna pelo ref_coluna, data_acordada = fim do expediente do dia civil', () => {
    const nomes = nomesDeColuna([col('q1', 'c3', 'Em teste')])
    const c = cardDe(
      {
        ...cardNulo,
        quadro_id: 'q1',
        coluna_atual_id: 'c3',
        eh_subtarefa: true,
        adicionado_apos_inicio_pai: true,
        data_acordada: '2026-10-05',
        concluido_em: T,
      },
      nomes,
    )
    expect(c.coluna_atual).toBe('Em teste')
    expect(c.eh_subtarefa).toBe(true)
    expect(c.concluido_em).toBe(T.getTime())
    expect(new Date(c.data_acordada!).toISOString()).toBe('2026-10-05T20:00:00.000Z') // 17:00 -03:00
    expect(
      cardDe({ ...cardNulo, quadro_id: 'q1', coluna_atual_id: 'cx' }, nomes).coluna_atual,
    ).toBe('cx')
  })
  it('pedido 105 (E7.100): a prioridade do painel é a coluna severidade já projetada; nula e fora dos quatro níveis ficam sem prioridade, nunca Média', () => {
    for (const nivel of ['Crítica', 'Alta', 'Média', 'Baixa'])
      expect(cardDe({ ...cardNulo, severidade: nivel }, new Map()).prioridade).toBe(nivel)
    expect(cardDe({ ...cardNulo, severidade: null }, new Map()).prioridade).toBeNull()
    expect(cardDe({ ...cardNulo, severidade: 'Urgente' }, new Map()).prioridade).toBeNull()
    expect(cardDe({ ...cardNulo, severidade: '' }, new Map()).prioridade).toBeNull()
    expect(cardDe({ ...cardNulo, severidade: 'Alta' }, new Map())).toMatchObject({
      severidade: 'Alta',
      prioridade: 'Alta',
    })
  })
  it('transição: quadro da linha, do card ou desconhecido; sem coluna de origem', () => {
    const nomes = nomesDeColuna([col('q1', 'c1', 'Fila'), col('q1', 'c2', 'Feito')])
    const base = {
      card_id: 'c1',
      tipo_coluna: 'fila',
      direcao: 'avanco',
      ocorrido_em: T.getTime(),
      coluna_destino_id: 'c2',
    }
    const quadros = new Map([['c1', 'q1']])
    expect(
      transicaoDe({ ...base, quadro_id: 'q1', coluna_origem_id: 'c1' }, nomes, quadros),
    ).toMatchObject({
      coluna_origem: 'Fila',
      coluna_destino: 'Feito',
      usuario: '',
      timestamp: T.getTime(),
    })
    expect(
      transicaoDe({ ...base, quadro_id: null, coluna_origem_id: null }, nomes, quadros),
    ).toMatchObject({ coluna_origem: null, coluna_destino: 'Feito' })
    expect(
      transicaoDe(
        { ...base, card_id: 'zz', quadro_id: null, coluna_origem_id: null },
        nomes,
        quadros,
      ).coluna_destino,
    ).toBe('c2')
  })
  it('transição: o quadro_id que segue para a biblioteca é o da linha, o do card ou nenhum (o O21 resolve o papel da coluna por ele)', () => {
    const nomes = nomesDeColuna([
      col('q1', 'c1', 'Fila'),
      col('q1', 'c2', 'Feito'),
      col('q2', 'c1', 'Fila'),
      col('q2', 'c2', 'Feito'),
    ])
    const base = {
      card_id: 'c1',
      tipo_coluna: 'fila',
      direcao: 'retorno',
      ocorrido_em: T.getTime(),
      coluna_origem_id: 'c1',
      coluna_destino_id: 'c2',
    }
    const quadros = new Map([['c1', 'q1']])
    expect(transicaoDe({ ...base, quadro_id: 'q2' }, nomes, quadros).quadro_id).toBe('q2')
    expect(transicaoDe({ ...base, quadro_id: null }, nomes, quadros).quadro_id).toBe('q1')
    expect(
      transicaoDe({ ...base, card_id: 'zz', quadro_id: null }, nomes, quadros),
    ).not.toHaveProperty('quadro_id')
  })
  it('bloqueio: duração numérica, fim nulo, coluna sem nome vira vazio', () => {
    const nomes = nomesDeColuna([col('q1', 'c1', 'Fila')])
    const quadros = new Map([['c1', 'q1']])
    const b = {
      card_id: 'c1',
      motivo: 'Fornecedor',
      coluna_em_que_bloqueou: 'c1',
      fornecedor: null,
      inicio: T,
      fim: null,
      duracao_horas_uteis: null,
    }
    expect(bloqueioDe(b, nomes, quadros)).toMatchObject({
      coluna_em_que_bloqueou: 'Fila',
      fim: null,
      duracao_horas_uteis: null,
    })
    expect(
      bloqueioDe(
        { ...b, coluna_em_que_bloqueou: null, fim: T, duracao_horas_uteis: '12.50' },
        nomes,
        quadros,
      ),
    ).toMatchObject({ coluna_em_que_bloqueou: '', fim: T.getTime(), duracao_horas_uteis: 12.5 })
    expect(bloqueioDe({ ...b, card_id: 'zz' }, nomes, quadros).coluna_em_que_bloqueou).toBe('c1')
  })
  it('bloqueioDe: motivo desconhecido, vazio, nulo ou com marcador de pessoa sai "não classificado"; motivo do domínio passa', () => {
    const b = {
      card_id: 'c1',
      motivo: 'Aguardando publicação GMUD',
      coluna_em_que_bloqueou: null,
      fornecedor: null,
      inicio: T,
      fim: null,
      duracao_horas_uteis: null,
    }
    const de = (motivo: string | null) => bloqueioDe({ ...b, motivo }, new Map(), new Map()).motivo
    expect(de('Aguardando publicação GMUD')).toBe('Aguardando publicação GMUD')
    for (const m of ['Fornecedor', '', null, 'MARCADOR-PESSOA-075'])
      expect(de(m)).toBe('não classificado')
  })
  it('colunas sem tipo ou sem papel conhecido não entram (o papel não se infere)', () => {
    const r = colunasDe([
      col('q', 'a', 'A'),
      col('q', 'b', 'B', { tipo_coluna: null }),
      col('q', 'c', 'C', { papel: null }),
      col('q', 'd', 'D', { papel: 'outro' }),
      col('q', 'e', 'E', { tipo_coluna: 'execucao', papel: 'entrega', limite_wip: 3 }),
    ])
    expect(r.map((c) => c.coluna)).toEqual(['A', 'E'])
    expect(r[1]).toMatchObject({
      tipo_coluna: 'execucao',
      papel: 'entrega',
      limite_wip: 3,
      quadro_id: 'q',
    })
  })
  it('config do BM: sem linha de limite de frentes = nulo; sem SLE = lista vazia; limite de WIP por equipe', () => {
    const vazio = configBM({
      equipes: [],
      sistemas: [],
      limitesWip: [],
      limiteFrentes: null,
      sle: [],
      alocacao: [],
      objetivos: [],
      areasInternas: [],
      fichas: [],
      criterios: [],
    })
    expect(vazio).toMatchObject({
      limite_frentes: null,
      sle: [],
      limite_wip_fluxo: {},
      equipes: [],
    })
    const c = configBM({
      equipes: ['Fluig'],
      sistemas: [{ codigo: 'fluig', rotulo: 'Fluig' }],
      limitesWip: [{ equipe: 'Fluig', limite: 14 }],
      limiteFrentes: 12,
      sle: [{ classe: 'Padrão', valor: '5.0', desde: '2026-06-15' }],
      alocacao: [{ classe: 'Evolução', valor: '40.00', desde: '2026-01-01' }],
      objetivos: [{ codigo: 'o', rotulo: 'Crescer' }],
      areasInternas: [{ codigo: 'i', rotulo: 'DSPD (interno)' }],
      fichas: [],
      criterios: [],
    })
    expect(c).toEqual({
      limite_wip_fluxo: { Fluig: 14 },
      limite_frentes: 12,
      sle: [{ classe: 'Padrão', dias_uteis: 5, publicado_em: '2026-06-15' }],
      alocacao: [{ natureza: 'Evolução', pct: 40 }],
      objetivos: ['Crescer'],
      criterios: [],
      equipes: [{ nome: 'Fluig', sistemas: [] }],
      sistemas: ['fluig'],
      areas_internas: ['DSPD (interno)'],
    })
  })
  it('config do BM: pessoas por time, quando a referência traz, vai à config (base do O1 por pessoa); sem a chave, a config não a traz', () => {
    const ref = {
      equipes: [],
      sistemas: [],
      limitesWip: [],
      limiteFrentes: null,
      sle: [],
      alocacao: [],
      objetivos: [],
      areasInternas: [],
      fichas: [],
      criterios: [],
    }
    expect(
      configBM({ ...ref, pessoasPorTime: { Fluig: 5, Protheus: 3 } }).pessoas_por_time,
    ).toEqual({ Fluig: 5, Protheus: 3 })
    expect('pessoas_por_time' in configBM(ref)).toBe(false)
    const c = configBM({ ...ref, pessoasPorTime: { Fluig: 5, Solo: 1 } })
    expect(c.pessoas_por_time).toEqual({ Fluig: 5 })
    expect(c.piso_pessoas_por_time).toBe(2)
  })
  it('piso de pessoas (K-737, P-K621-1 = 1a): piso 2; o time de 1 pessoa sai do mapa, fica sem limite e entra na lista do aviso', () => {
    expect(PISO_PESSOAS_POR_TIME).toBe(2)
    expect(comPisoDePessoas({ A: 1, B: 2 })).toEqual({ B: 2 })
    expect(comPisoDePessoas({ A: 1, B: 2 }, 1)).toEqual({ A: 1, B: 2 })
  })
  it('ficha de resultado: jsonb + card_id; base completa do BM', () => {
    const f = {
      resultado_esperado: 'x',
      declarado_antes_do_inicio: true,
      unidade: 'h',
      ganho_previsto: 1,
      ganho_medido: null,
      medida: 'm',
      data_declaracao: '2026-01-01',
    }
    expect(fichaDe({ card_id: 'i1', ficha: f })).toEqual({ ...f, card_id: 'i1' })
    const b = montarBaseBM({
      cards: [cardNulo],
      transicoes: [],
      bloqueios: [],
      colunas: [],
      ref: {
        equipes: [],
        sistemas: [],
        limitesWip: [],
        limiteFrentes: 1,
        sle: [],
        alocacao: [],
        objetivos: [],
        areasInternas: [],
        fichas: [{ card_id: 'i1', ficha: f }],
        criterios: [],
      },
    })
    expect(b.cards).toHaveLength(1)
    expect(b.fichas[0]!.card_id).toBe('i1')
  })
  it('chamado, etapa e alvos do AC', () => {
    const l: LinhaChamado = {
      chamado_id: 'a1',
      natureza: 'incidente',
      equipe: 'SSSC TOTVS',
      organizacao: 'DSPD Sustentação',
      tipo: 'DSPD - SSSC',
      categoria_sistema: null,
      excluido: false,
      status: 'Aberto',
      impacto: 'Alto',
      urgencia: 'Alta',
      prioridade: 'P1',
      prioridade_ajustada_manualmente: false,
      justificativa_informada: true,
      aberto_em: T,
      primeiro_atendimento_em: null,
      restaurado_em: T,
      data_finalizado: null,
      status_sla_r: null,
      status_sla_pa: null,
      motivo_escalacao: null,
      motivo_pendencia_atual: null,
      previsao_retorno: null,
      motivo_encerramento: null,
      avaliacao_problema: null,
      excecao_sla_registro_posterior: false,
      incidente_critico_coordenado: false,
      nivel_resolucao: null,
    }
    expect(chamadoDe(l)).toMatchObject({
      categoria_sistema: '',
      aberto_em: T.getTime(),
      restaurado_em: T.getTime(),
      primeiro_atendimento_em: null,
      justificativa_ajuste: null,
      justificativa_informada: true,
      tipo_fila: 'DSPD - SSSC',
    })
    expect(
      etapaDe({
        chamado_id: 'a1',
        etapa: 'Novo',
        entrada: T.getTime(),
        saida: null,
        motivo_pendencia: null,
      }),
    ).toEqual({
      chamado_id: 'a1',
      etapa: 'Novo',
      entrada: T.getTime(),
      saida: null,
      motivo_pendencia: null,
    })
    const ac = montarBaseAC({
      chamados: [l],
      etapas: [],
      criterios: [],
      alvos: [
        {
          prioridade: 'P1',
          prazo_pa_horas: '0.25',
          unidade_pa: 'corrido',
          prazo_r_horas: '4.00',
          unidade_r: 'corrido',
          exibir_pa: 'min',
          exibir_r: 'h',
        },
        {
          prioridade: 'P2',
          prazo_pa_horas: '0.50',
          unidade_pa: 'corrido',
          prazo_r_horas: '8.00',
          unidade_r: 'util',
          exibir_pa: null,
          exibir_r: null,
        },
      ],
    })
    expect(ac.config.alvos).toEqual([
      {
        prioridade: 'P1',
        primeiro_atendimento_horas: 0.25,
        unidade_primeiro_atendimento: 'corrido',
        restauracao_horas: 4,
        unidade_restauracao: 'corrido',
        exibir_primeiro_atendimento: 'min',
        exibir_restauracao: 'h',
      },
      {
        prioridade: 'P2',
        primeiro_atendimento_horas: 0.5,
        unidade_primeiro_atendimento: 'corrido',
        restauracao_horas: 8,
        unidade_restauracao: 'util',
        exibir_primeiro_atendimento: null,
        exibir_restauracao: null,
      },
    ])
  })

  it('unidade de prazo fora de corrido e util em ref_alvo_prioridade: erro, nunca um padrão (a unidade muda o número da S1)', () => {
    const base = { chamados: [], etapas: [], criterios: [] }
    const alvo = (unidade_pa: string, unidade_r: string) => ({
      prioridade: 'P1',
      prazo_pa_horas: '1.00',
      unidade_pa,
      prazo_r_horas: '4.00',
      unidade_r,
      exibir_pa: null,
      exibir_r: null,
    })
    expect(() => montarBaseAC({ ...base, alvos: [alvo('semana', 'util')] })).toThrow(
      'unidade de prazo desconhecida',
    )
    expect(() => montarBaseAC({ ...base, alvos: [alvo('util', 'semana')] })).toThrow(
      'unidade de prazo desconhecida',
    )
  })

  it('unidade de exibição (K-314): min, h e dia passam, nulo = vigência anterior ao K-314; outro valor é erro, nunca um padrão', () => {
    const base = { chamados: [], etapas: [], criterios: [] }
    const alvo = (exibir_pa: string | null, exibir_r: string | null) => ({
      prioridade: 'P3',
      prazo_pa_horas: '2.00',
      unidade_pa: 'util',
      prazo_r_horas: '17.60',
      unidade_r: 'util',
      exibir_pa,
      exibir_r,
    })
    const lido = montarBaseAC({ ...base, alvos: [alvo('h', 'dia'), alvo('min', null)] }).config
      .alvos
    expect(lido.map((a) => [a.exibir_primeiro_atendimento, a.exibir_restauracao])).toEqual([
      ['h', 'dia'],
      ['min', null],
    ])
    expect(() => montarBaseAC({ ...base, alvos: [alvo('semana', 'dia')] })).toThrow(
      'unidade de exibição desconhecida',
    )
    expect(() => montarBaseAC({ ...base, alvos: [alvo('h', 'Dia')] })).toThrow(
      'unidade de exibição desconhecida',
    )
  })
})

describe('mapa: fato_vinculo -> extensão do T13 (110, L7, Q-12)', () => {
  it('instantes em milissegundos, anterior_a_coleta e quadro desconhecido (nulo) como vieram; só o booleano do outro quadro', () => {
    const ext = extensaoVinculos([
      {
        card_id: 'a',
        card_relacionado_id: 'b',
        outro_quadro: true,
        criado_em: T,
        removido_em: null,
        anterior_a_coleta: true,
      },
      {
        card_id: 'a',
        card_relacionado_id: 'c',
        outro_quadro: null,
        criado_em: T,
        removido_em: new Date('2026-10-02T12:00:00Z'),
        anterior_a_coleta: false,
      },
    ])
    expect(ext.vinculos).toEqual([
      {
        card_id: 'a',
        relacionado_id: 'b',
        tipo: 'predecessor',
        outro_quadro: true,
        criado_em: T.getTime(),
        anterior_a_coleta: true,
        removido_em: null,
      },
      {
        card_id: 'a',
        relacionado_id: 'c',
        tipo: 'predecessor',
        outro_quadro: null,
        criado_em: T.getTime(),
        anterior_a_coleta: false,
        removido_em: new Date('2026-10-02T12:00:00Z').getTime(),
      },
    ])
    expect(ext.primeiroToque).toEqual({})
    expect(extensaoVinculos([]).vinculos).toEqual([])
  })
})
