import type { ComponentType } from 'react'
import type { FiltrosFluxo, FiltrosSustentacao } from '@metricas-dspd/contratos'

type RegistroDe<F> = Readonly<Record<string, ComponentType<{ filtros: F }>>>

/**
 * Monta, pelo registro do painel (F2 do 122), o cartão de um id que o lugar efetivo pôs em "Métricas complementares".
 * O registro é do próprio painel: núcleo e complementares, cada um só no seu painel e na sua fonte.
 */
export function cartaoDoRegistro<F extends FiltrosFluxo | FiltrosSustentacao>(
  registro: RegistroDe<F>,
  id: string,
  filtros: F,
) {
  const C = registro[id]
  return C ? <C key={id} filtros={filtros} /> : null
}
