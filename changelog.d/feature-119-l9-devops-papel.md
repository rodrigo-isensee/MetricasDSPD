### Adicionado

- Papel `dspd_api_capacidade` (aba Capacidade do Tático, pedido 119, L9, E1.120): criado pelo init do Postgres, por `docker/postgres/reparar-papeis.sh` (volume antigo) e por `deploy/sql/00_papeis_e_banco.sql` (gerado), com CONNECT em `metricas` e senha própria, `DSPD_PWD_CAPACIDADE` (variável `PWD_CAPACIDADE` no roteiro do DBA). O compose de desenvolvimento tem senha padrão `capacidade_dev`; o da homologação exige a senha forte no `.env.homolog` (sem padrão; `homolog:subir` recusa valor `*_dev` ou curto) e liga `PG_CAPACIDADE_URL` na api. O compose de produção não liga a rota. `.env.example` e `.env.homolog.example` trazem os nomes. **Ação do dono na homologação:** defina `DSPD_PWD_CAPACIDADE` no `.env.homolog` (como foi com `DSPD_PWD_PESQUISA` e `DSPD_PWD_APONTAMENTO`) e, em volume já existente, rode `docker/postgres/reparar-papeis.sh` como administrador e depois `db:migrate` para o papel receber os GRANTs; volume novo já nasce com o papel.
- Regras de lint do servidor (R12-10 e A3): só `modulos/capacidade` abre e usa o pool do papel (fora dele, só `app`, a entrada `api` e o `openapi` conhecem o módulo), e nenhum arquivo de `capacidade/` além de `montagem.ts` importa os dois lados (BusinessMap e Acelerato) no mesmo arquivo.

### Alterado

- `scripts/gerar-sql-migracoes` cria o papel `dspd_api_capacidade` no banco descartável e gera o `9000_grants.sql` e o `consolidado.sql` já com os GRANTs por coluna dele. O papel segue fora de `PAPEIS` (a migração não falha onde ele não existe); entra em `PAPEIS` quando o dono tiver criado o papel em todos os ambientes.
