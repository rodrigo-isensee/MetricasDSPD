/**
 * Ids de equipe do fluxo (BusinessMap) chegam de fora da aba (a ponte em `app/ApontamentoRota`): a aba não lê a fonte de métricas (060).
 */
/** Só as equipes que existem no fluxo; sem a lista do fluxo (ainda), nada é levado (o fluxo descartaria com aviso). */
export const equipesLevaveis = (
  ids: readonly string[] | undefined,
  doFluxo: readonly string[] | undefined,
): string[] => (ids && doFluxo ? ids.filter((id) => doFluxo.includes(id)) : [])
