import { describe, expect, it } from 'vitest';
import { carregarConfigApi } from '../src/plataforma/config.js';
import { linkDoCard, modeloDeLinkValido } from '../src/plataforma/link-card.js';

// K-620 (pedido 113): modelo do endereço do card no BusinessMap, validado na partida, e a substituição segura dos marcadores.
const BASE = { PG_API_URL: 'postgres://dspd_api:SENHA-SECRETA-620@127.0.0.1:5432/metricas' };
const MODELO = 'https://conta.exemplo.com/ctrl_board/{quadro}/cards/{card}/details/';

describe('modeloDeLinkValido', () => {
  it('aceita https com {card}, com ou sem {quadro}', () => {
    expect(modeloDeLinkValido(MODELO)).toBe(true);
    expect(modeloDeLinkValido('https://conta.exemplo.com/card/{card}')).toBe(true);
    expect(modeloDeLinkValido('https://conta.exemplo.com/ver?card={card}&q={quadro}')).toBe(true);
  });
  for (const ruim of [
    'http://conta.exemplo.com/card/{card}',
    'https://conta.exemplo.com/card/',
    'https://usuario:senha@conta.exemplo.com/card/{card}',
    'https://localhost/card/{card}',
    'https://app.localhost/card/{card}',
    'https://127.0.0.1/card/{card}',
    'https://[::1]/card/{card}',
    'https://{card}.exemplo.com/x',
    'https://conta.exemplo.com/{outro}/{card}',
    'https://conta.exemplo.com/{card}#{quadro}',
    'ftp://conta.exemplo.com/{card}',
    'nao-e-url {card}',
    // Porta que não é número: o analisador de URL recusa o endereço mesmo com os marcadores trocados.
    'https://conta.exemplo.com:porta/card/{card}',
    '',
  ])
    it('recusa: ' + ruim, () => {
      expect(modeloDeLinkValido(ruim)).toBe(false);
    });
});

describe('BUSINESSMAP_URL_CARD na configuração da API', () => {
  it('é opcional: ausente ou vazia fica indefinida', () => {
    expect(carregarConfigApi(BASE).BUSINESSMAP_URL_CARD).toBeUndefined();
    expect(carregarConfigApi({ ...BASE, BUSINESSMAP_URL_CARD: '' }).BUSINESSMAP_URL_CARD).toBeUndefined();
  });
  it('modelo válido passa como veio', () => {
    expect(carregarConfigApi({ ...BASE, BUSINESSMAP_URL_CARD: MODELO }).BUSINESSMAP_URL_CARD).toBe(MODELO);
  });
  it('modelo inválido recusa a partida e cita só o nome da variável, nunca o valor nem a senha', () => {
    const valor = 'http://usuario:SEGREDO-620@conta.exemplo.com/{card}';
    let msg = '';
    try { carregarConfigApi({ ...BASE, BUSINESSMAP_URL_CARD: valor }); } catch (e) { msg = (e as Error).message; }
    expect(msg).toContain('BUSINESSMAP_URL_CARD');
    expect(msg).not.toContain('SEGREDO-620');
    expect(msg).not.toContain('SENHA-SECRETA-620');
  });
});

describe('linkDoCard', () => {
  it('monta o endereço com quadro e card só dígitos', () => {
    expect(linkDoCard(MODELO, '12', '3456')).toBe('https://conta.exemplo.com/ctrl_board/12/cards/3456/details/');
  });
  it('sem modelo, link nulo', () => {
    expect(linkDoCard(undefined, '12', '3456')).toBeNull();
  });
  it('card ou quadro fora de dígitos não geram link (nada é escapado para dentro do endereço)', () => {
    expect(linkDoCard(MODELO, '12', '34/../56')).toBeNull();
    expect(linkDoCard(MODELO, '1 2', '3456')).toBeNull();
    expect(linkDoCard(MODELO, 'quadro-teste', '3456')).toBeNull();
    expect(linkDoCard('https://conta.exemplo.com/card/{card}', 'quadro-teste', '3456')).toBe('https://conta.exemplo.com/card/3456');
  });
});
