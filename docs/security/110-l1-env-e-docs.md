---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l1-env-e-docs
commit: e31d20818351e17c4e61296282fdc7bcd56aa0b3
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: 110-ship-to-production, lote 1 (E2.12)

Escopo: `git diff ab7c0dae..e31d2081` (só leitura): `.env.example`, `server/.env.example`, `docs/devops/110-env-exemplo-proposto.md`, notas em `docs/devops/105-implantacao-vm.md:3` e `docs/engineering/fluxo-homologacao.md:3`. Nenhum código de produção muda neste lote. Nenhum `.env` real aberto; os `.example` lidos por `git show`.

## Gatilhos
Gatilhos: `.env.example` (segredos e valores de exemplo); configuração lida na partida.

## Achados
- A1 (recomendado) .env.example:77 · o título "o código só as lê em teste" é falso: DSPD_SCHEMA_PREFIXO é lido e validado por toda entrada (config.ts:16), e DADOS_FONTE e DSPD_SCHEMA_PREFIXO_SEED recusam a partida da API (config.ts:141); reescrever o rótulo e marcar as duas como removidas.
- A2 (recomendado) server/.env.example:2 · "Todas opcionais, com padrão" cobre DB_HOST e DB_CA_ARQUIVO, que não têm padrão (docker-compose.prod.yml:31 falha sem DB_CA_ARQUIVO); separar as obrigatórias de produção.

## Sondas

## Detalhe dos achados
**Segredos e valores de exemplo (sem achado).** Varredura manual do diff: as únicas credenciais são as senhas de desenvolvimento já existentes antes do lote (`*_dev`, papéis do banco local), sem mudança de valor; todas as variáveis novas (`PORT`, `HOST`, `WORKER_*`, `DSPD_MODO_MOCK`, `DB_*`, `DSPD_BACKUP_*`, `ACELERATO_MYSQL_TLS_CERT_PEM`) entram comentadas e vazias ou com o padrão do código. `BUSINESSMAP_APIKEY`, `PESSOA_ELIMINADA_SAL` e as do Acelerato seguem sem valor. `DSPD_BACKUP_CONFIRMADO` é uma data, não segredo. Atende à regra "credenciais só em `.env`" do projeto.

**Logs sem conteúdo de certificado (sem achado).** O lote não muda código; `ACELERATO_MYSQL_TLS_CERT_PEM` (`.env.example:51`) só é lido no lote 2 (`49967f0a`, `server/src/modulos/acelerato/config.ts:42`), com o mesmo nome; o que o log faz com o PEM é escopo de E2.15. Neste head o coletor ainda exige `ACELERATO_MYSQL_TLS_CERT_FILE` (`server/src/modulos/acelerato/config.ts:31`): quem preencher só o PEM tem a partida recusada (falha fechada, sem perda de fixação TLS). Informativo: o bloco da proposta em `docs/devops/110-env-exemplo-proposto.md` não traz a linha do PEM que o assistente acrescentou; o arquivo aplicado é que vale.

**Falha na partida (conferido contra o código).** `DSPD_MODO_MOCK` aceita só o literal `homologacao` e qualquer outro valor recusa a partida (`server/src/plataforma/config.ts:38`), como o exemplo diz. `WORKER_INTERVALO_MS` com mínimo 1000 e `WORKER_FONTES` restrito a `businessmap,acelerato` batem com `config.ts:63-68`. A mensagem de erro de configuração cita só nomes (`config.ts:123-128`). `HOST=0.0.0.0` é o padrão real (`config.ts:39`); o exemplo orienta `127.0.0.1` em desenvolvimento e a guarda do `APONTAMENTO_NOMES` segue valendo.

**A1** · evidência `.env.example:77`, `:82`, `:83`, `:85`; `server/src/plataforma/config.ts:16`, `:141-146` · caminho de ataque: nenhum direto; o risco é de operação: quem lê "só em teste" não sabe que `DSPD_SCHEMA_PREFIXO` não vazio num servidor aponta a API e a coleta para outro conjunto de esquemas (o valor é validado por expressão regular, então só prefixos válidos), e quem descomenta `DADOS_FONTE=mock` seguindo a descrição tem a API recusada na partida (fail-safe, defesa do pedido 060) · severidade: baixa · correção mínima: rótulo "SÓ DESENVOLVIMENTO E TESTE LOCAL (nunca em servidor)" sem "o código só as lê em teste"; em `DSPD_SCHEMA_PREFIXO`, "vazio em servidor"; em `DADOS_FONTE` e `DSPD_SCHEMA_PREFIXO_SEED`, "removida no pedido 060: a presença recusa a partida da API" (ou apagar as duas linhas, decisão do autor) · esforço P · dono: devops-engineer.

**A2** · evidência `server/.env.example:2`, `:8`, `:11`; `docker-compose.prod.yml:31` · caminho de ataque: nenhum; falha de partida em produção por variável faltante é ruidosa (a orquestração para), não insegura · severidade: informativa · correção mínima: dividir em "opcionais (têm padrão): PORT, HOST, WORKER_FONTES, WORKER_INTERVALO_MS, DSPD_MODO_MOCK, DSPD_BACKUP_DIR, DSPD_BACKUP_CONFIRMADO" e "produção, sem padrão: DB_HOST, DB_PORT, DB_NOME, DB_CA_ARQUIVO" · esforço P · dono: devops-engineer.

**O que o CI deve conferir quando existir no GitDev:** (1) varredura de segredos do diff e do histórico com saída redigida; (2) que todo nome lido por `server/src/plataforma/config.ts` e `server/src/modulos/acelerato/config.ts` aparece no `.env.example` da raiz e que nenhuma linha não comentada do `.example` tem valor fora da lista de senhas de desenvolvimento; (3) que nenhum nome de `VARIAVEIS_REMOVIDAS_API` aparece descomentado em `.example`; (4) a suíte inteira e o `docs:check`. Medida usada no lugar do CI: `/home/rodrigoisensee/pedidos-assistente/fila360-ASSISTENTE-lotes-110.txt` (lote 1 aplicado, `docs:check` ok, commit `e31d2081`) e `fila363-ASSISTENTE-l2-enviado.txt` (lote 2, `49967f0a`).

## Riscos aceitos e ferramentas
Nenhum risco aceito. Varredor de segredos, auditor de dependências e SAST não estão no PATH desta estação: lacuna registrada; a varredura de segredos foi manual sobre o diff. Sem CI no GitDev: a aprovação vale para este head e a suíte fica para o CI do PR quando houver.
