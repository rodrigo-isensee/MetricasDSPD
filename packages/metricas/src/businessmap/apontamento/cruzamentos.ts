/**
 * Pedido 119, L5c (P4, k917 §3.1): os cruzamentos C4 a C7 de horas e resultado da aba Capacidade/Tático, como no HTML do
 * dono (C1 a C3 entram no BK3). Função pura da biblioteca T2.5 que recebe só números (variação das horas por categoria e valores dos indicadores
 * já calculados por quem chama): não importa `acelerato` nem recalcula nada. O bloco de cada indicador (BusinessMap ou
 * Acelerato) é rótulo de origem, nunca soma as fontes.
 *
 * Limiares da versão P12 (`ParametrosPlacar`): 0,5 p.p. nas horas e 5% no indicador. Nenhum dado de pessoa.
 *
 * Estados, nesta ordem de precedência:
 * - `sem-dado`: o indicador que o teste usa não existe ou não tem fonte (P10); só C6 e C7 não usam indicador;
 * - `sem-base`: variação das horas ou valor do indicador contra a base ausente;
 * - `amostra-pequena`: indicador com 1 a 19 itens (G7, ADR 0039); nunca `presente`, nem `nao-observado`;
 * - `presente` ou `nao-observado`: o teste do HTML.
 */
import { PARAMETROS_PLACAR_V1, type ParametrosPlacar } from '../../core/criterios'
import { amostraPequena } from '../../core/estatistica'

/** Ids fixos, na ordem de exibição (C4 a C7 do `IDS_CRUZAMENTO` do contrato; C1 a C3 entram no BK3). */
export const IDS_CRUZAMENTOS = [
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
  /** Para C4 e C5 ("sem evolução", "sem melhora"): `maior-melhor` (padrão) ou `menor-melhor`. */
  direcao?: 'maior-melhor' | 'menor-melhor'
}

export interface EntradaCruzamentos {
  /** Variação das horas em p.p. contra a base, por id de categoria; `null` ou ausente = sem base. */
  horas: Readonly<Record<string, number | null>>
  /** Indicador de cada cruzamento que usa indicador; ausente = sem dado. */
  indicadores: Readonly<Partial<Record<IdCruzamento, IndicadorDoCruzamento>>>
  parametros?: ParametrosPlacar
}

export interface ResultadoCruzamento {
  id: IdCruzamento
  categoria: string
  indicador: { bloco: 'businessmap' | 'acelerato'; id: string } | null
  estado: EstadoCruzamento
}

type Teste = 'alta-sem-melhora' | 'so-horas'

/** Definição fixa de cada cruzamento: categoria das horas, bloco do indicador (`null` = só horas) e teste do HTML. */
const DEFINICAO: Readonly<
  Record<
    IdCruzamento,
    { categoria: string; bloco: 'businessmap' | 'acelerato' | null; teste: Teste }
  >
> = {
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

function estadoDe(
  id: IdCruzamento,
  e: EntradaCruzamentos,
  par: ParametrosPlacar,
): { estado: EstadoCruzamento; indicadorId: string | null } {
  const def = DEFINICAO[id]
  const ind = e.indicadores[id]
  const indicadorId = def.bloco === null || ind === undefined ? null : ind.id
  const com = (estado: EstadoCruzamento) => ({ estado, indicadorId })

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

  const semMelhora = i.direcao === 'menor-melhor' ? i.atual >= i.base : i.atual <= i.base
  return com(horasAltas && semMelhora ? 'presente' : 'nao-observado')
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
