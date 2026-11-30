/**
 * Pedido 119, L5c e BK3 (P4, k917 §3.1): os sete cruzamentos de horas e resultado da aba Capacidade/Tático, como no HTML do
 * dono. Função pura da biblioteca T2.5 que recebe só números (variação das horas por categoria e valores dos indicadores
 * já calculados por quem chama): não importa `acelerato` nem recalcula nada. O bloco de cada indicador (BusinessMap ou
 * Acelerato) é rótulo de origem, nunca soma as fontes.
 *
 * Limiares da versão P12 (`ParametrosPlacar`): 0,5 p.p. nas horas; no indicador, a regra do Placar (`variacaoPequena`: 5% com mínimo de 0,5; 1 p.p. em `pct`). Nenhum dado de pessoa.
 *
 * Estados, nesta ordem de precedência:
 * - `sem-dado`: C1 e C2 com `sustentacao` entre as linhas sem horas (o lado das horas não tem fonte), ou o indicador que o
 *   teste usa não existe ou não tem fonte (P10); só C6 e C7 não usam indicador;
 * - `sem-base`: variação das horas ou valor do indicador contra a base ausente;
 * - `amostra-pequena`: indicador com 1 a 19 itens (G7, ADR 0039); nunca `presente`, nem `nao-observado`;
 * - `presente` ou `nao-observado`: o teste do HTML.
 */
import { PARAMETROS_PLACAR_V1, type ParametrosPlacar } from '../../core/criterios'
import { amostraPequena } from '../../core/estatistica'
import { variacaoPequena, type UnidadeIndicador } from './placar'

/** Ids fixos, na ordem de exibição (o mesmo conjunto de `IDS_CRUZAMENTO` do contrato). */
export const IDS_CRUZAMENTOS = [
  'sustentacao-incidentes-alta',
  'sustentacao-incidentes-estaveis',
  'saude-incidentes-queda',
  'capacitacao-sem-evolucao',
  'administrativo-sem-melhora',
  'consultoria-alta',
  'discovery-alta',
] as const
export type IdCruzamento = (typeof IDS_CRUZAMENTOS)[number]
export type EstadoCruzamento =
  'presente' | 'nao-observado' | 'sem-base' | 'amostra-pequena' | 'sem-dado'

/** Indicador testado por um cruzamento, já calculado por quem chama. */
export interface IndicadorDoCruzamento {
  /** Id do indicador no bloco do cruzamento (por exemplo `incidentes-mes`). */
  id: string
  /** Indicador sem fonte hoje (P10): o cruzamento sai `sem-dado`. */
  semDado?: boolean
  atual: number | null
  /** Média do indicador na mesma linha de base das horas. */
  base: number | null
  /** Itens por trás do valor; de 1 a 19 o cruzamento sai `amostra-pequena`. */
  n?: number
  /** Só para C4 e C5 ("sem evolução", "sem melhora"): `maior-melhor` (padrão) ou `menor-melhor`. */
  direcao?: 'maior-melhor' | 'menor-melhor'
  /** Unidade do indicador, para a regra do Placar (`pct` compara em p.p.); ausente = `numero`. */
  unidade?: UnidadeIndicador
}

export interface EntradaCruzamentos {
  /** Variação das horas em p.p. contra a base, por id de categoria; `null` ou ausente = sem base. */
  horas: Readonly<Record<string, number | null>>
  /** Indicador de cada cruzamento que usa indicador; ausente = sem dado. */
  indicadores: Readonly<Partial<Record<IdCruzamento, IndicadorDoCruzamento>>>
  /** Categorias sem horas de fonte (hoje `sustentacao`): C1 e C2 saem `sem-dado` quando ela está aqui. */
  linhasSemHoras?: readonly string[]
  parametros?: ParametrosPlacar
}

export interface ResultadoCruzamento {
  id: IdCruzamento
  categoria: string
  indicador: { bloco: 'businessmap' | 'acelerato'; id: string } | null
  estado: EstadoCruzamento
}

type Teste = 'alta-e-sobe' | 'alta-e-estavel' | 'alta-e-cai' | 'alta-sem-melhora' | 'so-horas'

/** Definição fixa de cada cruzamento: categoria das horas, bloco do indicador (`null` = só horas) e teste do HTML. */
const DEFINICAO: Readonly<
  Record<
    IdCruzamento,
    { categoria: string; bloco: 'businessmap' | 'acelerato' | null; teste: Teste }
  >
> = {
  'sustentacao-incidentes-alta': {
    categoria: 'sustentacao',
    bloco: 'acelerato',
    teste: 'alta-e-sobe',
  },
  'sustentacao-incidentes-estaveis': {
    categoria: 'sustentacao',
    bloco: 'acelerato',
    teste: 'alta-e-estavel',
  },
  'saude-incidentes-queda': {
    categoria: 'saude-tecnologica',
    bloco: 'acelerato',
    teste: 'alta-e-cai',
  },
  'capacitacao-sem-evolucao': {
    categoria: 'capacitacao',
    bloco: 'businessmap',
    teste: 'alta-sem-melhora',
  },
  'administrativo-sem-melhora': {
    categoria: 'administrativo',
    bloco: 'businessmap',
    teste: 'alta-sem-melhora',
  },
  'consultoria-alta': { categoria: 'consultoria', bloco: null, teste: 'so-horas' },
  'discovery-alta': { categoria: 'discovery', bloco: null, teste: 'so-horas' },
}

const SO_COM_HORAS_DE_FONTE: readonly IdCruzamento[] = [
  'sustentacao-incidentes-alta',
  'sustentacao-incidentes-estaveis',
]

function estadoDe(
  id: IdCruzamento,
  e: EntradaCruzamentos,
  par: ParametrosPlacar,
): { estado: EstadoCruzamento; indicadorId: string | null } {
  const def = DEFINICAO[id]
  const ind = e.indicadores[id]
  const indicadorId = def.bloco === null || ind === undefined ? null : ind.id
  const com = (estado: EstadoCruzamento) => ({ estado, indicadorId })

  if (SO_COM_HORAS_DE_FONTE.includes(id) && (e.linhasSemHoras ?? []).includes(def.categoria))
    return com('sem-dado')
  if (def.bloco !== null && (ind === undefined || ind.semDado === true)) return com('sem-dado')

  const dh = e.horas[def.categoria] ?? null
  if (dh === null || !Number.isFinite(dh)) return com('sem-base')
  const horasAltas = dh >= par.limiarEsforcoPontosPercentuais
  if (def.teste === 'so-horas') return com(horasAltas ? 'presente' : 'nao-observado')

  // Daqui em diante o cruzamento usa indicador e ele existe e tem fonte.
  const i = ind as IndicadorDoCruzamento
  if (i.atual === null || i.base === null || !Number.isFinite(i.atual) || !Number.isFinite(i.base))
    return com('sem-base')
  if (i.n !== undefined && amostraPequena(i.n)) return com('amostra-pequena')

  const pequena = variacaoPequena(
    { atual: i.atual, base: i.base, unidade: i.unidade ?? 'numero' },
    par,
  )
  if (def.teste === 'alta-sem-melhora') {
    const piorou = i.direcao === 'menor-melhor' ? i.atual > i.base : i.atual < i.base
    return com(horasAltas && (pequena || piorou) ? 'presente' : 'nao-observado')
  }
  const indicadorOk =
    def.teste === 'alta-e-sobe'
      ? !pequena && i.atual > i.base
      : def.teste === 'alta-e-estavel'
        ? pequena
        : !pequena && i.atual < i.base
  return com(horasAltas && indicadorOk ? 'presente' : 'nao-observado')
}

export function calcularCruzamentos(e: EntradaCruzamentos): ResultadoCruzamento[] {
  const par = e.parametros ?? PARAMETROS_PLACAR_V1
  return IDS_CRUZAMENTOS.map((id): ResultadoCruzamento => {
    const def = DEFINICAO[id]
    const { estado, indicadorId } = estadoDe(id, e, par)
    return {
      id,
      categoria: def.categoria,
      indicador:
        def.bloco === null || indicadorId === null ? null : { bloco: def.bloco, id: indicadorId },
      estado,
    }
  })
}
