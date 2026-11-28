import { FLAGS_QUALIDADE, type RespostaApontamento } from '@metricas-dspd/contratos'
import { ordenarNeutro } from '../../core/ordenar'
import { taxa } from '../../core/estatistica'
import { agrupar, doTime, numeroDe, pctComPiso } from './comum'
import { ehCompleto, flagsEfetivas } from './filtros'
import type { LinhaApontamento } from './tipos'

type Qualidade = RespostaApontamento['qualidade']
type PorFlag = Qualidade['geral']['porFlag']

/**
 * Qualidade de um conjunto de apontamentos: "completos" mede só o texto (K-742, P-118-A = 1a): a base (n) são os apontamentos de card COM
 * iniciativa, a linha sem iniciativa sai do numerador e do denominador, e o completo é o da base sem flag de `FLAGS_DO_COMPLETO` (k de n; de 1 a 19 o percentual sai com status
 * insuficiente e o aviso de amostra pequena, decisão 18b; com 20 ou mais, ok) e cada flag vem com a contagem e o percentual sobre o conjunto (piso de 20, o3). Flags não excludentes
 * (M-11): os percentuais somam mais de 100%. Sempre as cinco flags, na ordem do contrato.
 */
function qualidadeDe(
  linhas: readonly LinhaApontamento[],
  atipicos: ReadonlySet<string>,
): { apontamentos: number; completos: Qualidade['geral']['completos']; porFlag: PorFlag } {
  const n = linhas.length
  const base = linhas.filter((l) => !l.semIniciativa)
  const flags = linhas.map((l) => flagsEfetivas(l, atipicos))
  return {
    apontamentos: n,
    completos: taxa(base.filter((l) => ehCompleto(l, atipicos)).length, base.length),
    porFlag: FLAGS_QUALIDADE.map((flag) => {
      const k = flags.filter((f) => f.includes(flag)).length
      return { flag, apontamentos: k, pct: pctComPiso(k, n, n) }
    }),
  }
}

/** A qualidade geral conta todas as linhas; por pessoa, só o time (`outra-area` soma várias pessoas e fica de fora). */
export function calcularQualidade(
  linhas: readonly LinhaApontamento[],
  atipicos: ReadonlySet<string>,
): Qualidade {
  const { completos, porFlag } = qualidadeDe(linhas, atipicos)
  const porPessoa = [...agrupar(doTime(linhas), (l) => l.pessoaRef)].map(([ref, ls]) => ({
    pessoaRef: ref,
    ...qualidadeDe(ls, atipicos),
  }))
  return {
    geral: { completos, porFlag },
    porPessoa: ordenarNeutro(porPessoa, (p) => [numeroDe(p.pessoaRef)]),
    flagsNaoExcludentes: true,
  }
}
