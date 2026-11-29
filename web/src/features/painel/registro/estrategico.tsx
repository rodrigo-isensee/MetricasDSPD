import type { ComponentType } from 'react'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CartaoEIFL3 } from '@/features/espera-invisivel/components/CartaoEI'
import { CartaoE4, CartaoE5 } from '@/features/complementares/previsao'
import { CartaoE6, CartaoE7, CartaoE8, CartaoE9 } from '@/features/complementares/estrategicas'
import { CartaoE1 } from '@/features/estrategico/components/CartaoE1'
import { CartaoE2 } from '@/features/estrategico/components/CartaoE2'
import { CartaoE3 } from '@/features/estrategico/components/CartaoE3'

/** Registro do painel Estratégico (D5 do 117, F2 do 122): núcleo e complementares, só deste painel; não monta nada. */
export const REGISTRO_ESTRATEGICO: Readonly<
  Record<string, ComponentType<{ filtros: FiltrosFluxo }>>
> = {
  e1: CartaoE1,
  e2: CartaoE2,
  e3: CartaoE3,
  'ei-fl3': CartaoEIFL3,
  e9: CartaoE9,
  e4: CartaoE4,
  e5: CartaoE5,
  e6: CartaoE6,
  e7: CartaoE7,
  e8: CartaoE8,
}
