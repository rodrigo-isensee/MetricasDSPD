import { z } from 'zod'

/** Datas AAAA-MM-DD (America/Sao_Paulo). */
const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const opcao = z.object({ id: z.string().min(1), nome: z.string().min(1) }).strict()
/** Equipe (fluxo ou Sustentação): `setorId` = id da opção de setor a que pertence (opcional: ausente quando a equipe não tem setor mapeado). */
const opcaoEquipe = opcao.extend({ setorId: z.string().min(1).optional() }).strict()
const historico = z.object({ inicio: data, fim: data }).strict()

export const opcoesFiltroFluxoSchema = z
  .object({
    dominio: z.literal('businessmap'),
    equipes: z.array(opcaoEquipe),
    tipos: z.array(opcao),
    sistemas: z.array(opcao),
    /** L10a do 097 (E7): setores sem sobrenome; opcional para a resposta de servidor anterior seguir válida. */
    setores: z.array(opcao).optional(),
    historico,
  })
  .strict()
const recorte = z
  .object({
    organizacoes: z.array(z.string().min(1)).min(1),
    tipos: z.array(z.string().min(1)).min(1),
    equipes: z.array(z.string().min(1)).min(1),
  })
  .strict()
export const opcoesFiltroSustentacaoSchema = z
  .object({
    dominio: z.literal('acelerato'),
    equipes: z.array(opcaoEquipe),
    prioridades: z.array(opcao),
    /** 116 (B2): setores das equipes presentes (ordem alfabética); opcional para a resposta de servidor anterior seguir válida. */
    setores: z.array(opcao).optional(),
    /** K-215: listas vigentes do recorte; opcional (ausente se alguma lista está vazia, e para o servidor anterior). */
    recorte: recorte.optional(),
    historico,
  })
  .strict()
export const opcoesFiltroSchema = z.discriminatedUnion('dominio', [
  opcoesFiltroFluxoSchema,
  opcoesFiltroSustentacaoSchema,
])

const instante = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/)
export const referenciaSchema = z
  .object({
    dataReferencia: data,
    ultimaColeta: z
      .object({ businessmap: instante.nullable(), acelerato: instante.nullable() })
      .strict(),
    versaoCriterio: z.string(),
  })
  .strict()
export type OpcoesFiltroDto = z.infer<typeof opcoesFiltroSchema>
export type ReferenciaDto = z.infer<typeof referenciaSchema>
