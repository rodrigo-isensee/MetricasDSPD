/** Métricas de sustentação (Acelerato) usam FiltrosSustentacao. */
export const METRICAS_SUSTENTACAO = [
    'S1',
    'S2',
    'S3',
    'S4',
    'S5',
    'S6',
    'S7',
    'S8',
    'S9',
    'S10',
    'S11',
    'S12',
    'O17',
    'EI_SUST',
    'TENDENCIA_SUST',
];
/** Métricas de tendência mensal: uma fonte cada, sem período nem tipo/prioridade (só `dataReferencia` e `equipe` opcional). Um id novo sem filtro entra aqui. */
export const METRICAS_TENDENCIA = ['TENDENCIA_FLUXO', 'TENDENCIA_SUST'];
/** Métricas cuja fonte é a pesquisa de percepção (nem BusinessMap, nem Acelerato). Não entram em `METRICAS_SUSTENTACAO`. */
export const METRICAS_PESQUISA = ['PV1'];
/**
 * Fonte de dados de uma métrica: ponto único que substitui o teste binário "é sustentação? senão é fluxo".
 * A Visão geral lê as duas fontes de fluxo/sustentação (`ambos`); a pesquisa nunca entra nessa composição.
 */
export function fonteDaMetrica(id) {
    if (id === 'VISAO_GERAL')
        return 'ambos';
    if (METRICAS_PESQUISA.includes(id))
        return 'pesquisa';
    return METRICAS_SUSTENTACAO.includes(id) ? 'acelerato' : 'businessmap';
}
export const APLICABILIDADE_FLUXO = {
    O1: ['equipe', 'tipo', 'sistema', 'periodo'],
    O2: ['equipe', 'tipo', 'sistema', 'periodo'],
    BLOQUEADOS: ['equipe', 'tipo', 'sistema', 'periodo'],
    O3: ['equipe', 'tipo', 'sistema', 'periodo'],
    O4: ['equipe', 'tipo', 'sistema', 'periodo'],
    O7: ['equipe', 'tipo', 'sistema', 'periodo'],
    O9: ['equipe', 'tipo', 'sistema', 'periodo'],
    O10: ['equipe', 'tipo', 'sistema', 'periodo'],
    O12: ['equipe', 'sistema', 'periodo'],
    O15: ['equipe', 'sistema', 'periodo'],
    O18: ['equipe', 'sistema', 'periodo'],
    T1: ['equipe', 'tipo', 'sistema', 'periodo'],
    T2: ['equipe', 'tipo', 'sistema', 'periodo'],
    T3: ['equipe', 'sistema', 'periodo'],
    T4: ['equipe', 'tipo', 'sistema', 'periodo'],
    T5: ['equipe', 'tipo', 'periodo'],
    T7: ['equipe', 'sistema', 'periodo'],
    T9: ['equipe', 'sistema', 'periodo'],
    E1: ['sistema', 'periodo'],
    E2: ['sistema', 'periodo'],
    E3: ['sistema', 'periodo'],
    O5: ['equipe', 'tipo', 'sistema', 'periodo'],
    O6: ['equipe', 'tipo', 'sistema', 'periodo'],
    O8: ['equipe', 'tipo', 'sistema', 'periodo'],
    O11: ['equipe', 'tipo', 'sistema', 'periodo'],
    O13: ['equipe', 'sistema', 'periodo'],
    O14: ['equipe', 'sistema', 'periodo'],
    O16: ['equipe', 'sistema', 'periodo'],
    O19: ['equipe', 'tipo', 'sistema', 'periodo'],
    O20: ['equipe', 'tipo', 'sistema', 'periodo'],
    O21: ['equipe', 'tipo', 'sistema', 'periodo'],
    O24: ['equipe', 'tipo', 'sistema', 'periodo'],
    O22: ['equipe', 'tipo', 'sistema', 'periodo'],
    O25: ['equipe', 'tipo', 'sistema', 'periodo'],
    O26: ['equipe', 'tipo', 'sistema', 'periodo'],
    // O27: bugs do BusinessMap; o tipo é a coluna do cartão (Bug interno | Defeito em produção), então o filtro de tipo não atua (como no O15).
    O27: ['equipe', 'sistema', 'periodo'],
    T6: ['equipe', 'sistema', 'periodo'],
    T8: ['equipe', 'sistema', 'periodo'],
    // T15 (E7.504): o recorte é o filtro de equipe (mais de um time ou nenhum: as sprints se somam); a mesma janela do T8.
    T15: ['equipe', 'sistema', 'periodo'],
    T10: ['equipe', 'tipo', 'sistema', 'periodo'],
    // T11: janela fixa de 24 meses mais o corrente; o período é aceito e ignorado (CA-12, "Não afetado por: Período"), como no E9.
    T11: ['equipe', 'tipo', 'sistema', 'periodo'],
    T12: ['equipe', 'tipo', 'sistema', 'periodo'],
    T13: ['equipe', 'tipo', 'sistema', 'periodo'],
    // T14: a equipe só diz qual é "meu time" e não recorta a população (recortar apagaria os outros times); tipo não se aplica.
    T14: ['equipe', 'sistema', 'periodo'],
    E4: ['sistema', 'periodo'],
    E5: ['sistema', 'periodo'],
    E6: ['sistema', 'periodo'],
    E7: ['sistema', 'periodo'],
    // E8: janela fixa de 12 meses até a data de corte sobre o agregado por sistema (D-3); nenhum filtro atua (filtrar por sistema apontaria a pessoa). O período é aceito e ignorado.
    E8: [],
    // E9 é retrato do dia: só o sistema atua; o período é aceito e ignorado ("Não afetado por: Período").
    E9: ['sistema'],
    // EI-FL1: o tipo é a dimensão (abas, um por vez), não filtro. EI-FL2 não usa tipo (tipos são de story). EI-FL3 é de segmento único (todos os projetos juntos, decisão do dono Q-5), sem abas por tipo.
    EI_FL1: ['equipe', 'sistema', 'periodo'],
    EI_FL2: ['equipe', 'sistema', 'periodo'],
    EI_FL3: ['sistema', 'periodo'],
};
