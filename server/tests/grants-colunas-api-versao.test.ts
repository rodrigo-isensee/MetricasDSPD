import { describe, expect, it } from 'vitest';
import { COLUNAS_API_VERSAO, colunasApiVersaoSemPessoa } from '../src/plataforma/db/grants.js';
import { COLUNAS_PESSOA } from '../src/plataforma/db/lgpd.js';

// K-478: coluna de pessoa posta no mapa de leitura parcial de `*_versao` faz a geração falhar, com a coluna no texto.
describe('K-478: COLUNAS_API_VERSAO passa pelo filtro de COLUNAS_PESSOA', () => {
  it('o mapa real não tem coluna de pessoa', () => {
    expect(colunasApiVersaoSemPessoa()).toBe(COLUNAS_API_VERSAO);
  });

  it('coluna de pessoa no mapa falha com mensagem clara', () => {
    const pessoa = COLUNAS_PESSOA.find((x) => x.startsWith('dspd_bm.dim_card_versao.'));
    expect(pessoa, 'COLUNAS_PESSOA precisa listar uma coluna de dim_card_versao').toBeDefined();
    const coluna = pessoa!.split('.')[2]!;
    expect(() => colunasApiVersaoSemPessoa({ dim_card_versao: ['card_id', coluna] })).toThrow(new RegExp(`coluna de pessoa.*${pessoa}`));
  });
});
