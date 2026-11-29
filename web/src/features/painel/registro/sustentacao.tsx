import type { ComponentType } from 'react'
import type { FiltrosSustentacao } from '@metricas-dspd/contratos'
import { CartaoEISust } from '@/features/espera-invisivel/components/CartaoEI'
import { CartaoPV1 } from '@/features/percepcao/CartaoPV1'
import {
  CartaoO17,
  CartaoS10,
  CartaoS11,
  CartaoS12,
  CartaoS8,
  CartaoS9,
} from '@/features/complementares/sustentacao'
import { CartaoS1 } from '@/features/sustentacao/components/CartaoS1'
import { CartaoS2 } from '@/features/sustentacao/components/CartaoS2'
import { CartaoS3 } from '@/features/sustentacao/components/CartaoS3'
import { CartaoS4 } from '@/features/sustentacao/components/CartaoS4'
import { CartaoS5 } from '@/features/sustentacao/components/CartaoS5'
import { CartaoS6 } from '@/features/sustentacao/components/CartaoS6'
import { CartaoS7 } from '@/features/sustentacao/components/CartaoS7'

/** Embrulho de uma linha (exceção do D5): o PV1 não recebe filtros. */
const CartaoPV1Registro: ComponentType<{ filtros: FiltrosSustentacao }> = () => <CartaoPV1 />

/** Registro do painel Sustentação (D5 do 117, F2 do 122): núcleo, percepção e complementares; não monta nada. */
export const REGISTRO_SUSTENTACAO: Readonly<
  Record<string, ComponentType<{ filtros: FiltrosSustentacao }>>
> = {
  s2: CartaoS2,
  s1: CartaoS1,
  s3: CartaoS3,
  s4: CartaoS4,
  s5: CartaoS5,
  s6: CartaoS6,
  s7: CartaoS7,
  'ei-sust': CartaoEISust,
  pv1: CartaoPV1Registro,
  s9: CartaoS9,
  s10: CartaoS10,
  s8: CartaoS8,
  s11: CartaoS11,
  o17: CartaoO17,
  s12: CartaoS12,
}
