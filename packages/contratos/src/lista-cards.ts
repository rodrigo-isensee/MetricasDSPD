/**
 * Lista de cards por trás do O10 (backlog da visão do time) e do O12 (acordos vencidos), K-620 (pedido 113, plano 113-ver-os-cards).
 * Respostas fechadas (`.strict()`): só identificador do card, tipo, datas e dias. Nenhum campo de pessoa, de responsabilidade do atraso
 * nem de área solicitante; o título já é publicado no O2 e no Bloqueados (allow-list da base). `link` é montado pelo servidor.
 */
import { z } from 'zod'

/** Cartões com lista; outro cartão depois = uma entrada aqui, um schema de item e uma função na biblioteca. */
export const LISTAS_CARDS = ['O10', 'O12'] as const
export type ListaCardsId = (typeof LISTAS_CARDS)[number]

/** Situação de um acordo vencido do O12: os três ramos de `vencido`. */
export const SITUACOES_VENCIDO_O12 = [
  'aberto-vencido',
  'entregue-com-atraso',
  'descartado-apos-prazo',
] as const

/** Rótulo fixo ou nome real do tipo do BusinessMap (pedido 113, E13.20), como em `schemas.ts`. */
const tipo = z.string().min(1).max(80)
const itensMeta = z
  .object({
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1),
    total: z.number().int().min(0),
  })
  .strict()
const dataIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const link = z.string().nullable()

export const itemCardO12 = z
  .object({
    cardId: z.string(),
    titulo: z.string(),
    tipo,
    link,
    mesAcordo: z.string().regex(/^\d{4}-\d{2}$/),
    dataAcordada: dataIso,
    situacao: z.enum(SITUACOES_VENCIDO_O12),
    diasAtrasoUteis: z.number(),
  })
  .strict()

export const itemCardO10 = z
  .object({
    cardId: z.string(),
    titulo: z.string(),
    tipo,
    link,
    idadeDiasCorridos: z.number(),
    idadeDiasUteis: z.number(),
    /** O mesmo rótulo de `FAIXAS.backlog` que o histograma do O10 usa (por exemplo `91-180`, `366+`). */
    faixa: z.string(),
  })
  .strict()

export const listaCardsO12 = z
  .object({
    metrica: z.literal('O12'),
    dataReferencia: dataIso,
    itens: z.array(itemCardO12),
    itensMeta,
  })
  .strict()

export const listaCardsO10 = z
  .object({
    metrica: z.literal('O10'),
    dataReferencia: dataIso,
    itens: z.array(itemCardO10),
    itensMeta,
  })
  .strict()

export const SCHEMAS_LISTA_CARDS = { O10: listaCardsO10, O12: listaCardsO12 } as const

export type ItemCardO12 = z.infer<typeof itemCardO12>
export type ItemCardO10 = z.infer<typeof itemCardO10>
export type ListaCardsO12 = z.infer<typeof listaCardsO12>
export type ListaCardsO10 = z.infer<typeof listaCardsO10>
