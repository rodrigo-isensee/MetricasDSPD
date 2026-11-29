import type { ComponentType } from 'react'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CartaoEIFL1 } from '@/features/espera-invisivel/components/CartaoEI'
import { CartaoO27 } from '@/features/complementares/CartaoO27'
import {
  CartaoO11,
  CartaoO13,
  CartaoO14,
  CartaoO16,
  CartaoO5,
  CartaoO6,
  CartaoO8,
} from '@/features/complementares/fluxo'
import {
  CartaoO19,
  CartaoO20,
  CartaoO21,
  CartaoO22,
  CartaoO24,
  CartaoO25,
  CartaoO26,
} from '@/features/complementares/operacionais'
import { CartaoBloqueados } from '@/features/operacional/components/CartaoBloqueados'
import { CartaoO1 } from '@/features/operacional/components/CartaoO1'
import { CartaoO10 } from '@/features/operacional/components/CartaoO10'
import { CartaoO12 } from '@/features/operacional/components/CartaoO12'
import { CartaoO15 } from '@/features/operacional/components/CartaoO15'
import { CartaoO18 } from '@/features/operacional/components/CartaoO18'
import { CartaoO2 } from '@/features/operacional/components/CartaoO2'
import { CartaoO3 } from '@/features/operacional/components/CartaoO3'
import { CartaoO4 } from '@/features/operacional/components/CartaoO4'
import { CartaoO7 } from '@/features/operacional/components/CartaoO7'
import { CartaoO9 } from '@/features/operacional/components/CartaoO9'

/**
 * Registro do painel Operacional (D5 do 117, F2 do 122): id do catálogo para o componente do cartão, núcleo e
 * complementares. Só consulta; ninguém monta daqui ainda (a montagem segue nas páginas até os lotes F3 a F6).
 * Importa só cartões deste painel, para a rota não carregar os dos outros (ADR 0003, F7).
 */
export const REGISTRO_OPERACIONAL: Readonly<
  Record<string, ComponentType<{ filtros: FiltrosFluxo }>>
> = {
  o2: CartaoO2,
  bloqueados: CartaoBloqueados,
  o1: CartaoO1,
  o3: CartaoO3,
  o9: CartaoO9,
  o4: CartaoO4,
  o12: CartaoO12,
  o10: CartaoO10,
  o7: CartaoO7,
  o15: CartaoO15,
  o18: CartaoO18,
  'ei-fl1': CartaoEIFL1,
  o5: CartaoO5,
  o6: CartaoO6,
  o8: CartaoO8,
  o19: CartaoO19,
  o22: CartaoO22,
  o20: CartaoO20,
  o24: CartaoO24,
  o21: CartaoO21,
  o25: CartaoO25,
  o26: CartaoO26,
  o11: CartaoO11,
  o14: CartaoO14,
  o13: CartaoO13,
  o16: CartaoO16,
  o27: CartaoO27,
}
