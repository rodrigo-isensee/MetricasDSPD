/**
 * Marcação de EXIBIÇÃO (pedido 117, ADR 0040): em que lugar cada cartão aparece, para todos.
 * O valor por cartão é `painel` ou `complementares`. Só a posição muda: alerta, meta, aviso e payload
 * continuam pelo catálogo. Marcação vazia = o painel de hoje. A Percepção de valor fica fora.
 * Nunca identifica nem compara pessoas.
 */
import { z } from 'zod'
import {
  CARTOES_RETIRADOS,
  PAINEIS_COM_CARTOES,
  cartaoPorId,
  type CartaoId,
  type PainelComCartoes,
} from './cartoes'

export const LUGARES = ['painel', 'complementares'] as const
export type Lugar = (typeof LUGARES)[number]

const lugarSchema = z.enum(LUGARES)

/** Escrita estrita (S4): id do painel, fora da percepção, sem chave desconhecida. */
const lugaresDoPainelSchema = z.object({ lugar: z.record(z.string(), lugarSchema) }).strict()

const paineisSchema = z
  .partialRecord(z.enum(PAINEIS_COM_CARTOES), lugaresDoPainelSchema)
  .superRefine((paineis, ctx) => {
    for (const [painel, valor] of Object.entries(paineis)) {
      for (const id of Object.keys(valor.lugar)) {
        const cartao = cartaoPorId(painel as PainelComCartoes, id)
        if (!cartao || cartao.grupo === 'percepcao') {
          ctx.addIssue({
            code: 'custom',
            path: [painel, 'lugar', id],
            message: 'cartão inexistente neste painel ou fora da marcação',
          })
        }
      }
    }
  })

const revisaoSchema = z.number().int().min(0)

export const marcacaoExibicaoSchema = z
  .object({
    versao: z.literal(1),
    /** `versao_id` da linha vigente; 0 = sem marcação gravada. */
    revisao: revisaoSchema,
    paineis: paineisSchema,
    /** `registrado_em` da linha vigente; null = sem marcação gravada. */
    atualizadoEm: z.string().nullable(),
  })
  .strict()
export type MarcacaoExibicao = z.infer<typeof marcacaoExibicaoSchema>

/** Corpo do `PUT /exibicao`: só `revisao` e `paineis` (o resto é montado pela rota). */
export const corpoMarcacaoExibicaoSchema = z
  .object({ revisao: revisaoSchema, paineis: paineisSchema })
  .strict()
export type CorpoMarcacaoExibicao = z.infer<typeof corpoMarcacaoExibicaoSchema>

export const MARCACAO_PADRAO: MarcacaoExibicao = {
  versao: 1,
  revisao: 0,
  paineis: {},
  atualizadoEm: null,
}

const padrao = (): MarcacaoExibicao => ({ ...MARCACAO_PADRAO, paineis: {} })

const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Leitura tolerante (A12): estrutura inválida (não objeto, `versao` ≠ 1) vira `MARCACAO_PADRAO`.
 * Id retirado do catálogo é mapeado (`CARTOES_RETIRADOS`); id desconhecido, da percepção ou valor de
 * lugar desconhecido descarta só a entrada. A escrita continua estrita.
 */
export function lerMarcacaoExibicao(bruto: unknown): MarcacaoExibicao {
  if (!ehObjeto(bruto) || bruto.versao !== 1) return padrao()
  const { revisao, atualizadoEm } = bruto
  if (typeof revisao !== 'number' || !Number.isInteger(revisao) || revisao < 0) {
    return padrao()
  }
  const paineis: MarcacaoExibicao['paineis'] = {}
  if (ehObjeto(bruto.paineis)) {
    for (const painel of PAINEIS_COM_CARTOES) {
      const bloco = bruto.paineis[painel]
      if (!ehObjeto(bloco) || !ehObjeto(bloco.lugar)) continue
      const lugar: Record<CartaoId, Lugar> = {}
      for (const [idBruto, valor] of Object.entries(bloco.lugar)) {
        const lugarValido = lugarSchema.safeParse(valor)
        if (!lugarValido.success) continue
        let id = idBruto
        if (Object.hasOwn(CARTOES_RETIRADOS, idBruto)) {
          const novo = CARTOES_RETIRADOS[idBruto]
          if (novo == null) continue
          id = novo
        }
        const cartao = cartaoPorId(painel, id)
        if (!cartao || cartao.grupo === 'percepcao') continue
        lugar[id] = lugarValido.data
      }
      if (Object.keys(lugar).length > 0) paineis[painel] = { lugar }
    }
  }
  return {
    versao: 1,
    revisao,
    paineis,
    atualizadoEm: typeof atualizadoEm === 'string' ? atualizadoEm : null,
  }
}

/** Lugar de um cartão: a marcação; sem marcação, o catálogo (complementar = `complementares`). Única fonte do lugar. */
export function lugarEfetivo(
  painel: PainelComCartoes,
  id: CartaoId,
  marcacao: MarcacaoExibicao = MARCACAO_PADRAO,
): Lugar {
  const marcado = marcacao.paineis[painel]?.lugar[id]
  if (marcado) return marcado
  return cartaoPorId(painel, id)?.grupo === 'complementar' ? 'complementares' : 'painel'
}
