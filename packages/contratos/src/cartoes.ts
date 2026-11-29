/**
 * Catálogo de CARTÕES dos painéis (pedido 007) e formato das preferências de métricas.
 * Fonte única para painel, perfil e testes. Preferência é só de interface: nunca entra em cálculo,
 * alerta ou aviso, e nunca identifica nem compara pessoas.
 */
import { z } from 'zod'
import type { MetricaId } from './comum'
import { SCHEMAS_TAMBEM } from './tambem'

export const PAINEIS_COM_CARTOES = ['operacional', 'tatico', 'estrategico', 'sustentacao'] as const
export type PainelComCartoes = (typeof PAINEIS_COM_CARTOES)[number]

export const ROTULO_PAINEL: Record<PainelComCartoes, string> = {
  operacional: 'Operacional',
  tatico: 'Tático',
  estrategico: 'Estratégico',
  // A Sustentação é uma visão do Operacional; a chave gravada (`sustentacao`) é só o identificador do conjunto de cartões.
  sustentacao: 'Operacional · Sustentação',
}

/** Id do cartão: o código da métrica em minúsculas (`o9`, `bloqueados`, `ei-fl1`), igual ao `id` do cartão na página. */
export type CartaoId = string

export interface CartaoCatalogo {
  id: CartaoId
  /** Código exibido (O9, BLOQUEADOS, EI-FL1). */
  codigo: string
  rotulo: string
  painel: PainelComCartoes
  secao: string
  secaoTitulo: string
  /** Métricas que o cartão exibe (para cruzar com alertas e mudanças de critério). */
  metricas: readonly MetricaId[]
  /** Cartões "leia junto" (lista de ids, únicos entre painéis; pode apontar para outro painel): o link some se o par está oculto. */
  leiaJunto?: readonly CartaoId[]
  /**
   * Núcleo (briefing), complementar (seção "Mais métricas deste painel") ou percepção (seção própria e
   * visível no fim do painel Sustentação, fora de "Mais métricas").
   */
  grupo: 'nucleo' | 'complementar' | 'percepcao'
  /** 'mock' = dado fictício até a coleta real (a interface rotula "Dados fictícios"). */
  status: 'disponivel' | 'mock'
}

type Def = readonly [
  codigo: string,
  rotulo: string,
  metricas?: readonly MetricaId[] | undefined,
  pares?: readonly string[],
]

/**
 * Complementares que ainda dependem de campo sem fonte real (extensão): só estas são rotuladas "Dados
 * fictícios". O17 saiu da lista no pedido 099 (por sistema é dado real; a causa raiz vai nula com motivo). As demais derivam
 * só de `BaseBM`/`BaseAC` e são 'disponivel'. Fase 2 do pedido 011 (extração nova, só em mock até a fase 3):
 * O22, O26, T13, T14, E6 e E8 (o E4 saiu no pedido 111, K-494: natureza pelas fatias do T3, dado real). T11 (fase 1) e E7 (sem custo no mock, CA-13) não entram, como manda o plano §4.
 */
export const COM_EXTENSAO_MOCK: ReadonlySet<string> = new Set([
  'S8',
  'O22',
  'O26',
  'T13',
  'T14',
  'E6',
  'E8',
])

function secao(
  painel: PainelComCartoes,
  id: string,
  titulo: string,
  cartoes: readonly Def[],
  grupo: CartaoCatalogo['grupo'] = 'nucleo',
): CartaoCatalogo[] {
  return cartoes.map(([codigo, rotulo, metricas, pares]) => ({
    id: codigo.toLowerCase(),
    codigo,
    rotulo,
    painel,
    secao: id,
    secaoTitulo: titulo,
    metricas: metricas ?? [codigo as MetricaId],
    ...(pares ? { leiaJunto: pares } : {}),
    grupo,
    status:
      grupo === 'percepcao' || (grupo === 'complementar' && COM_EXTENSAO_MOCK.has(codigo))
        ? ('mock' as const)
        : ('disponivel' as const),
  }))
}

export const CATALOGO_CARTOES: readonly CartaoCatalogo[] = [
  ...secao('operacional', 'diaria', 'Visão diária', [
    ['O2', 'Idade do trabalho em progresso'],
    ['BLOQUEADOS', 'Bloqueados agora', undefined, ['t10', 'o19']],
    ['O1', 'Trabalho em progresso e limite', undefined, ['o20']],
  ]),
  ...secao('operacional', 'tempo', 'Tempo', [
    ['O3', 'Tempo de ciclo', undefined, ['o5', 'o6', 'o8', 'o26']],
    ['O9', 'Os três relógios do pedido', undefined, ['o22']],
  ]),
  ...secao('operacional', 'fluxo', 'Fluxo', [['O4', 'Vazão semanal', undefined, ['o8', 'o25']]]),
  ...secao('operacional', 'compromissos', 'Compromissos', [['O12', 'Acordos e vencidos']]),
  ...secao('operacional', 'backlog', 'Backlog', [
    ['O10', 'Envelhecimento do backlog', undefined, ['o11', 'o22', 'o24']],
    ['O7', 'Entrada × saída por tipo', undefined, ['o20', 'o25']],
  ]),
  ...secao('operacional', 'qualidade', 'Qualidade', [
    ['O15', 'Onde os bugs são encontrados', undefined, ['o13', 'o16', 'o27']],
    ['O18', 'Entregas com e sem bug', undefined, ['o4']],
  ]),
  ...secao(
    'operacional',
    'espera-invisivel',
    'Quanto do tempo do solicitante fica fora da nossa gestão?',
    [['EI-FL1', 'Espera invisível · Operacional', ['EI_FL1']]],
  ),
  ...secao('tatico', 'publicado', 'Estamos cumprindo o que publicamos?', [
    ['T2', 'Aderência ao SLE', undefined, ['o24']],
    ['T1', 'Lead time ponta a ponta', undefined, ['t4', 't6', 't13']],
    ['T5', 'Demanda de falha', undefined, ['o14']],
  ]),
  ...secao('tatico', 'fila', 'O que entra, e o que sai da fila para isso caber?', [
    ['T4', 'Demanda × capacidade', undefined, ['t1', 't8', 't11']],
    ['T3', 'Alocação da capacidade'],
  ]),
  ...secao('tatico', 'projetos', 'Os projetos estão avançando de verdade?', [
    ['T9', 'Avanço real e escopo', undefined, ['t6', 'e5', 'e6', 't14']],
    ['T7', 'Fluxo de frentes'],
  ]),
  ...secao(
    'tatico',
    'espera-invisivel',
    'Quanto do tempo do solicitante fica fora da nossa gestão?',
    [['EI-FL2', 'Espera invisível · Tático', ['EI_FL2']]],
  ),
  ...secao('estrategico', 'prazo', 'Quanto tempo leva decidir e entregar?', [
    ['E1', 'Lead time de projetos', undefined, ['e4', 'e5', 'e9']],
  ]),
  ...secao('estrategico', 'apostas', 'As entregas refletem as prioridades e geram resultado?', [
    ['E2', 'Capacidade por objetivo estratégico', undefined, ['e7']],
    ['E3', 'Entrega × resultado'],
  ]),
  ...secao(
    'estrategico',
    'espera-invisivel',
    'Quanto do tempo do solicitante fica fora da nossa gestão?',
    [['EI-FL3', 'Espera invisível · Estratégico', ['EI_FL3']]],
  ),
  ...secao('sustentacao', 'prazos', 'Prazos', [
    ['S2', 'Aderência ao SLA', undefined, ['s8', 's12', 'pv1']],
    ['S1', 'Primeiro atendimento e restauração', undefined, ['s9', 's10', 'pv1']],
  ]),
  ...secao('sustentacao', 'volume', 'Volume e resolução', [
    ['S3', 'Volume mensal por prioridade', undefined, ['s8', 's12']],
    ['S4', 'Onde o chamado foi resolvido'],
  ]),
  ...secao('sustentacao', 'causas', 'Escalação, encerramento e reclassificação', [
    ['S5', 'Motivos da escalação', undefined, ['s11']],
    ['S6', 'Motivos de encerramento'],
    ['S7', 'Reclassificação', undefined, ['s11']],
  ]),
  ...secao('sustentacao', 'espera', 'Quanto do tempo do solicitante fica fora da nossa gestão?', [
    ['EI-SUST', 'Espera invisível · Sustentação', ['EI_SUST']],
  ]),
  // Terceira fonte (pesquisa trimestral de percepção): 'mock' até existir carga real.
  ...secao(
    'sustentacao',
    'percepcao',
    'Percepção de valor · pesquisa trimestral',
    [['PV1', 'Percepção de valor do serviço', undefined, ['s1', 's2']]],
    'percepcao',
  ),

  // Complementares (dados mockados): seção = a pergunta do painel.
  ...secao(
    'operacional',
    'por-que-demora',
    'Por que demora?',
    [
      ['O5', 'Eficiência de fluxo'],
      ['O6', 'Previsibilidade'],
      ['O8', 'Tamanho das demandas'],
      ['O19', 'Bloqueios por causa', undefined, ['bloqueados', 'o5']],
      ['O22', 'Primeiro toque', undefined, ['o9', 'o10']],
    ],
    'complementar',
  ),
  ...secao(
    'operacional',
    'onde-acumula',
    'Onde o trabalho acumula?',
    [
      ['O20', 'Fluxo cumulativo', undefined, ['o1', 'o7']],
      ['O24', 'Ordem de chegada', undefined, ['o10', 't2']],
    ],
    'complementar',
  ),
  ...secao(
    'operacional',
    'onde-perde-esforco',
    'Onde se perde esforço?',
    [
      ['O21', 'Fluxo reverso', undefined, ['o13', 'o5']],
      ['O25', 'Descarte', undefined, ['o4', 'o7']],
      ['O26', 'Passagens de mão', undefined, ['o5', 'o3']],
    ],
    'complementar',
  ),
  ...secao(
    'operacional',
    'o-que-entra',
    'O que entra?',
    [
      ['O11', 'Composição do backlog'],
      ['O14', 'Origem da demanda', undefined, ['t12']],
    ],
    'complementar',
  ),
  ...secao(
    'operacional',
    'qualidade-compl',
    'Qualidade',
    [
      ['O13', 'Vazão de defeitos'],
      ['O16', 'Estoque e idade de bugs'],
      ['O27', 'Causa raiz dos bugs', undefined, ['o15', 'o16', 'o17']],
    ],
    'complementar',
  ),
  ...secao(
    'tatico',
    'quando-fica-pronto',
    'Quando fica pronto?',
    [['T6', 'Previsão probabilística']],
    'complementar',
  ),
  ...secao(
    'tatico',
    'cumprindo-o-plano',
    'Estamos cumprindo o plano?',
    [
      ['T8', 'Sprint', undefined, ['t15']],
      ['T15', 'Tamanho das sprints'],
    ],
    'complementar',
  ),
  ...secao(
    'tatico',
    'o-que-entra-e-quando',
    'O que entra, e quando?',
    [
      ['T11', 'Sazonalidade da chegada', undefined, ['t4', 't6']],
      ['T12', 'Qualidade da entrada por área', undefined, ['o14', 'o11']],
    ],
    'complementar',
  ),
  ...secao(
    'tatico',
    'de-quem-depende-o-prazo',
    'De quem depende o prazo?',
    [
      ['T10', 'Tempo de terceiros', undefined, ['bloqueados', 'o12']],
      ['T13', 'Dependências entre quadros', undefined, ['t1']],
      ['T14', 'Participação do meu time no projeto', undefined, ['t13', 't9']],
    ],
    'complementar',
  ),
  ...secao(
    'estrategico',
    'terminando-ou-comecando',
    'Estamos terminando ou só começando?',
    [
      ['E9', 'Projetos aguardando início'],
      ['E4', 'Iniciadas × concluídas'],
    ],
    'complementar',
  ),
  ...secao(
    'estrategico',
    'quando-termina',
    'Quando termina?',
    [
      ['E5', 'Previsão de término'],
      ['E6', 'Datas do portfólio', undefined, ['e5', 't9']],
    ],
    'complementar',
  ),
  ...secao(
    'estrategico',
    'concentracao-do-parque',
    'Onde o parque se concentra, e qual o risco de continuidade?',
    [
      ['E7', 'Entregas por sistema', undefined, ['e8', 't3', 'e2']],
      ['E8', 'Concentração de conhecimento', undefined, ['e7']],
    ],
    'complementar',
  ),
  ...secao(
    'sustentacao',
    'sust-por-que-demora',
    'Por que demora?',
    [
      ['S9', 'Tempo em pendência'],
      ['S10', 'Fila de atribuição'],
    ],
    'complementar',
  ),
  ...secao(
    'sustentacao',
    'sust-qualidade',
    'Qualidade',
    [
      ['S8', 'Taxa de reabertura'],
      ['S11', 'Avaliação de Problema'],
      ['O17', 'Defeitos por causa raiz e sistema'],
    ],
    'complementar',
  ),
  ...secao(
    'sustentacao',
    'sust-o-que-entra',
    'O que entra?',
    [['S12', 'Volume por sistema']],
    'complementar',
  ),
]

/** Ids de cartões retirados do catálogo ou renomeados (`novo` ou `null`): aplicado na leitura, em silêncio. */
export const CARTOES_RETIRADOS: Readonly<Record<string, string | null>> = {}

export const cartoesDoPainel = (painel: PainelComCartoes): readonly CartaoCatalogo[] =>
  CATALOGO_CARTOES.filter((c) => c.painel === painel)

export const cartaoPorId = (painel: PainelComCartoes, id: CartaoId): CartaoCatalogo | undefined =>
  CATALOGO_CARTOES.find((c) => c.painel === painel && c.id === id)

/** Acha o cartão pelo id em qualquer painel (os ids são únicos no catálogo): usado pelo "leia junto" entre painéis. */
export const cartaoPorIdGlobal = (id: CartaoId): CartaoCatalogo | undefined =>
  CATALOGO_CARTOES.find((c) => c.id === id)

/** Atalho opcional "Aplicar sugestão do meu papel": só marca caixas; o papel nunca é gravado. */
export const PAPEIS = ['time', 'coordenador', 'gerente'] as const
export type Papel = (typeof PAPEIS)[number]
export const ROTULO_PAPEL: Record<Papel, string> = {
  time: 'Time',
  coordenador: 'Coordenador',
  gerente: 'Gerente',
}
/** Painéis que cada papel enxerga na sugestão (decisão do usuário, 2026-10-10 §9). */
export const PAINEIS_DO_PAPEL: Record<Papel, readonly PainelComCartoes[]> = {
  time: ['operacional'],
  coordenador: ['operacional', 'tatico'],
  gerente: ['tatico', 'estrategico'],
}

export const CHAVE_PREFERENCIAS = 'metricas-dspd:preferencias:v1'

export const preferenciasMetricasSchema = z.object({
  versao: z.literal(1),
  /** Guarda OCULTOS: cartão novo aparece por padrão. */
  paineis: z.preprocess(
    // Chave de painel que não existe (ex.: `espera-invisivel`, que nunca guardou nada) é ignorada em silêncio.
    (v) =>
      v && typeof v === 'object'
        ? Object.fromEntries(
            Object.entries(v).filter(([k]) =>
              (PAINEIS_COM_CARTOES as readonly string[]).includes(k),
            ),
          )
        : v,
    z.partialRecord(z.enum(PAINEIS_COM_CARTOES), z.object({ ocultar: z.array(z.string()) })),
  ),
  atualizadoEm: z.string(),
})
export type PreferenciasMetricas = z.infer<typeof preferenciasMetricasSchema>

export const PREFERENCIAS_PADRAO: PreferenciasMetricas = {
  versao: 1,
  paineis: {},
  atualizadoEm: '1970-01-01T00:00:00.000Z',
}

export type CadenciaC4 = 'diaria' | 'semanal'
export type CondicaoC4 = 'fechada' | 'aberta'
const PREFIXO_PAINEL: Partial<Record<PainelComCartoes, string>> = {
  operacional: 'O',
  tatico: 'T',
  estrategico: 'E',
}

/**
 * Fonte única dos ids de cada medida do C4 (ADR 0003, "Emenda C4"; ADR 0040, Decisão 5). Fechada: o que a página
 * pede com "Mais métricas" fechada, a partir do lugar de cada cartão (`lugar`; sem ele, o catálogo, que é a
 * marcação padrão de `exibicao.ts`). No Operacional, o núcleo em `painel` entra pela seção da cadência (`diaria`
 * ou as demais; O23 é bloco do O2); complementar movida para `painel` entra nas duas cadências, que é o pior caso
 * (a mesma composição da aberta). Cartão do núcleo movido para `complementares` sai da fechada. A percepção fica
 * fora. Aberta: a fechada mais todas as complementares do painel (catálogo mais os ids do 011 ainda sem cartão
 * no catálogo, `SCHEMAS_TAMBEM`, pelo prefixo do painel). `VISAO_GERAL` nunca entra (painel próprio).
 * `lugar` e `habilitada` são injetados (ex.: `(id) => lugarEfetivo(painel, id, marcacao)` e
 * `(id) => habilitadaEfetiva(painel, id, marcacao)`) para não criar ciclo com `exibicao.ts`. Cartão
 * desabilitado fica fora da fechada e da aberta (a C4 é só a carga do painel; a exportação, o Resumo e o Pede
 * atenção seguem por outro caminho, pedido 122 P2); sem `habilitada`, todos habilitados (igual a hoje).
 */
export function idsDoC4(
  painel: PainelComCartoes,
  condicao: CondicaoC4,
  cadencia: CadenciaC4 = 'semanal',
  lugar?: (id: CartaoId) => 'painel' | 'complementares',
  habilitada?: (id: CartaoId) => boolean,
): MetricaId[] {
  const doPainel = CATALOGO_CARTOES.filter(
    (c) => c.painel === painel && (habilitada ? habilitada(c.id) : true),
  )
  const noPainel = (c: CartaoCatalogo): boolean =>
    (lugar ? lugar(c.id) : c.grupo === 'complementar' ? 'complementares' : 'painel') === 'painel'
  const naCadencia = (c: CartaoCatalogo): boolean =>
    painel !== 'operacional' || (c.secao === 'diaria') === (cadencia === 'diaria')
  const fechada = doPainel.filter(
    (c) =>
      noPainel(c) &&
      ((c.grupo === 'nucleo' && naCadencia(c)) || (c.grupo === 'complementar' && lugar != null)),
  )
  const ids = fechada.flatMap((c) => [...c.metricas])
  if (condicao === 'aberta') {
    ids.push(...doPainel.filter((c) => c.grupo === 'complementar').flatMap((c) => [...c.metricas]))
    const prefixo = PREFIXO_PAINEL[painel]
    if (prefixo)
      ids.push(...(Object.keys(SCHEMAS_TAMBEM).filter((k) => k.startsWith(prefixo)) as MetricaId[]))
  }
  const exibidas = new Set(
    habilitada
      ? CATALOGO_CARTOES.filter((c) => c.painel === painel && habilitada(c.id)).flatMap((c) => [
          ...c.metricas,
        ])
      : [],
  )
  const desabilitadas = new Set(
    habilitada
      ? CATALOGO_CARTOES.filter((c) => c.painel === painel && !habilitada(c.id))
          .flatMap((c) => [...c.metricas])
          .filter((m) => !exibidas.has(m))
      : [],
  )
  return [...new Set(ids)].filter((m) => !desabilitadas.has(m))
}
