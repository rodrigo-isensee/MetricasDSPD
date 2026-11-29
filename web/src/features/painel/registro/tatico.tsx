import type { ComponentType } from 'react'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CartaoEIFL2 } from '@/features/espera-invisivel/components/CartaoEI'
import { CartaoT6, CartaoT8, CartaoT15 } from '@/features/complementares/previsao'
import {
  CartaoT10,
  CartaoT11,
  CartaoT12,
  CartaoT13,
  CartaoT14,
} from '@/features/complementares/taticas'
import { CartaoT1 } from '@/features/tatico/components/CartaoT1'
import { CartaoT2 } from '@/features/tatico/components/CartaoT2'
import { CartaoT3 } from '@/features/tatico/components/CartaoT3'
import { CartaoT4 } from '@/features/tatico/components/CartaoT4'
import { CartaoT5 } from '@/features/tatico/components/CartaoT5'
import { CartaoT7 } from '@/features/tatico/components/CartaoT7'
import { CartaoT9 } from '@/features/tatico/components/CartaoT9'

/** Registro do painel Tático (D5 do 117, F2 do 122): núcleo e complementares, só deste painel; não monta nada. */
export const REGISTRO_TATICO: Readonly<Record<string, ComponentType<{ filtros: FiltrosFluxo }>>> = {
  t2: CartaoT2,
  t1: CartaoT1,
  t5: CartaoT5,
  t4: CartaoT4,
  t3: CartaoT3,
  t9: CartaoT9,
  t7: CartaoT7,
  'ei-fl2': CartaoEIFL2,
  t6: CartaoT6,
  t8: CartaoT8,
  t15: CartaoT15,
  t11: CartaoT11,
  t12: CartaoT12,
  t10: CartaoT10,
  t13: CartaoT13,
  t14: CartaoT14,
}
