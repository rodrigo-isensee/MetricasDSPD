import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 113 (regularidade, lote B1, ADR 0020 revisão 10 R10-7, Q-R9): a forma do termo do dicionário do apontamento ganha a palavra inteira (`=ponte`), o comentário só com a palavra (`==atestado`)
 * e o par de palavras seguidas (`licenca medica`), para o subgrupo `ausencia` não casar `ponteiro`, `licença de software` nem `medição`. Sem coluna e sem
 * tabela nova: a forma vai no próprio `termo_normalizado`, e só o CHECK (que aceitava letras e dígitos) passa a aceitar a marca `=` ou `==` e um espaço entre
 * duas palavras. O termo de prefixo de sempre continua válido, então as linhas existentes não mudam. O `down` volta ao CHECK antigo e só é aplicável sem termo
 * de forma nova gravado (nas vigências antigas não há; num banco com a versão 2026-11-25-v4 carregada a volta falha alto, de propósito: nada é apagado).
 */
const ANTIGO = `termo_normalizado ~ '^[a-z0-9]{2,40}$'`;
const NOVO = `termo_normalizado ~ '^(={0,2}[a-z0-9]{2,40}|[a-z0-9]{2,40} [a-z0-9]{2,40})$'`;

export const ddl = (S: Esquemas): Ddl => {
  const t = `${S.bm}.ref_apontamento_termo`;
  return {
    up: [
      `ALTER TABLE ${t} DROP CONSTRAINT ref_apontamento_termo_termo_normalizado_check`,
      `ALTER TABLE ${t} ADD CONSTRAINT ck_ref_apontamento_termo_forma CHECK (${NOVO})`,
    ],
    down: [
      `ALTER TABLE ${t} DROP CONSTRAINT ck_ref_apontamento_termo_forma`,
      `ALTER TABLE ${t} ADD CONSTRAINT ref_apontamento_termo_termo_normalizado_check CHECK (${ANTIGO})`,
    ],
  };
};
export const { up, down } = migracao(ddl);
