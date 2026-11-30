/**
 * Fonte única da regra LGPD de colunas de pessoa (data-model §9, garantia 1).
 * Usada pelos testes estáticos das migrações, do seed e do catálogo, e pelo `gerarGrants` (GRANT por coluna).
 * Decisão do usuário: nomes NÃO são pseudonimizados; nomes no analítico só nas colunas abaixo, que a API não lê.
 * As chaves usam os nomes de schema SEM prefixo de teste.
 */
export const SEGMENTO_PESSOA =
  /^(pessoa|responsav\w*|usuario\w*|user\w*|agente\w*|atendente\w*|solicitante\w*|autor\w*|criador\w*|email\w*|login\w*|assignee\w*|justificativa\w*)$/i;

/** Colunas de pessoa PERMITIDAS no analítico, por `schema.tabela.coluna`. Nova entrada exige mudar o data-model §9. */
export const COLUNAS_PESSOA: readonly string[] = [
  'dspd_bm.dim_card.responsaveis',
  'dspd_bm.dim_card_versao.responsaveis',
  // Pedido 052, F3 (Q-8 = B, ADR 0020 revisão 3): nome do responsável por GET /users; tabela fora da API, sem GRANT ao dspd_api.
  'dspd_bm.dim_responsavel.responsavel_id',
  'dspd_bm.dim_responsavel.responsavel_nome',
  // Pedido 059 (K-193, ADR 0020 revisão 4, R4-4 e R4-6): chave opaca de pessoa (pseudônimo: dado pessoal, LGPD art. 13 §4) e o HMAC da
  // lista de supressão. Fora do `dspd_api` (nenhuma dessas tabelas está em `paraApi`); só a rota da aba, com papel próprio, lerá `pessoa_ref`.
  'dspd_bm.dim_responsavel.pessoa_ref',
  'dspd_bm.fato_apontamento.pessoa_ref',
  // E2.21: view definer que diz quem é do time; só a rota da aba a lê (GRANT por coluna), nunca o `dspd_api`.
  'dspd_bm.apt_pessoa_time.pessoa_ref',
  'dspd_bm.cfg_pessoa_eliminada.hash_usuario',
  // Pedido 113 (K-600 L2, M2.2): chave opaca da pessoa no setor pela lista do RH (0048); tabela fora do `dspd_api`; o papel da aba lê só pessoa_ref, centro_custo e a vigência.
  'dspd_bm.ref_pessoa_setor.pessoa_ref',
  // Pedido 123 (RHC-B1, E1.322; ADR 0020 R12-2 alterada em 2026-11-30, data-model §13.4): par de chaves opacas "estas contas são a mesma pessoa" (0063); tabela fora do `dspd_api`;
  // o papel da aba lê só estas duas e a vigência. Nunca nome, cadastro, hash nem centro.
  'dspd_bm.ref_pessoa_grupo.pessoa_ref',
  'dspd_bm.ref_pessoa_grupo.pessoa_ref_principal',
];

/** Exceções por `schema.tabela.coluna`, com justificativa. Sem curinga nem prefixo. Nova exceção exige mudar o data-model §9. */
export const EXCECOES_PESSOA: Readonly<Record<string, string>> = {
  'dspd_bm.dim_card.area_solicitante': 'área organizacional (briefing 4.5), não pessoa',
  'dspd_bm.dim_card_versao.area_solicitante': 'área organizacional (briefing 4.5), não pessoa',
  'dspd_ac.dim_chamado.justificativa_informada': 'indicador booleano derivado (FA-003); o texto livre nunca é gravado',
  'dspd_ac.dim_chamado_versao.justificativa_informada': 'indicador booleano derivado (FA-003); o texto livre nunca é gravado',
  'dspd_ac.dim_chamado.com_agente': 'só o booleano "há agente" (ADR 0020, D-9); o id e o nome do agente nunca saem do MySQL',
  'dspd_ac.dim_chamado_versao.com_agente': 'só o booleano "há agente" (ADR 0020, D-9); o id e o nome do agente nunca saem do MySQL',
};

export const segmentos = (coluna: string): string[] => coluna.split('_').filter(Boolean);
export const colunaDePessoa = (coluna: string): boolean => segmentos(coluna).some((s) => SEGMENTO_PESSOA.test(s));
/** `schema.tabela` sem aspas e sem prefixo de teste; verdadeiro se a coluna viola a regra (não é permitida nem exceção). */
export const violaLgpd = (schemaTabela: string, coluna: string): boolean => {
  const chave = `${schemaTabela}.${coluna}`;
  return colunaDePessoa(coluna) && !(chave in EXCECOES_PESSOA) && !COLUNAS_PESSOA.includes(chave);
};
