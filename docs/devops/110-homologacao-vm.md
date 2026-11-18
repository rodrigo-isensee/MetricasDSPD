# Homologação na VM provisória (pedido 110, E2.39)

Decisão do dono (P-110-13 = A, 2026-11-18): a homologação roda na VM provisória, como segundo ambiente ao lado da produção (outro projeto do Compose, outra porta, outro banco), alimentada pela branch `homolog` do GitDev (`ssh://git@gitdev02.redeunifique.com.br:2244/protheus/metricas-dspd.git`). A VM é provisória (P-110-11 = A): o Kubernetes do DevOps vem depois e este ambiente se encerra com a VM.

Base lida: `origin/develop` (git show, só leitura): `docker-compose.homolog.yml`, `docker-compose.prod.yml`, `.env.homolog.example`, `tools/homolog/src/{ambiente,comandos}.ts`, `deploy/systemd/*`, `deploy/sql/00_papeis_e_banco.sql`, `docs/devops/105-implantacao-vm.md`, `105-roteiro-dono.md`, `docs/engineering/fluxo-homologacao.md`. Nada foi executado na VM, nada foi construído (sem docker nem pnpm nesta passada). Onde o código não prova, está marcado **a confirmar**.

## 1. Recomendação em uma linha

Subir **agora** o `docker-compose.homolog.yml` como ele é, na VM, com o próprio PostgreSQL em contêiner e **dados fictícios (mock)**: sem DBA, sem tocar o banco da empresa, sem colidir com a produção. Coleta real na homologação fica para uma segunda fase, só se o dono quiser (seção 5).

## 2. O que já existe e serve

| Peça | O que cobre | Limite |
|---|---|---|
| `docker-compose.homolog.yml` | Projeto `metricasdspd-homolog`; volume próprio `dspd-homolog-pg-data`; PostgreSQL 17 em contêiner; portas só em `127.0.0.1` (PG 15432, API 13000, web 18080); webhook desligado; API com `DSPD_MODO_MOCK=homologacao`; web com `VITE_FONTE=mock` (selo "Dados fictícios") | `restart: "no"` (não volta após reinício da VM); imagem `postgres:17` sem digest |
| `.env.homolog.example` e `tools/homolog/src/ambiente.ts` | 9 segredos obrigatórios; recusa senha `_dev`, curta ou com caractere fora de `[A-Za-z0-9_-]`; `WEBHOOK_BM_SEGREDO` tem de ficar vazio | `.env.homolog` na raiz do clone, permissão 600 |
| `pnpm run homolog:subir` / `homolog:smoke` / `homolog:derrubar [--volume]` | `compose up -d --build --wait`, depois `seed` do mock e smoke (API `/health/ready`, web `/`, web `/health/ready`) | exige Node 24 e pnpm no host da VM (o `seed` roda no host, em `127.0.0.1:15432`) |
| `docker-compose.prod.yml` (já parametrizado) | `name: ${COMPOSE_PROJECT_NAME}`, `API_PORT`, `WEB_PORT`, `DB_NOME`, `COLETA_ENV_FILE`, `COLETA_SEGREDOS_DIR`, `DB_CA_ARQUIVO` | base do caminho de dados reais (seção 5); hoje não tem modo mock |
| `deploy/systemd/*` | timers de coleta e referências da produção | unidades fixas em `/opt/metricas-dspd` e `docker-compose.prod.yml`: **não** servem para homologação sem cópia renomeada |
| `docs/devops/105-implantacao-vm.md` (seções 5 e 6) | chamado à infraestrutura e roteiro do DBA | descrevem a produção |

## 3. Como não colidir com a produção

| Eixo | Produção (105) | Homologação (este plano) | Colide? |
|---|---|---|---|
| Projeto Compose | `metricasdspd` | `metricasdspd-homolog` (fixo no `ambiente.ts`) | não |
| Portas (127.0.0.1) | API 3000, web 8080 | API 13000, web 18080, PG 15432 | não; conferir `ss -ltn` antes |
| Banco | PostgreSQL da empresa, banco `metricas` | contêiner `postgres` do próprio projeto, volume `dspd-homolog-pg-data` | não |
| Rede | rede do projeto `metricasdspd_default` | rede do projeto `metricasdspd-homolog_default` | não |
| Pasta | `/opt/metricas-dspd` | `/opt/metricas-dspd-hml` (clone separado) | não |
| Arquivos de variáveis | `/etc/metricas-dspd/` | `.env.homolog` (600) na pasta do clone; se o dono preferir o padrão de produção, `/etc/metricas-dspd-hml/` (ver nota) | não |
| Timers systemd | `metricas-*` (4 + backup) | nenhum na fase 1 | não |
| Usuário no host | dono/administrador (grupo `docker` = root) | o mesmo | n/a |

Nota sobre `/etc/metricas-dspd-hml/`: a ferramenta `homolog:subir` lê `.env.homolog` na raiz do clone (`ARQUIVO_ENV`). Para usar `/etc/metricas-dspd-hml/homolog.env` (fora da árvore de trabalho, dono root, 600), o repositório precisa de uma mudança pequena (lote C, seção 8) ou de um link simbólico feito pelo dono (`ln -s /etc/metricas-dspd-hml/homolog.env /opt/metricas-dspd-hml/.env.homolog`). Na fase 1, o link simbólico resolve sem mudar código. O arquivo é só de variáveis de homologação: **nunca** com senha, CA ou chave da produção.

Armadilha a evitar: PostgreSQL guarda papéis no nível do servidor (cluster). Se um dia a homologação usar o **mesmo servidor** da empresa com outro banco, os papéis `dspd_*` seriam os mesmos da produção, com as mesmas senhas, e o `00_papeis_e_banco.sql` falha ("role already exists") porque cria papéis e o banco `metricas` com nome fixo. Por isso a fase 1 usa o PostgreSQL em contêiner próprio; a fase 2 exige instância separada ou decisão do DBA (seção 6).

## 4. Dados: fictícios ou cópia da produção

| Opção | Prós | Contras | Veredito |
|---|---|---|---|
| Fictícios (mock + `seed`) | já implementado e selado ("Dados fictícios"); sem LGPD; sem credencial; descartável | não exercita a coleta nem volume real | **recomendado** |
| Cópia da base de produção "sem pessoa" | volume real | backup da produção tem pessoa (nome em `dim_responsavel`, `pessoa_ref`); mascarar exige script novo, revisado pela segurança, com a regra "pessoa eliminada" reaplicada; risco de vazar dado pessoal para ambiente com controle menor; o dado de produção sai do banco da empresa | **não recomendado** |
| Coleta real na homologação, a partir do BusinessMap | exercita o coletor; nenhum dado de pessoa sai da empresa além do que a coleta já grava | usa a apikey (cota e conta de serviço); BusinessMap e Acelerato continuam separados; precisa de banco com papéis reais (seção 5) | fase 2, só com decisão do dono |

Recomendação: fictícios na fase 1. Cópia da produção só se o dono pedir e o `security-engineer` desenhar o mascaramento.

## 5. Coletas na homologação

- Fase 1: **não**. O `worker` do Compose tem lista de tarefas agendadas vazia; sem timers, sem `coleta.env`, sem apikey do BusinessMap nem credencial do Acelerato no ambiente de homologação. Isso também evita duas coletas (produção e homologação) disputando a mesma conta de serviço.
- Fase 2 (opcional, decisão do dono): coleta **manual, sem timer**, só do BusinessMap, rodando `docker-compose.prod.yml` com `COMPOSE_PROJECT_NAME=metricasdspd-hml`, `API_PORT=13000`, `WEB_PORT=18080`, `DB_NOME=metricas_hml`, banco e papéis separados (seção 6) e um `coleta.env` próprio com a apikey de **leitura**. Para aparecer como real, a imagem sobe sem mock (`VITE_FONTE=api`, que é o padrão do compose de produção). O Acelerato fica de fora (certificado e usuário MySQL são da empresa). Timers `metricas-hml-*` só depois, com horários deslocados da produção. Precisa dos lotes A e B (seção 8).

## 6. O que é do DBA

- Fase 1: **nada**. O banco é um contêiner dentro da VM.
- Fase 2 (só se o dono aprovar): (a) instância PostgreSQL 17 **separada** da produção, ou, na falta dela, o banco `metricas_hml` no mesmo servidor com ciência de que os papéis `dspd_*` são compartilhados (pior isolamento, não recomendado); (b) papéis e banco criados por `00_papeis_e_banco.sql` com `CREATE DATABASE metricas_hml` (hoje a linha é fixa em `metricas`; o DBA edita a linha ou o time parametriza, lote B); (c) `hostssl` e a CA para a VM, e `DB_HOST` com o nome do certificado; (d) senhas **diferentes** das da produção, entregues ao dono por canal próprio; (e) backup: dispensável enquanto o dado for fictício ou recoletável; com coleta real, backup diário por `scripts/db-backup.sh`.

## 7. Passo a passo do dono (fase 1)

Tudo na VM, como o administrador responsável. Um comando por vez; deu erro, pare e mande a mensagem (sem senhas) ao Jarvis. Nenhum passo mexe na produção.

1. Pré-condições: `docker --version` (Compose 2.24+), `node --version` (24+), `corepack enable && pnpm --version` (10.34.6); a VM alcança `gitdev02.redeunifique.com.br:2244` e o registry npm (ou espelho interno).
2. Chave só de leitura para a VM: `ssh-keygen -t ed25519 -f ~/.ssh/metricas_hml_deploy -N ''`; cadastre a **chave pública** como *deploy key* (somente leitura) do projeto `protheus/metricas-dspd` no GitDev (acesso e chaves são do dono, `R-CONFORMIDADE`). Em `~/.ssh/config`: `Host gitdev02.redeunifique.com.br`, `Port 2244`, `IdentityFile ~/.ssh/metricas_hml_deploy`, `IdentitiesOnly yes`.
3. Clone da branch homolog, em pasta separada da produção: `git clone --branch homolog --single-branch ssh://git@gitdev02.redeunifique.com.br:2244/protheus/metricas-dspd.git /opt/metricas-dspd-hml`, depois `cd /opt/metricas-dspd-hml` e `git rev-parse HEAD` (anote o sha).
4. Segredos: `umask 077`, `cp .env.homolog.example .env.homolog`, e preencha os 9 segredos com `openssl rand -hex 16` (um por variável; nada de `_dev`; **nunca** reaproveite uma senha da produção). Mantenha `HOMOLOG_*_PORT` nos padrões (15432, 13000, 18080). `ls -l .env.homolog` deve mostrar `-rw-------`.
5. Conferir portas livres: `ss -ltn | grep -E ':(15432|13000|18080)\b'` não deve imprimir nada.
6. Instalar dependências do host (só o `seed` usa): `pnpm install --frozen-lockfile`.
7. Subir: `pnpm run homolog:subir`. Esperado: `ok:` nas três URLs do smoke e rc=0. Leva alguns minutos no primeiro build (rede e disco).
8. Conferir que a produção não foi tocada: `docker compose ls` mostra `metricasdspd-homolog` **e** `metricasdspd` (produção), cada um com os seus serviços; `curl -s http://127.0.0.1:8080/health/ready` (produção) segue ok.
9. Acesso: o painel de homologação fica em `http://127.0.0.1:18080`, só na VM. Para abrir do seu computador sem pedir proxy, `ssh -L 18080:127.0.0.1:18080 <usuario>@<vm>` e abra `http://127.0.0.1:18080`. Nome DNS e HTTPS próprios (como `hml.` na empresa) são pedido de infraestrutura (item 7 do chamado 105) e não são necessários para começar. Confira o selo "Dados fictícios".
10. Atualizar para uma nova versão da `homolog` (cada vez que o `tech-lead` promover): `cd /opt/metricas-dspd-hml && git fetch origin homolog && git merge --ff-only origin/homolog && pnpm install --frozen-lockfile && pnpm run homolog:subir`. `--ff-only` recusa se alguém mexeu na pasta; não use `--force` nem `reset`.
11. Desligar: `pnpm run homolog:derrubar` (preserva os dados fictícios) ou `pnpm run homolog:derrubar -- --volume` (apaga). Detalhes na seção 10.

## 8. O que o time precisa mudar no repositório (lotes por arquivo)

Fase 1 não exige mudança para rodar. Os lotes abaixo tornam o ambiente repetível e durável; cada um passa por review e parecer de devops (`R-REVIEW`).

- **Lote A (devops-engineer, `docker-compose.homolog.yml` e `.env.homolog.example`):** `restart: unless-stopped` em `postgres`, `api` e `web` (volta após reinício da VM); `postgres:17` fixado por digest; `x-log` (json-file 10 MB x 5, como na produção); comentário do cabeçalho passa a citar a VM. Não muda nomes de projeto, volume nem portas.
- **Lote B (devops-engineer, fase 2 apenas):** `docker-compose.vm-hml.yml` (ou `docker-compose.homolog-vm.override.yml` sobre o `prod.yml`) com projeto, portas e `DB_NOME` de homologação; `deploy/sql/00_papeis_e_banco.sql` e o gerador `scripts/gerar-sql-migracoes.*` com o nome do banco parametrizado (hoje fixo em `metricas`, o que também é pergunta ao `node-backend`: **a confirmar** se `grants.ts` e `vm-preparar` aceitam `DB_NOME` diferente); unidades `deploy/systemd/metricas-hml-*` com `WorkingDirectory=/opt/metricas-dspd-hml`, `COMPOSE_PROJECT_NAME` e horários deslocados. Só depois da decisão do dono.
- **Lote C (node-backend, `tools/homolog/src/ambiente.ts` e teste):** `ARQUIVO_ENV` aceitando `HOMOLOG_ENV_FILE` (caminho absoluto, padrão `.env.homolog`), para o arquivo ficar em `/etc/metricas-dspd-hml/`. Opcional; o link simbólico do passo 4 cobre.
- **Lote D (devops-engineer, novo `scripts/homolog-vm-atualizar.sh`):** automatiza o passo 10 (fetch, `merge --ff-only`, confere que o HEAD é `origin/homolog`, `compose config -q`, `homolog:subir`, imprime o sha no fim: versão marcada no log). Disparo sempre manual pelo dono; **sem** timer de atualização e sem deploy automático vindo de CI (não há runner com acesso à VM, e o merge em `homolog` não deve mexer no ambiente sem o dono saber).
- **Lote E (devops-engineer, `docs/devops/105-implantacao-vm.md` seção 2.2 e `docs/engineering/fluxo-homologacao.md`):** registrar a homologação na VM e remover o texto que ainda a descreve só como local.
- **Dependência de outros lotes do pedido 110:** a divisão em dois repositórios (E2.2, E2.8) tira `web/` do repositório do back-end; o `docker-compose.homolog.yml` constrói a web a partir da mesma árvore (`docker/web/Dockerfile`, contexto `.`). Quando a divisão entrar, o Compose de homologação passa a consumir a imagem ou o clone do front-end (decisão do `software-architect`, com o pipeline do front-end). Os workflows `.github/workflows/homolog*.yml` (portão e `homolog-aprovada`) são do inventário E2.19 (normalização do GitDev); este plano não os altera.

## 9. Riscos

| Risco | Efeito | Mitigação |
|---|---|---|
| Chave da VM com escrita no GitDev | VM escreve no repositório | deploy key **somente leitura** (passo 2) |
| Grupo `docker` na VM = root | quem o integra lê os `.env` de produção | mesma regra da 105: só o administrador responsável |
| Build e 4 contêineres disputam RAM/CPU com a produção (teto da 105: 4 vCPU e 8 GB) | produção lenta durante o build | `mem_limit` já definido (PG 512 m, API 384 m, worker 256 m, web 64 m, migração 384 m transitória); buildar fora do horário de coleta (06:00 e 06:30) e acompanhar `docker stats` na primeira vez |
| Disco: imagens + volume | enche o disco da produção | `docker system df` antes e depois; `docker image prune` só depois de conferir o que sai |
| Senha da homologação igual à da produção | quebra a separação | passo 4 proíbe; o `ambiente.ts` não consegue comparar |
| `homolog` no GitDev diverge do que o `tech-lead` promoveu | testa-se o que não foi aprovado | `merge --ff-only` e o sha impresso no log; conferir contra o PR de promoção |
| Fase 2 com papéis compartilhados | senha da produção em arquivo de homologação | só com instância separada (seção 6) |
| Mock confundido com dado real | decisão com número fictício | selo global "Dados fictícios" já existe; nunca publicar a URL de homologação como a oficial |
| VM é provisória | ambiente some com a migração | previsto: encerra com a produção provisória (P-110-11) |

## 10. Como desligar

- Parar sem perder: `cd /opt/metricas-dspd-hml && pnpm run homolog:derrubar` (volume preservado; sobe de novo com `homolog:subir`).
- Apagar tudo da homologação: `pnpm run homolog:derrubar -- --volume`, depois, se quiser liberar disco, `rm -rf /opt/metricas-dspd-hml` e `docker image prune` (conferindo antes `docker compose ls`: só o projeto `metricasdspd-homolog` é afetado, nunca `metricasdspd`).
- Revogar acesso: remover a deploy key no GitDev (o dono) e apagar `~/.ssh/metricas_hml_deploy*` e o `.env.homolog`.
- Na fase 2, antes: `systemctl disable --now 'metricas-hml-*.timer'` e o DBA remove banco e papéis de homologação.

## 11. Lacunas (ferramentas e o que não foi provado)

- Não rodei `actionlint`, `shellcheck`, `docker compose config` nem `docker build` (instrução do brief: sem docker, sem pnpm). Os arquivos de Compose lidos não mudaram nesta entrega.
- **A confirmar** (node-backend): se o `DSPD_MODO_MOCK=homologacao` da API sobe sem o banco ter passado pelo `seed`, e se `DB_NOME` diferente de `metricas` é aceito pelos GRANTs e pelo `vm-preparar` (relevante só na fase 2).
- **A confirmar** (dono/infraestrutura): se a VM alcança o GitDev na porta 2244 e o registry npm; se há mais de um usuário no grupo `docker`.
- Nenhuma mudança de `.github/`, `Dockerfile*`, `compose*` ou IaC foi feita aqui: este documento é plano, sem parecer de revisão.
