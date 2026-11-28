import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 113 (K-567 L3a; desenho em `docs/architecture/113-k567-cards-excluidos.md` §3, parecer `docs/security/113-k567-desenho.md`, A3):
 * marca `fora_do_recorte` do BusinessMap (card que saiu da lista de quadros por mudança de quadro ou retirada do quadro da lista), a forma do
 * `fora_do_recorte` do Acelerato (0016). Nas três tabelas do card: `stg_card` (a marca nasce na cadeia da staging), `dim_card` (projeção) e
 * `dim_card_versao` (SCD2: saída e volta geram versão nova).
 * Aditiva: `ADD COLUMN ... NOT NULL DEFAULT false` com default constante só mexe no catálogo (não reescreve a tabela nem dispara os gatilhos de
 * imutabilidade); as linhas existentes ficam `false`, que é o estado verdadeiro delas. Os GRANTs saem do catálogo (`gerarGrants`): a API lê a coluna de
 * `dim_card` (o corte a usa); nada novo em `dim_card_versao` (só `COLUNAS_API_VERSAO`) nem em `stg_card`.
 * `down` recusa (A3) se já existir marca gravada: `DROP COLUMN` apagaria o registro e devolveria os cards às métricas sem rastro (dado nunca é apagado
 * para voltar). A marca vive na cadeia de `stg_card`; `dim_card_versao` e `dim_card` derivam dela.
 */
export const ddl = (S: Esquemas): Ddl => {
  const s = S.bm;
  const coluna = 'fora_do_recorte boolean NOT NULL DEFAULT false';
  return {
    up: ['stg_card', 'dim_card', 'dim_card_versao'].map((t) => `ALTER TABLE ${s}.${t} ADD COLUMN IF NOT EXISTS ${coluna}`),
    down: [
      `DO $guarda$ BEGIN
  IF EXISTS (SELECT 1 FROM ${s}.stg_card WHERE fora_do_recorte) THEN
    RAISE EXCEPTION 'stg_card tem card marcado fora_do_recorte: a volta foi recusada, nada foi alterado (a coluna guarda o registro da saída do recorte)';
  END IF;
END $guarda$`,
      ...['dim_card_versao', 'dim_card', 'stg_card'].map((t) => `ALTER TABLE ${s}.${t} DROP COLUMN IF EXISTS fora_do_recorte`),
    ],
  };
};
export const { up, down } = migracao(ddl);
