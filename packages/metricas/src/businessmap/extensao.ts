/**
 * Extensão do modelo do BusinessMap para as métricas complementares (plano
 * `metricas-complementares.md` §2). Campos que ainda não existem na coleta real: ficam FORA de
 * `DimCard`/`BaseBM` (mapas por id), para que as 33 métricas do núcleo e o hash da base mock não
 * mudem. Fonte real futura: tabelas próprias (T1.3, T1.4, T4.2). Nenhum campo identifica pessoa.
 */
import type { TipoCard } from '@metricas-dspd/contratos'
import { ehDemanda } from './comum'
import type { ContextoBM } from './indice'

/** Teto da janela de uma sprint, em dias úteis (D-T8 "A", E7.499): acima dele a sprint fica fora da conta. */
export const TETO_DIAS_UTEIS_SPRINT = 30

/** Sprint = card-template pai no BusinessMap; as entregas são os cards filhos ligados a ele. */
export interface Sprint {
  /** card_id do card-template pai. */
  sprint_id: string
  nome: string
  /** AAAA-MM-DD, inclusivo: primeiro início de execução do card Sprint. `null` = o card nunca entrou em execução (E7.499). */
  inicio: string | null
  /** AAAA-MM-DD, inclusivo: primeira conclusão do card Sprint. `null` = o card não foi concluído (E7.499). */
  fim: string | null
}

/** Card filho ligado ao pai da sprint. */
export interface SprintCard {
  card_id: string
  sprint_id: string
  /**
   * AAAA-MM-DD em que o filho foi ligado ao pai. Depois do início da sprint = entrada não planejada. `null` = a data do vínculo não existe na
   * base (a revisão não a guarda; E7.499): vale a criação do filho, criado depois do início da sprint = entrada não planejada.
   */
  ligado_em: string | null
}

export interface ExtensaoBM {
  sprints: Sprint[]
  sprintCards: SprintCard[]
  /**
   * Pedido 105 (E7.499): `true` = `sprints` e `sprintCards` vêm da base real (`dim_sprint`, `fato_sprint_filho`); só então vale o mínimo de 20 sprints
   * no recorte para publicar e o resultado traz as sprints fora da conta. Ausente = mock (as sprints do mock têm sempre as duas datas).
   */
  sprintsDadoReal?: boolean
}

export const EXTENSAO_BM_VAZIA: ExtensaoBM = {
  sprints: [],
  sprintCards: [],
}

/** Uma demanda que entrou: só o necessário para contar por mês e filtrar (T11). Nenhum campo de pessoa. */
export interface EntradaSazonal {
  /** Instante de criação (ms), o marco de entrada (T1.5). */
  criado_em: number
  tipo: TipoCard
  /** Nome da equipe e do sistema, como no `DimCard` (o filtro compara pelo slug). */
  equipe: string
  sistema: string
  /** Quadro do card (097, L10b): dele vem o setor. Ausente = sem setor. */
  quadro_id?: string
}

/**
 * T11 na base real (pedido 105, E7.64/E7.69; decisão do dono: "a mesma chegada do T4 e do O7"): a demanda criada é a que o O7 e o T4
 * contam, pela mesma regra (`ehDemandaCard`: story que não é Bug interno), pelo `criado_em`. Subtarefa e card excluído (de verdade, como
 * no índice: excluído e não entregue antes) ficam fora; arquivado fica, como no O7. Sem condição própria.
 * Só campos de contagem: nenhum de pessoa, e a equipe é a do quadro (nunca `equipeResponsavel`).
 */
export function entradasSazonaisDeCards(ctx: ContextoBM): EntradaSazonal[] {
  return ctx.idx.marcos
    .filter((m) => ehDemanda(m) && !m.card.eh_subtarefa && !m.excluido)
    .map((m) => ({
      criado_em: m.card.criado_em,
      tipo: m.card.tipo,
      equipe: m.card.equipe,
      sistema: m.card.sistema,
      quadro_id: m.card.quadro_id,
    }))
}

/** Vínculo `predecessor` de um card (D-14' = A). `outro_quadro` nulo = quadro do relacionado desconhecido (sem permissão). */
export interface VinculoPredecessor {
  card_id: string
  relacionado_id: string
  tipo: 'predecessor'
  outro_quadro: boolean | null
  /**
   * Instante em que o vínculo foi visto pela primeira vez (`fato_vinculo.criado_em`). Se `anterior_a_coleta`, é o instante
   * da primeira coleta do card, nunca a criação real do vínculo, que a API não informa.
   */
  criado_em: number
  /**
   * Q-12 (2026-11-20): o vínculo já estava na primeira versão do card. Conta como "dependeu" para qualquer entrega, mesmo anterior.
   * Ausente = falso (o mock não tem coleta: todo vínculo dele nasce com o card e a sua data já é a de criação).
   */
  anterior_a_coleta?: boolean
  /** Instante da remoção, ou `null` se segue vigente. Remover nunca apaga o evento (R-4). */
  removido_em: number | null
}

/**
 * Uma versão do prazo do card de projeto (`dim_card_versao`, só leitura): vale de `vigente_desde` (instante, ms) até a versão seguinte.
 * `data_acordada` = o prazo do card nessa versão, dia civil `AAAA-MM-DD`; `null` = a versão não tem prazo. Nenhum campo de pessoa.
 */
export interface VersaoPrazo {
  vigente_desde: number
  data_acordada: string | null
}

/**
 * Histórico do prazo do projeto (E6, pedido 110 L6, Q-10 refeita e Q-16): todas as versões do card, em qualquer ordem. Quem escolhe o instante do compromisso
 * (a entrada na coluna Comprometido), a versão vigente nele e os replanejamentos depois dele é a biblioteca (`calcularE6`); a fonte só entrega as versões.
 * Projeto ausente do mapa = sem versão no instante do compromisso.
 */
export interface DatasProjeto {
  versoes: readonly VersaoPrazo[]
}

/** Faixa de concentração de um sistema (ADR 0020, item 4): 1, 2 ou 3 (3 = "3 ou mais") pessoas. Nunca o número exato. */
export type FaixaConhecimento = 1 | 2 | 3

/** Linha do agregado `agg_conhecimento_sistema` (E8): gerada direto no mock, sem pessoas. */
export interface ConhecimentoSistema {
  sistema: string
  faixa: FaixaConhecimento
  entregas: number
}

/**
 * Extensão do pedido 011 só de mock, separada de `ExtensaoBM` para que a base e a montagem do contexto não paguem por ela
 * (ADR 0003, C1 e C2). Na coleta real cada campo vira coluna ou tabela própria (fase 3) e esta extensão não existe.
 * Nenhum campo identifica pessoa: `passagens` e `conhecimentoSistema` já são os inteiros e as faixas que saem do coletor
 * (ADR 0020), e `equipeResponsavel` é o valor do campo "Time responsável" (unidade organizacional, não pessoa).
 */
export interface ExtensaoTambemBM {
  /** T11 (fase 1): o histórico de 24 meses que a base mock não tem. */
  entradasSazonais: EntradaSazonal[]
  /**
   * Pedido 105 (E7.64): `true` = `entradasSazonais` vem da base real (`dim_card`) e o T11 só publica com 20 demandas ou mais na
   * janela e nos filtros (mínimo da biblioteca); abaixo disso sai vazio. Ausente = mock (as contagens pequenas dos testes seguem).
   */
  dadoReal?: boolean
  /** O22: instante do primeiro comentário humano; `null` = ainda sem toque; ausente = sem dado. */
  primeiroToque: Record<string, number | null>
  /**
   * O22 (P2 = A do dono): cards que ficaram FORA do cálculo por falta de leitura, por situação: `leitura_incompleta` (a leitura do card não fechou) e `autor_pendente`
   * (o autor da primeira atualização ainda não está disponível, inclusive o card já encerrado). Só situação, nunca autor nem texto; o O22 conta o que cai nos filtros.
   */
  toqueForaDoCalculo: Record<string, 'leitura_incompleta' | 'autor_pendente'>
  /** O26: número de passagens de mão por card entregue (inteiro >= 0); ausente = sem dado. */
  passagens: Record<string, number>
  /** T13: vínculos `predecessor` (só os que a coleta lê; pai/filho e relativo não entram). */
  vinculos: VinculoPredecessor[]
  /** E6: histórico do prazo (versões) dos projetos; projeto ausente = sem versão, e o E6 o conta em `semData`. */
  datasProjeto: Record<string, DatasProjeto>
  /** E8: faixa de concentração por sistema na janela de 12 meses que termina em "hoje". */
  conhecimentoSistema: ConhecimentoSistema[]
  /**
   * T14: valor do campo "Time responsável" por card (nome da equipe; lista se o campo for de múltipla escolha, Q-T14-9 = A);
   * `null` ou lista vazia = campo vazio; ausente = sem time.
   */
  equipeResponsavel: Record<string, string | readonly string[] | null>
  /**
   * T14 (R-1 = B): "outros times" publicável? Um booleano por `<projetoId>|<slug da equipe>|<granularidade>`, calculado fora
   * da biblioteca (no mock, gerado direto; na coleta real, pelo projetor). A biblioteca nunca conta pessoas.
   * Chave ausente = não publicável (o mais restritivo).
   */
  outrosPublicavel: Record<string, boolean>
  /**
   * T14 (Q-T14-5 = D): equipes e os sistemas ligados a cada uma (`ConfigBM.equipes[].sistemas`). A base lida do banco
   * ainda não guarda essa configuração (o mapeamento equipe -> sistema é da WS1 e vem na fase 3), então o mock a
   * entrega aqui. Vazio = a biblioteca usa o `ConfigBM` da própria base.
   */
  configEquipes: { nome: string; sistemas: readonly string[] }[]
}

export const EXTENSAO_TAMBEM_BM_VAZIA: ExtensaoTambemBM = {
  entradasSazonais: [],
  primeiroToque: {},
  toqueForaDoCalculo: {},
  passagens: {},
  vinculos: [],
  datasProjeto: {},
  conhecimentoSistema: [],
  equipeResponsavel: {},
  outrosPublicavel: {},
  configEquipes: [],
}

/** Chave de `outrosPublicavel`. */
export const chaveOutrosPublicavel = (
  projetoId: string,
  slugEquipe: string,
  granularidade: 'story' | 'frente',
): string => `${projetoId}|${slugEquipe}|${granularidade}`
