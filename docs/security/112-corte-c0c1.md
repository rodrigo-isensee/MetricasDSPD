---
tipo: revisao-seguranca
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-corte-c0c1
commit: 19d08a87dde08549270624e6c826f29b7721607a
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-22
---

# Review de segurança: roteiros C0 e C1 do corte, revalidação da volta (E1.350)

Revalidação estática de `docs/qa/112-corte-c0-roteiro.md` e `docs/qa/112-corte-c1-roteiro.md` no head `19d08a87` (o `Revisar-sha` do brief, `93700a08`, é o commit da arquitetura e não tem os roteiros; o brief manda ler o último commit da branch). Nada rodou contra banco, nem carga, nem teste. As rodadas anteriores (E1.334 em `d3711a8f`, E1.347 em `e3652a67`) ficam no git.

Gatilhos: dado de pessoa (responsáveis, worklog pseudonimizado), credenciais do banco e da integração, integridade do histórico (append-only), operação em base real.

**Delta lido.** `forge-check parecer delta` (`e3652a67..19d08a87`): nenhum arquivo do domínio mudou. Delta documental lido inteiro: c0 regra 4 (c0:29-35) e a linha da conferência sobre conexão; c1 seção 0 (c1:41, 47-51) e W3/W4 (c1:216-217). Conferido no código: `scripts/lib-pg.sh:10,17-20`, `server/src/plataforma/config.ts:143,152-156`, `server/src/entradas/apontamento-businessmap.ts:29,47`.

**Achados anteriores.** Nenhum achado novo nesta rodada; os quatro abertos foram resolvidos no delta.

- A1 a A5: resolvidos na rodada E1.347; o delta não os toca.
- A6 (bloqueante) resolvido: c1:48 fixa o papel de leitura do `devops-engineer` para todas as consultas da C1, nunca `dspd_migrador`, `dspd_coletor` nem `dspd_ref`, com `SELECT current_user;` antes de cada bloco e GRANT pedido em vez de troca de papel. c1:49 separa o backup em sessão própria ou com `PGUSER` só no comando, nunca exportado, e avisa a queda em `dspd_migrador` do `lib-pg.sh` (conferida em `lib-pg.sh:17`).
- A7 (bloqueante) resolvido: c0:29-35. Conexão só da configuração local; agente não abre, lista nem imprime `.pgpass`, `PGPASSFILE`, credenciais nem ambiente (lista de comandos completa, `\conninfo` incluído); prompt só para o dono; falha de conexão para a rodada sem colar a mensagem do `psql`; `docker exec` com `-U` explícito e só na máquina local; `current_user` conferido contra os três papéis.
- A8 (recomendado) resolvido: c1:50 põe `PGSSLMODE=verify-full` e `PGSSLROOTCERT` no backup e na prova contra a base real e recusa o dump sem verificar o certificado. c1:51 atribui o papel que cria banco ao DBA ou ao `devops-engineer`, proíbe improvisá-lo e oferece o servidor à parte; sem a prova, a carga não roda (falha fechada).
- A9 (recomendado) resolvido: c1:41 e W3 (c1:216) dizem que o `ref-sync-apontamento` grava `ref_apontamento_*` com `dspd_ref`, idempotente, e abre versão de critério. W4 (c1:217) aceita `erro-interno` ou `configuracao`. A referência nova foi conferida no código: `config.ts:143` exige `PESSOA_ELIMINADA_SAL` com 32 caracteres no esquema do Apontamento; a validação lança `ErroConfiguracao`, que não é `ErroColetaBm` nem `ErroBusinessMap`, então `apontamento-businessmap.ts:47` imprime `erro-interno`; `config.ts:155-156` leva só o nome da variável, nunca o valor. A referência antiga (`apontamento/coleta.ts:275`), inexistente nesse caminho, saiu.

## Sondas

## Pode rodar como está?

- **C0:** sim, nas duas bases, na ordem da decisão 17a.
- **C1 e 4C:** sim, depois da C0 da mesma base e com a P4 fechada (backup e prova).

## Riscos aceitos e ferramentas

Nenhum risco aceito. Revisão só documental e de código; a entrega não toca código, dependência nem pipeline, então não houve varredura de segredos, dependências nem workflows, e nenhuma ferramenta faltou para o escopo. Suíte: nenhuma, porque a entrega é só documentação e não traz teste de abuso. Fora do alcance desta leitura (o `.env` não é lido): se o `.env` local define `PGUSER`, o `lib-pg.sh:10` o carrega com `set -a` e ele passaria por cima do `PGUSER=` do comando; a conferência de `current_user` e a sessão separada cobrem o efeito nas consultas.
