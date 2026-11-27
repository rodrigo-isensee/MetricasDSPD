/**
 * Setor do filtro do fluxo (pedido 097, E7, L10a). O nome do setor NUNCA vem do nome do quadro no BusinessMap (que traz o sobrenome do responsável):
 * vem do dicionário `setores` de `docs/architecture/fontes/businessmap-dominio.json`, já sem sobrenome, gravado em `ref_dominio` com
 * `campo = 'setor_quadro'` (`codigo` = id do quadro, `rotulo` = nome do setor). Este arquivo guarda o que o arquivo e a leitura do banco repartem.
 */
/** Valor de `ref_dominio.campo` do mapa `quadro_id` (codigo) -> nome do setor sem sobrenome (rotulo). */
export const CAMPO_SETOR_QUADRO = 'setor_quadro';
/** Valor de `ref_dominio.campo` do mapa centro de custo (codigo) -> nome do setor (rotulo), K-600 L3. Código organizacional, nunca dado de pessoa. */
export const CAMPO_SETOR_CENTRO_CUSTO = 'setor_centro_custo';
/** Centro de custo: só dígitos, 1 a 10, e nunca só zeros (K-617: `0` e `0000000000` não são centro). Zeros à esquerda de um centro real seguem aceitos e normalizados na gravação. */
export const CENTRO_CUSTO = /^(?!0+$)\d{1,10}$/;
/** Id de quadro: só dígitos. */
export const CODIGO_QUADRO = /^\d{1,10}$/;
/** Nome de quadro com sobrenome: termina em " - " mais letras maiúsculas (ex.: "Plataformas - SOBRENOME"). */
const SOBRENOME_EM_CAIXA_ALTA = /\s-\s\p{Lu}{2,}$/u;
/** Rótulo de setor aceito: sem o padrão de sobrenome em caixa alta e sem arroba (e-mail). Texto seguro geral é conferido por quem chama. */
export const rotuloDeSetorSeguro = (rotulo: string): boolean => !SOBRENOME_EM_CAIXA_ALTA.test(rotulo.trim()) && !rotulo.includes('@');

/**
 * Lista FECHADA dos setores (P-110-50, K-342): os 6 pares id do quadro (código) -> nome do setor (rótulo). O dicionário
 * `businessmap-dominio.json` segue como fonte dos quadros por setor, mas um par fora desta constante não entra (carga recusada, leitura descartada).
 * Setor novo exige mudança de código e pergunta ao dono antes.
 */
export const SETORES_FECHADOS = [
  { codigo: '23', rotulo: 'Sistemas Corporativos' },
  { codigo: '24', rotulo: 'Escritório de Processos e Projetos' },
  { codigo: '25', rotulo: 'Sistemas de Vendas e Operações' },
  { codigo: '27', rotulo: 'Plataformas' },
  { codigo: '31', rotulo: 'Ciência de Dados' },
  { codigo: '79', rotulo: 'Marketing e Vendas' },
] as const;
type RotuloSetor = (typeof SETORES_FECHADOS)[number]['rotulo'];
/** Os 6 rótulos, em tupla para `z.enum`, derivados de `SETORES_FECHADOS` (uma só fonte). */
export const ROTULOS_SETOR = SETORES_FECHADOS.map((s) => s.rotulo) as unknown as readonly [RotuloSetor, ...RotuloSetor[]];
/** O par (código, rótulo) é um dos 6 da lista fechada. */
export const setorFechado = (codigo: string, rotulo: string): boolean => SETORES_FECHADOS.some((s) => s.codigo === codigo && s.rotulo === rotulo.trim());
