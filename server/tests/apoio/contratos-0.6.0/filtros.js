import { z } from 'zod';
import { EQUIPES_SUSTENTACAO, PRIORIDADES, TIPOS_FILTRO, periodoSchema, } from './comum.js';
/** Slug do nome da equipe (`dim_chamado.equipe`), o mesmo formato do fluxo e do apontamento. */
const idEquipeSlug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/);
export const tipoFiltroSchema = z.enum(TIPOS_FILTRO);
/** Ids dos tipos de demanda na URL e nas opções de filtro (spec de UX 2.5). */
export const TIPO_ID = {
    Incidente: 'incidente',
    Requisição: 'requisicao',
    Melhoria: 'melhoria',
    'Bug interno': 'bug-interno',
    'Defeito em produção': 'defeito-producao',
    'Dívida técnica': 'divida-tecnica',
    Habilitador: 'habilitador',
    'Trabalho de produto': 'trabalho-produto',
};
/** Id (URL, opções de filtro) -> rótulo do contrato: o único mapa inverso de `TIPO_ID`. */
export const TIPO_POR_ID = new Map(Object.keys(TIPO_ID).map((t) => [TIPO_ID[t], t]));
/**
 * Filtros do fluxo (BusinessMap). Lista vazia = "Todos" (padrão). Equipe e sistema são ids
 * (slugs) vindos de `OpcoesFiltro`. Várias equipes = resultado consolidado, nunca comparação.
 */
export const filtrosFluxoSchema = z.object({
    equipe: z.array(z.string()),
    tipo: z.array(tipoFiltroSchema),
    sistema: z.array(z.string()),
    /**
     * Setores (slug do nome sem sobrenome, `OpcoesFiltroFluxo.setores`; 097, L10b): recorte pelo quadro atual do card. Ausente ou vazio =
     * "Todos". Só do BusinessMap; nunca bloco, série ou ordenação por setor.
     */
    setor: z.array(z.string()).optional(),
    periodo: periodoSchema,
});
/** Filtros da sustentação (Acelerato). Tipo distinto do fluxo de propósito. Sem filtro por agente. */
export const filtrosSustentacaoSchema = z.object({
    /** Slugs do nome da equipe (`dim_chamado.equipe`); só slug (os ids antigos saíram, K-287). */
    equipe: z.array(idEquipeSlug),
    prioridade: z.array(z.enum(PRIORIDADES)),
    periodo: periodoSchema,
});
export const PERIODOS_PADRAO = ['4s', '12s', '6m', '12m'];
export { EQUIPES_SUSTENTACAO };
