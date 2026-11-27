# Cópia do pacote publicado @metricas-dspd/contratos 0.6.0 (K-667)

Os 15 arquivos `.js` de `dist/` do pacote 0.6.0, sem alteração (iguais nos `node_modules` de duas cópias do front que fixam a 0.6.0).
É o último pacote publicado em que `tipo` é o enum fechado (`TIPOS_CARD` com `Trabalho de produto`); a partir da 0.7.0 o tipo é texto e aceita o nome real.
Quem usa: `server/tests/tipos-contrato-publicado.test.ts`, que prova que, com `BM_TIPOS_NOME_REAL` desligada, as respostas do servidor passam no schema que o front com pin 0.6.0 usa
(§5 de `docs/architecture/113-tipos-nome-real-contrato.md`, condição 1 da emenda do §2 de `docs/contratos/politica-de-mudanca.md`).
Não é dependência do repositório de propósito: o registro dos pacotes não é lido pela CI do back. Não edite estes arquivos; para trocar de versão, copie o `dist/` de outra.
`validacao.d.ts` é nosso: só os dois exports que o teste usa.
