import {
  MINIMO_AMOSTRA,
  FATIAS_T3,
  type FiltrosFluxo,
  type ResultadoE7,
} from '@metricas-dspd/contratos'
import { amostraPequena, taxa } from '../core/estatistica'
import { ordenarNeutro } from '../core/ordenar'
import { baseAmostral, criterios, dentro, ehDemanda, periodoDe, selecionar } from './comum'
import type { ContextoBM } from './indice'
import { fatiaT3De } from './t3'

/**
 * E7: entregas por sistema, sem R$ (D2 = A, pedido 011 de 2026-10-17; pedido 024). Peso = contagem de demandas
 * entregues no período (D-2); subtarefa, frente e projeto ficam fora. A natureza vem das quatro fatias do T3 (`fatiaT3De`, K-603 = b, mesma classificação do T3 e do E4; item com projeto acima não vira fatia à parte): este
 * módulo não tem mapeamento próprio. `participacao` = entregas do sistema / entregas do período (`taxa` da biblioteca),
 * só para sistema com 20 ou mais entregas; abaixo disso é `null` (um "k de k" seria tautológico) e a interface monta o
 * "k de n" com `entregas` e `total`; o sistema vai para o fim da lista. Sistema é dimensão permitida; nunca equipe nem
 * pessoa. Ordem por entregas, sem "pior" ou "melhor" (CA-11). Nenhum valor em dinheiro (custo, rateio) nem horas
 * apontadas entram na saída; as mudanças de critério estão em `VERSAO_CRITERIO_E7_SEM_REAIS` e `VERSAO_CRITERIO_E7_NATUREZA_PELAS_FATIAS_T3` (T2.6).
 */
export function calcularE7(ctx: ContextoBM, f: FiltrosFluxo): ResultadoE7 {
  const periodo = periodoDe(ctx, f)
  const entregues = selecionar(ctx, f, 'story', { semEquipe: true, semSetor: true, semTipo: true })
    .filter(ehDemanda)
    .filter((m) => dentro(ctx, m.entrega, periodo))
  const total = entregues.length
  const porSistema = new Map<string, (typeof entregues)[number][]>()
  for (const m of entregues) {
    const lista = porSistema.get(m.card.sistema)
    if (lista) lista.push(m)
    else porSistema.set(m.card.sistema, [m])
  }
  const sistemas = [...porSistema].map(([sistema, itens]) => {
    const e = itens.length
    return {
      sistema,
      entregas: e,
      participacao: e >= MINIMO_AMOSTRA ? taxa(e, total) : null,
      // K-592 L4a (ADR 0039, 11a): de 1 a 19 entregas no sistema, o irmão com `n` e o valor; o campo velho segue null
      ...(amostraPequena(e) ? { participacaoAmostraPequena: { n: e, valor: taxa(e, total) } } : {}),
      porNatureza: FATIAS_T3.map((natureza) => ({
        natureza,
        taxa: taxa(itens.filter((m) => fatiaT3De(m) === natureza).length, e),
      })),
    }
  })
  return {
    base: baseAmostral(total, 'demandas entregues', periodo),
    criterios: criterios('E7', periodo, periodo, ctx),
    total,
    sistemas: ordenarNeutro(sistemas, (s) => [
      s.entregas >= MINIMO_AMOSTRA ? 0 : 1,
      -s.entregas,
      s.sistema,
    ]),
  }
}
