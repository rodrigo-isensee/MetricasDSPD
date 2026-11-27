import { z } from 'zod';
import { METRICA_IDS } from './comum.js';
/** Estado de coleta por fonte (plano integracao-real, D1): frescor no corpo, nunca em cabeçalho. */
export const resultadoColetaSchema = z.enum(['ok', 'parcial', 'falha']);
/** Só categoria: nunca mensagem, SQL, stack ou credencial (CA-15). */
export const tipoErroColetaSchema = z.enum([
    'indisponivel',
    'autenticacao',
    'tempo-esgotado',
    'dados-invalidos',
    'desconhecido',
]);
export const contagensColetaSchema = z
    .object({
    lidos: z.number().int().nonnegative(),
    novos: z.number().int().nonnegative(),
    atualizados: z.number().int().nonnegative(),
    arquivadosPreservados: z.number().int().nonnegative(),
    excluidosPreservados: z.number().int().nonnegative(),
})
    .strict();
export const eventoColetaSchema = z
    .object({
    id: z.string(),
    inicio: z.string(),
    fim: z.string(),
    duracaoMs: z.number().int().nonnegative(),
    resultado: resultadoColetaSchema,
    tipoErro: tipoErroColetaSchema.nullable(),
    efeito: z.enum(['aplicada', 'parcial-aplicada', 'anteriores-mantidos']),
    contagens: contagensColetaSchema.nullable(),
})
    .strict();
export const janelaCalibracaoSchema = z
    .object({
    inicio: z.string(),
    fim: z.string(),
    origem: z.enum(['inicio-coleta', 'criterio']),
    criterioId: z.string().nullable(),
    metricas: z.array(z.enum(METRICA_IDS)),
})
    .strict();
export const seloFrescorSchema = z.enum(['atual', 'atrasado', 'falha', 'sem-coleta']);
/**
 * Chamados com categoria de incidente (prefixo de incidente) das equipes do recorte que ficaram em outras organizações (K-598, decisões 8a e 25b):
 * só a contagem e quando foi medida, sem organização, equipe nem pessoa. O BusinessMap é sempre `null`; o Acelerato é `null` sem nenhuma medição.
 */
export const foraDoRecorteSchema = z
    .object({
    chamados: z.number().int().nonnegative(),
    /** Fim da coleta que mediu, no mesmo formato de `fim` do evento. */
    medidoEm: z.string(),
})
    .strict();
export const estadoColetaSchema = z
    .object({
    dominio: z.enum(['businessmap', 'acelerato']),
    selo: seloFrescorSchema,
    horasDesdeUltimaOk: z.number().nonnegative().nullable(),
    ultimaOk: eventoColetaSchema.nullable(),
    ultimaTentativa: eventoColetaSchema.nullable(),
    proximaPrevista: z.string(),
    /** Últimos 14 dias, resultado diferente de ok. */
    falhasRecentes: z.array(eventoColetaSchema),
    /** Só as vigentes. */
    calibracao: z.array(janelaCalibracaoSchema),
    metricasEmCalibracao: z.array(z.enum(METRICA_IDS)),
    foraDoRecorte: foraDoRecorteSchema.nullable(),
})
    .strict();
export const POR_PAGINA_COLETAS = 20;
export const paginaColetasSchema = z
    .object({
    itens: z.array(eventoColetaSchema),
    pagina: z.number().int().min(1),
    porPagina: z.literal(POR_PAGINA_COLETAS),
    total: z.number().int().nonnegative(),
})
    .strict();
