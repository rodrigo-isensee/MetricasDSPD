/**
 * Link do card no BusinessMap (K-620, plano 113-ver-os-cards §4). O endereço vem de um modelo da configuração (`BUSINESSMAP_URL_CARD`, não secreto),
 * com os marcadores `{card}` (obrigatório) e `{quadro}` (opcional). Quem monta é o servidor; o front só pinta o `href` do contrato.
 */
export const MARCADOR_CARD = '{card}';
export const MARCADOR_QUADRO = '{quadro}';
const SO_DIGITOS = /^\d+$/;

/** Modelo válido: https, sem credencial nem localhost, com `{card}`, e nenhum outro marcador além de `{quadro}`. Mensagem sem o valor. */
export function modeloDeLinkValido(modelo: string): boolean {
  if (!modelo.includes(MARCADOR_CARD)) return false;
  if (/[{}]/.test(modelo.replaceAll(MARCADOR_CARD, '').replaceAll(MARCADOR_QUADRO, ''))) return false;
  // Os marcadores só valem no caminho ou na consulta, nunca no endereço do servidor.
  const autoridade = /^https:\/\/([^/?#]*)/i.exec(modelo)?.[1];
  if (autoridade === undefined || /[{}]/.test(autoridade)) return false;
  // Troca os marcadores por dígitos para o analisador de URL ver um endereço comum.
  const comum = modelo.replaceAll(MARCADOR_CARD, '1').replaceAll(MARCADOR_QUADRO, '1');
  if (!URL.canParse(comum)) return false;
  const u = new URL(comum);
  if (u.protocol !== 'https:' || u.username !== '' || u.password !== '' || u.hash !== '') return false;
  const host = u.hostname.toLowerCase();
  // Sem localhost e sem IP literal (v4 ou v6): o BusinessMap tem nome de domínio.
  return host !== 'localhost' && !host.endsWith('.localhost') && !host.startsWith('[') && !/^[\d.]+$/.test(host);
}

/**
 * Substitui os marcadores. `cardId` e `quadroId` só com dígitos (senão `null`, sem link); `encodeURIComponent` por garantia.
 * Sem modelo = `null` (a tela mostra só o identificador). Modelo com `{quadro}` e quadro inválido = `null`.
 */
export function linkDoCard(modelo: string | undefined, quadroId: string, cardId: string): string | null {
  if (modelo === undefined || !SO_DIGITOS.test(cardId)) return null;
  if (modelo.includes(MARCADOR_QUADRO) && !SO_DIGITOS.test(quadroId)) return null;
  return modelo.replaceAll(MARCADOR_QUADRO, encodeURIComponent(quadroId)).replaceAll(MARCADOR_CARD, encodeURIComponent(cardId));
}
