/**
 * Marcação de EXIBIÇÃO (pedidos 117 e 122, ADR 0040): em que lugar cada cartão aparece e se está
 * habilitado, para todos. O lugar por cartão é `painel` ou `complementares`; `desabilitar` lista os
 * cartões que somem só da tela (exportação, Resumo e Pede atenção seguem, P2 do 122). Alerta, meta,
 * aviso e payload continuam pelo catálogo. Marcação vazia = o painel de hoje, tudo habilitado.
 * A Percepção de valor fica fora.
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
const lugaresDoPainelSchema = z
  .object({
    lugar: z.record(z.string(), lugarSchema).default({}),
    /** Ids desabilitados do painel (sem repetição); ausente = todos habilitados. */
    desabilitar: z.array(z.string()).default([]),
  })
  .strict()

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
      const vistos = new Set<string>()
      valor.desabilitar.forEach((id, i) => {
        const cartao = cartaoPorId(painel as PainelComCartoes, id)
        if (!cartao || cartao.grupo === 'percepcao') {
          ctx.addIssue({
            code: 'custom',
            path: [painel, 'desabilitar', i],
            message: 'cartão inexistente neste painel ou fora da marcação',
          })
        } else if (vistos.has(id)) {
          ctx.addIssue({
            code: 'custom',
            path: [painel, 'desabilitar', i],
            message: 'cartão repetido em desabilitar',
          })
        }
        vistos.add(id)
      })
    }
  })

const revisaoSchema = z.number().int().min(0)

export const marcacaoExibicaoSchema = z
  .object({
    versao: z.literal(2),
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
  versao: 2,
  revisao: 0,
  paineis: {},
  atualizadoEm: null,
}

const padrao = (): MarcacaoExibicao => ({ ...MARCACAO_PADRAO, paineis: {} })

const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Id de cartão válido da marcação: mapeia o retirado do catálogo (`CARTOES_RETIRADOS`) e descarta
 * (null) o sem destino, o desconhecido no painel e o da percepção.
 */
function idValido(painel: PainelComCartoes, idBruto: string): CartaoId | null {
  let id = idBruto
  if (Object.hasOwn(CARTOES_RETIRADOS, idBruto)) {
    const novo = CARTOES_RETIRADOS[idBruto]
    if (novo == null) return null
    id = novo
  }
  const cartao = cartaoPorId(painel, id)
  return !cartao || cartao.grupo === 'percepcao' ? null : id
}

/**
 * Leitura tolerante (A12): estrutura inválida (não objeto, `versao` fora de 1 e 2) vira `MARCACAO_PADRAO`.
 * A versão 1 (sem `desabilitar`) é lida como a 2 com tudo habilitado. Id retirado do catálogo é mapeado
 * (`CARTOES_RETIRADOS`); id desconhecido, da percepção, repetido ou valor de lugar desconhecido descarta
 * só a entrada. A escrita continua estrita.
 */
export function lerMarcacaoExibicao(bruto: unknown): MarcacaoExibicao {
  if (!ehObjeto(bruto) || (bruto.versao !== 1 && bruto.versao !== 2)) return padrao()
  const { revisao, atualizadoEm } = bruto
  if (typeof revisao !== 'number' || !Number.isInteger(revisao) || revisao < 0) {
    return padrao()
  }
  const paineis: MarcacaoExibicao['paineis'] = {}
  if (ehObjeto(bruto.paineis)) {
    for (const painel of PAINEIS_COM_CARTOES) {
      const bloco = bruto.paineis[painel]
      if (!ehObjeto(bloco)) continue
      const lugar: Record<CartaoId, Lugar> = {}
      if (ehObjeto(bloco.lugar)) {
        for (const [idBruto, valor] of Object.entries(bloco.lugar)) {
          const lugarValido = lugarSchema.safeParse(valor)
          if (!lugarValido.success) continue
          const id = idValido(painel, idBruto)
          if (id !== null) lugar[id] = lugarValido.data
        }
      }
      const desabilitar: CartaoId[] = []
      if (Array.isArray(bloco.desabilitar)) {
        for (const idBruto of bloco.desabilitar) {
          if (typeof idBruto !== 'string') continue
          const id = idValido(painel, idBruto)
          if (id !== null && !desabilitar.includes(id)) desabilitar.push(id)
        }
      }
      if (Object.keys(lugar).length > 0 || desabilitar.length > 0) {
        paineis[painel] = { lugar, desabilitar }
      }
    }
  }
  return {
    versao: 2,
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

/**
 * Habilitada de um cartão: sem marcação, todos habilitados (P5). Desabilitada some só da tela; o lugar
 * guardado fica e volta com a reabilitação. Única fonte de "mostrar ou não" (P1: para todos).
 */
export function habilitadaEfetiva(
  painel: PainelComCartoes,
  id: CartaoId,
  marcacao: MarcacaoExibicao = MARCACAO_PADRAO,
): boolean {
  return !marcacao.paineis[painel]?.desabilitar.includes(id)
}
