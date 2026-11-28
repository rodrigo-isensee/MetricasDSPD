import type { OpcaoFiltro } from '@metricas-dspd/contratos'

/**
 * Relação equipe para setor (pedido 110, E2.270). A API traz, em cada opção de equipe, o id do setor
 * (`setorId`, o mesmo id das opções de `setores`). Vale para os dois domínios (116, F1), sempre com as equipes e os
 * setores do próprio domínio; campo opcional: sem ele em nenhuma equipe (resposta antiga), a lista não é restringida.
 */
export type OpcaoEquipe = OpcaoFiltro & { setorId?: string | undefined }

const setorDe = (o: OpcaoEquipe): string | undefined => o.setorId

const temRelacao = (equipes: readonly OpcaoEquipe[]): boolean =>
  equipes.some((o) => setorDe(o) !== undefined)

/** Equipes oferecidas: com setor escolhido, só as dele; sem setor (ou sem a relação na resposta), todas. */
export function equipesDoSetor(
  equipes: readonly OpcaoEquipe[],
  setores: readonly string[] | undefined,
): readonly OpcaoEquipe[] {
  if (!setores || setores.length === 0 || !temRelacao(equipes)) return equipes
  return equipes.filter((o) => {
    const s = setorDe(o)
    return typeof s === 'string' && setores.includes(s)
  })
}

/** Ids das equipes escolhidas que não pertencem ao(s) setor(es) escolhido(s) e, por isso, saem da seleção. */
export function equipesForaDoSetor(
  equipes: readonly OpcaoEquipe[],
  selecionadas: readonly string[],
  setores: readonly string[] | undefined,
): string[] {
  const permitidas = new Set(equipesDoSetor(equipes, setores).map((o) => o.id))
  return selecionadas.filter((id) => !permitidas.has(id))
}
