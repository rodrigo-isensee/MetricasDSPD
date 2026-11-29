/**
 * Pedido 119, K-914 (E1.128): custo estimado em reais da aba Capacidade/Tático, pela biblioteca T2.5. Custo = horas apontadas x valor médio da
 * hora. O valor da hora vem de quem chama (a rota lê a configuração); aqui não há leitura de ambiente nem número fixo. Só BusinessMap, nada
 * de pessoa (a entrada não tem pessoa), nunca meta. Sem valor da hora, nenhum custo sai (`semDado`). Critério: `VERSAO_CRITERIO_CAPACIDADE_CUSTO`.
 */
import { amostraPequena } from '../../core/estatistica'
import { horas } from './comum'

/** Horas apontadas (em segundos) num card entregue no período; a categoria e a entrega são decididas por quem chama. */
export interface EntregaComHoras {
  cardId: number
  segundos: number
}

export interface EntradaCusto {
  /** Valor médio da hora em reais; nulo, zero ou negativo = sem valor configurado, logo sem custo. */
  valorHoraReais: number | null
  /** Cards entregues no período com as horas apontadas neles. */
  entregas: readonly EntregaComHoras[]
  /** Horas apontadas na categoria administrativa (capacitação e administrativo), em segundos. */
  administrativoSegundos: number
}

export type MotivoSemDado = 'sem-valor-da-hora' | 'sem-campo-de-tamanho' | 'sem-entrega'

export interface CustoPorEntrega {
  semDado: boolean
  motivo: MotivoSemDado | null
  /** Entregas na base do custo médio. */
  n: number
  /** De 1 a 19 entregas: o valor sai com o aviso e `n` (ADR 0039). */
  amostraPequena: boolean
  aviso: string | null
  /** Soma dos custos das entregas, em reais. */
  totalReais: number | null
  /** Total dividido pelas entregas, em reais; ausente com 0 entrega ou sem valor da hora. */
  porEntregaReais: number | null
  horas: number
}

export interface CustoAdministrativo {
  semDado: boolean
  motivo: MotivoSemDado | null
  horas: number
  totalReais: number | null
}

export interface CustoPorFaixa {
  semDado: true
  motivo: 'sem-campo-de-tamanho'
  faixas: []
}

export interface ResultadoCusto {
  valorHoraReais: number | null
  porEntrega: CustoPorEntrega
  administrativo: CustoAdministrativo
  porFaixa: CustoPorFaixa
}

const centavos = (v: number): number => Math.round(v * 100) / 100

const valorValido = (v: number | null): v is number => v !== null && Number.isFinite(v) && v > 0

export function calcularCusto(e: EntradaCusto): ResultadoCusto {
  const valor = valorValido(e.valorHoraReais) ? e.valorHoraReais : null
  const segundos = e.entregas.reduce((s, x) => s + Math.max(0, x.segundos), 0)
  const n = e.entregas.length
  const horasEntrega = horas(segundos)
  const pequena = amostraPequena(n)

  let motivoEntrega: MotivoSemDado | null = null
  if (valor === null) motivoEntrega = 'sem-valor-da-hora'
  else if (n === 0) motivoEntrega = 'sem-entrega'
  const semDadoEntrega = motivoEntrega !== null

  const porEntrega: CustoPorEntrega = {
    semDado: semDadoEntrega,
    motivo: motivoEntrega,
    n,
    amostraPequena: !semDadoEntrega && pequena,
    aviso:
      !semDadoEntrega && pequena
        ? `Amostra pequena: ${n} entrega${n === 1 ? '' : 's'}; o custo médio não é estatística firme`
        : null,
    totalReais: valor === null ? null : centavos(horasEntrega * valor),
    porEntregaReais: valor === null || n === 0 ? null : centavos((horasEntrega * valor) / n),
    horas: horasEntrega,
  }

  const horasAdm = horas(Math.max(0, e.administrativoSegundos))
  const administrativo: CustoAdministrativo = {
    semDado: valor === null,
    motivo: valor === null ? 'sem-valor-da-hora' : null,
    horas: horasAdm,
    totalReais: valor === null ? null : centavos(horasAdm * valor),
  }

  return {
    valorHoraReais: valor,
    porEntrega,
    administrativo,
    // P11/P5: o BusinessMap não tem o campo de tamanho; a faixa não é inventada (decisão do dono: seguir sem dado)
    porFaixa: { semDado: true, motivo: 'sem-campo-de-tamanho', faixas: [] },
  }
}
