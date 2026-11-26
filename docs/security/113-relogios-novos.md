---
tipo: revisao-seguranca
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-relogios-novos
commit: f9def919a9b13456dc6944bad22b53a642f4c1de
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-25
---

# Review de segurança: 113-como-ler-para-leigos, relógios novos (E18.60)

Primeira rodada. Lido `2d6a0625..f9def919` (44 arquivos): a migração, os SQL do DBA, os GRANTs, o projetor, o normalizador, o repositório e a biblioteca de métricas. Os testes e o mock foram lidos só onde tocam o esquema, os GRANTs ou a separação das fontes.

## Gatilhos

Gatilhos: banco (migração 0049, coluna nova), GRANT por coluna do `dspd_api` em `dim_card`, SQL do DBA (`deploy/sql`).

## Detalhe

Sem achado. O que foi conferido, com a evidência:

- **Migração aditiva e reversível.** `server/migrations/0049_bm_dim_card_saiu_backlog.ts:10-13`: o `up` só faz `ADD COLUMN saiu_backlog_em timestamptz(3) NULL`, sem UPDATE, DELETE nem DROP, e o `down` só remove a coluna. O histórico não é sobrescrito: `dim_card` é projeção e o passado é preenchido pela reprojeção (`projetor.ts`, `VERSAO_PROJETOR = 'bm-f4/4'`), que não chama a API do BusinessMap. O espelho `deploy/sql/0049_bm_dim_card_saiu_backlog.sql:5` e `deploy/sql/consolidado.sql:1754-1756` têm o mesmo DDL. O checksum está em `server/migrations/checksums.json` e o snapshot do esquema tem a coluna.
- **Nenhum dado de pessoa novo.** A coluna guarda só um instante (`marcos.ts`: a primeira entrada em coluna que não é de backlog). Ela não está em `COLUNAS_PESSOA` (`server/src/plataforma/db/lgpd.ts:12-13`; em `dim_card` só `responsaveis` está lá). O projetor continua sem gravar `responsaveis` vindo do staging (`projetor.ts:295-298`).
- **GRANT por coluna sem abrir coluna de pessoa.** O gerador (`server/src/plataforma/db/grants.ts:106-112`) dá ao `dspd_api` todas as colunas, menos as de `COLUNAS_PESSOA` e `COLUNAS_FORA_DA_API`. A única diferença em `deploy/sql/9000_grants.sql:133` e `consolidado.sql:1886` é `saiu_backlog_em` no fim da lista. `responsaveis` continua fora. O GRANT do `dspd_api_apontamento` em `dim_card` (`9000_grants.sql:427`, 5 colunas) não muda, e o do `dspd_coletor` (`:67`) é o de tabela, que já existia. O repositório lê a coluna nova (`server/src/modulos/metricas/repositorio.ts:60`), sem ler coluna de pessoa.
- **SQL editado à mão e igual ao gerado.** Os dois arquivos trazem o cabeçalho "GERADO, não edite à mão". O autor declara que os editou à mão e que o `db:sql` passou (ele gera os arquivos e compara o esquema do runner com o do consolidado num Postgres descartável). Não rodei o `db:sql` nesta rodada: ele sobe contêiner e regrava `deploy/sql` na worktree, que este parecer só lê. Vale o PQ do autor. O teste `server/tests/dim-card-saiu-backlog.test.ts:19-25` confere a linha de GRANT nos dois arquivos, a migração no consolidado e o DDL no espelho.
- **Fontes separadas.** O diff só toca o BusinessMap (`dspd_bm`, `packages/metricas/src/businessmap`, gerador BM do mock). O hash do Acelerato no mock não mudou (`docs/qa/evidencias/hash-base-fase-a.json`: `797abc95`).
- **Credenciais.** Nenhuma credencial, URL de conexão ou token entrou no diff (busca por padrões de segredo nas linhas adicionadas, sem ocorrência).

Testes rodados (vitest, 2 workers): `server/tests/dim-card-saiu-backlog.test.ts` e `server/tests/migracoes.estatico.test.ts`, 28 de 28 passaram. Os testes `.pg` (privilégio real por coluna) não rodam nesta área isolada.

Suíte: a branch ainda não tem PR. A suíte inteira, incluindo os `.pg` e o `db:sql`, fica para o CI do PR. Este parecer não afirma CI verde.

## Riscos aceitos e ferramentas

Sem risco novo aceito. Ferramentas: leitura estática, os dois testes acima e uma busca por padrões de segredo no diff. O `gitleaks`, o `osv-scanner` e o `semgrep` não estão no PATH desta estação (lacuna registrada). O diff não traz dependência nova.
