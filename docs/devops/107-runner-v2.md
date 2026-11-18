# Runner próprio v2 (sem privilégio, efêmero, sem Docker em TCP)

Pedido: 107-ci-sem-gasto (E7.613 do 105). Autor: devops-engineer. Data: 2026-11-17. Rascunho sem commit; não é parecer de revisão. Responde a `docs/security/107-runner-proprio.md` (reprovado: A1 a A3 bloqueantes, A4 a A9 recomendados). Leitor: assistente do app (aplica), security-engineer (revalida), dono (executa no terminal dele), tech-lead (workflows).

Nada foi executado: só leitura de arquivos. Nenhum `docker`, runner, token ou `.env` tocado. Os scripts abaixo passaram por `bash -n`/`shellcheck` quando disponíveis (ver relatório); **não foram rodados**. O que depende de rodar está marcado "validar".

## 1. Decisão: A1 (nada de `--privileged`)

Hoje o Docker é usado em poucos pontos (levantamento na worktree 091, que tem os 20 `runs-on` trocados):

| Uso de Docker | Onde | Jobs |
|---|---|---|
| `services: postgres:17` | `ci.yml` (job do banco), `homolog.yml` (2 jobs) | 3 |
| `container:` Playwright (digest já fixado) com `--ipc=host` | `ci.yml` (2 jobs), `homolog.yml` (2 jobs) | 4 |
| `docker build -f server/Dockerfile` | `ci.yml` (job da imagem) | 1 |
| `docker run zricethezav/gitleaks:latest` | `ci.yml` (job de segurança) | 1 |
| `docker run pgci` + `docker exec` via `DSPD_PG_CONTAINER` | `restauracao.yml` | 1 |

Caminhos, na ordem pedida:

| Caminho | O que exige | Veredito |
|---|---|---|
| (a) Docker rootless dentro do contêiner do runner | `docker:dind-rootless` ainda pede `--privileged` na documentação. Sem ele, só com `seccomp=unconfined`, `apparmor=unconfined`, `systempaths=unconfined`, `/dev/fuse` e userns no kernel do WSL. Troca "root na VM" por "kernel sem filtro de syscall"; não testável sem rodar. | Não recomendo agora. Plano B se Docker for indispensável. |
| (b) Sysbox | Instalar pacote no host e registrar runtime no `daemon.json` do Docker da máquina (reinicia o dockerd do dono). Suporte a WSL2 não é oficial. Gratuito, mas muda o Docker da estação. | Não recomendo: arrisca o ambiente do dono e não dá para provar daqui. |
| (c) Jobs sem Docker | Imagem do runner com Postgres 17, Chromium do Playwright e gitleaks dentro; remover `services:` e `container:` dos 8 jobs. Nenhum socket, nenhum dind, nenhum privilégio. | **Recomendado.** Menor superfície, gratuito, funciona igual na WSL. |
| (d) VM Hyper-V própria (parecer de segurança, 1a) | Montar e manter uma VM no Windows. Isolamento mais forte. | Fica como evolução se a segurança não aceitar o risco residual do kernel compartilhado. |

**Recomendação: (c).** O contêiner do runner roda sem `--privileged`, sem `docker.sock` e sem CLI do Docker (qualquer `docker ...` num job falha na hora, o que serve de trava). Os 2 jobs que realmente constroem imagem (`docker build`) ficam em `ubuntu-latest` (custo na seção 5). Risco residual: kernel compartilhado com a VM do WSL (escape por falha de kernel). Mitigado por usuário sem root, `--cap-drop ALL`, `no-new-privileges`, seccomp padrão do Docker, limites e rede fechada. A segurança decide se aceita.

### Desenho

```
WSL (dono)                      rede docker "metricas-ci" 172.30.77.0/24 (só saída p/ internet)
 runner-subir.sh (supervisor, gh do dono, 1 laço por vaga)
   laço: gh api generate-jitconfig  --stdin-->  docker run --rm  metricas-runner:v2   (1 job, depois morre)
                                                 |- usuário runner (uid 10001), sem sudo, sem docker, cap-drop ALL
                                                 |- Postgres 17 como processo (127.0.0.1:5432, dados descartáveis)
                                                 |- Chromium do Playwright (imagem base já com o digest do projeto)
                                                 |- gitleaks fixado por sha256
```

- Sem montagem do host (nem `/tmp/...-work`): o `_work` fica na camada gravável do contêiner e some com `--rm`. Isso resolve A5 (nada de 777) e A2 (nada sobra entre jobs).
- Postgres por job, em contêiner próprio: não há conflito de porta 5432 entre as 3 vagas.

## 2. A2 (efêmero, token de uso único fora de `-e` e de arquivo)

- Registro por **configuração JIT** (`generate-jitconfig`): vale para um runner e um job; o runner some do GitHub ao terminar. O `gh` do dono, que só existe no host, gera o JIT; o valor vai ao contêiner por **stdin** (`printf ... | docker run -i`), lido pelo entrypoint e passado ao runner por variável de ambiente do processo (`ACTIONS_RUNNER_INPUT_JITCONFIG`), nunca em `-e`, em argumento, em arquivo, nem em `docker inspect`. O token de registro de 1 hora deixa de existir (A9).
- Não há `.credentials` persistente; a credencial vive na memória do runner e morre com o contêiner. O contêiner é recriado a cada job (`docker run --rm`).
- Validar (condição para a segurança aprovar): no primeiro job real, um passo `tr '\0' '\n' </proc/*/environ 2>/dev/null | grep -c JITCONFIG` deve dar 0 nos processos do job. Se der mais que 0, o runner não limpa a variável: trocar para `--jitconfig` por argumento não resolve (aparece em `/proc/*/cmdline`); a saída é o JIT por arquivo em `tmpfs` apagado antes do `exec` (ajuste de 3 linhas no entrypoint). Mesmo no pior caso, o valor só serve para o runner daquele job.

## 3. A3 (sem API do Docker em TCP)

Não há dockerd no desenho: nada de `2375`, nem socket compartilhado. Se um dia houver Docker (caminho a), só socket unix do próprio contêiner, um por runner, nunca compartilhado.

## 4. Recomendados

| Item | Como |
|---|---|
| A4 limites | `--memory 4g --memory-swap 4g --cpus 3 --pids-limit 2048 --shm-size 1g` por vaga (3 vagas = 12 GB no teto, dentro dos 18 GB do WSL; ajustar por `MEM`/`CPUS`/`PIDS`). `--shm-size` substitui o `--ipc=host` do Chromium. |
| A5 diretório de trabalho | Sem diretório no host. |
| A6 rede | Rede própria `metricas-ci` + cadeia `METRICAS-CI` no `DOCKER-USER` e `INPUT`: derruba `10/8`, `172.16/12`, `192.168/16`, `169.254/16`, `100.64/10`, `224/4` e o gateway do host; só libera DNS (porta 53) aos resolvers do `/etc/resolv.conf` do host. Roda com `sudo` pelo dono (`runner-rede.sh`); o `runner-subir.sh` **recusa subir** se a marca `/run/metricas-ci.ok` não existir (após reiniciar o WSL as regras somem e a marca também). |
| A7 digests | Base `mcr.microsoft.com/playwright:v1.64.0-noble@sha256:06a9939e57531807f8d5fd76ce44b53165ffb7d7501d87ab10e285c20b1e971f` (o digest já está nos workflows). `ghcr.io/actions/actions-runner:2.338.2` por digest e gitleaks por versão + sha256 vão em `versoes.env`: **o assistente resolve os valores** (não pude consultar registro nem rodar docker) e o script aborta se ficarem `RESOLVER`. `docker:dind` sai de cena. `zricethezav/gitleaks:latest` (`ci.yml:297`) deixa de existir: vira binário fixado na imagem. `postgres:17` sai dos workflows: Postgres 17 vem do repositório PGDG na imagem, versão `17.*`. |
| A8 `pgci` | O `restauracao.yml` deixa de usar `docker run pgci`: roda no runner com o Postgres local (ver seção 6). |
| `--user`, sudo | Usuário `runner` uid 10001; `sudo` removido da imagem; `no-new-privileges` e `--cap-drop ALL`. |

Não feito, de propósito: `--read-only` (o runner grava `_work`, `_diag`, cache de ferramentas e o `pgdata`; ficaria um mar de `tmpfs`), e IPv6 (a rede é só IPv4; o Docker não habilita IPv6 por padrão: conferir que o `daemon.json` do dono não o liga).

## 5. O que muda nos workflows e o custo

**O `runs-on` editado na 091 (20 linhas) não basta.** Ajustes, nesta ordem:

1. **Reverter para `ubuntu-latest`** (ficam hospedados): o job `docker build` do `ci.yml` (único que precisa de dockerd) e o `homolog-aprovada` (e, pela mesma razão, o `homolog-reavalia`, que reavalia a mesma regra).
2. **Remover `services: postgres`** dos 3 jobs com banco (`ci.yml` do `test:pg`, `homolog.yml` dos 2 jobs). As variáveis `PGHOST`, `PGPASSWORD`, `PG_TESTE_URL` e `PG_MIGRADOR_URL` já apontam para `127.0.0.1:5432` com `postgres/postgres_ci`: **ficam iguais**, porque o Postgres do contêiner usa o mesmo endereço, usuário e senha (constante pública de CI, já nos workflows).
3. **Remover `container:` do Playwright** dos 4 jobs (`ci.yml` 2, `homolog.yml` 2). O navegador e as bibliotecas já estão na imagem do runner (mesma versão `v1.64.0` e digest; "ao subir o Playwright, trocar a tag e o digest" passa a valer também para o `Dockerfile` do runner). Sem `container:`, o `--ipc=host` some (vira `--shm-size`). Os comentários "ubuntu-24.04 / K-269" saem: o apt do ubuntu 26 não é mais usado.
4. **`ci.yml:297` (gitleaks):** trocar `docker run ... zricethezav/gitleaks:latest detect --source /repo ...` por `gitleaks detect --source "$PWD" --redact --no-banner --exit-code 1 || echo '::warning::...'` (resto igual, continua informativo como já é). Este job roda no runner.
5. **`restauracao.yml`:** trocar o passo "PostgreSQL 17 com os papéis" (`docker run pgci`) por `bash docker/postgres/init/01-databases-papeis.sh` (o mesmo passo do `ci.yml`), e **remover `DSPD_PG_CONTAINER`** do `env`: sem ele, `scripts/lib-pg.sh` usa `pg_dump`/`pg_restore`/`psql` do host, que são os 17 da imagem (`PATH` com `/usr/lib/postgresql/17/bin`). Conferir que `PGHOST=127.0.0.1` e a senha `postgres_ci` bastam (já estão no `env` do job) e que o script de papéis cria o banco `metricas` além do `metricas_test`; se não criar, adicionar `createdb` ao passo.
6. **Fila:** 3 vagas efêmeras para ~11 jobs do `ci.yml` em paralelo: os excedentes esperam vaga (mais lento que o hospedado, mas sem custo). A matriz de 2 partes do E2E ocupa 2 vagas de cada vez.
7. **Sem cache de pnpm entre jobs** (contêiner novo): o `actions/cache` e o `setup-node cache: pnpm` já usam a franquia de cache do GitHub; cada job baixa o que o cache não tem. Não montar store compartilhado entre jobs (envenenamento).
8. **Fallback:** sem `services:`, o workflow deixa de funcionar em `ubuntu-latest`. A volta é reverter o commit do workflow.

Mudança em `.github/` só em branch `melhoria/*`, preparada pelo devops e enviada pelo dono (sem o escopo `workflow` no token do bot). Pode pedir o rótulo `afrouxa-regra` se mexer em arquivo protegido (aviso ao tech-lead). A troca de `runs-on` só entra depois da revalidação da segurança (A1 a A3 conferidos).

### Custo do `homolog-aprovada` (e do job de imagem) em `ubuntu-latest`

Não medi (`gh run list` usa o token do `gh`, fora do que o brief permite). Estimativa por leitura dos workflows, a confirmar com `gh run list --workflow homolog-aprovada.yml --json createdAt,updatedAt` pelo assistente:
- `homolog-aprovada`: um job de `timeout-minutes: 5` (checkout + setup-node + um script de leitura da API); na prática 1 a 2 minutos faturados (arredonda por job) por execução, em PR para a `main` (`opened`, `synchronize`, `reopened`, `ready_for_review`) e na reavaliação. Release é sob demanda: poucas execuções por mês, ordem de **5 a 20 minutos/mês**, contra 2.000 min/mês da franquia gratuita de repositório privado (Linux, fator 1x). Se a franquia estiver **esgotada**, o job não inicia e o PR para a `main` fica sem o check; aí o custo real é bloqueio, não dinheiro, e a saída é a seguinte.
- Alternativa que economiza tudo: depois que A1 a A3 estiverem provados, mover `homolog-aprovada` ao runner. Ele faz checkout do `base.sha` (código da `main`, não da branch candidata) e só lê a API com `contents/actions: read`; o runner efêmero e sem privilégio não deixa um job de branch tocar o contêiner dele. Peço à segurança que reavalie essa troca depois; até lá, hospedado, como ela recomendou.
- Job de imagem (`docker build`): 2 a 4 minutos por execução do CI (estimativa), o item que mais custa. Proposta (não aplicada, é do tech-lead decidir): rodá-lo só quando `server/Dockerfile`, `docker/**` ou dependências do servidor mudarem (o job `filtro` já detecta `docker/**`) ou em PR para `homolog`/`main`.

## 6. Scripts (texto completo)

Fonte em `~/runner-metricas/` (o assistente substitui os antigos). Nenhum script lê ou imprime token; o `gh` autenticado do dono gera o JIT.

### 6.1 `runner-imagem/versoes.env` (o assistente preenche; não é segredo)

```bash
# Resolver antes do primeiro build; o runner-subir.sh aborta enquanto houver RESOLVER.
# docker buildx imagetools inspect ghcr.io/actions/actions-runner:2.338.2 | head   -> Digest:
RUNNER_BASE=ghcr.io/actions/actions-runner:2.338.2@sha256:RESOLVER
# https://github.com/gitleaks/gitleaks/releases : versão sem o "v" e o sha256 de gitleaks_<versão>_linux_x64.tar.gz (arquivo checksums.txt da release)
GITLEAKS_VERSION=RESOLVER
GITLEAKS_SHA256=RESOLVER
```

### 6.2 `runner-imagem/Dockerfile`

```dockerfile
ARG RUNNER_BASE
FROM ${RUNNER_BASE} AS runner

FROM mcr.microsoft.com/playwright:v1.64.0-noble@sha256:06a9939e57531807f8d5fd76ce44b53165ffb7d7501d87ab10e285c20b1e971f
ARG GITLEAKS_VERSION
ARG GITLEAKS_SHA256
USER root
ENV DEBIAN_FRONTEND=noninteractive
# Postgres 17 (PGDG) como processo; sem cluster padrão do pacote
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl gnupg postgresql-common \
 && echo 'create_main_cluster = false' >> /etc/postgresql-common/createcluster.conf \
 && install -d /usr/share/postgresql-common/pgdg \
 && curl -fsSL -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc https://www.postgresql.org/media/keys/ACCC4CF8.asc \
 && echo 'deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.asc] https://apt.postgresql.org/pub/repos/apt noble-pgdg main' > /etc/apt/sources.list.d/pgdg.list \
 && apt-get update \
 && apt-get install -y --no-install-recommends postgresql-17 postgresql-client-17 \
      libatomic1 jq unzip zip xz-utils git build-essential python3 iproute2 \
 && (apt-get purge -y sudo || true) && rm -rf /etc/sudoers.d /var/lib/apt/lists/*
# gitleaks fixado por sha256 (no lugar de zricethezav/gitleaks:latest)
RUN test "${GITLEAKS_SHA256}" != RESOLVER \
 && curl -fsSL -o /tmp/g.tgz "https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz" \
 && echo "${GITLEAKS_SHA256}  /tmp/g.tgz" | sha256sum -c - \
 && tar -xzf /tmp/g.tgz -C /usr/local/bin gitleaks && rm /tmp/g.tgz
# usuário sem privilégio e o runner oficial (binários copiados da imagem fixada por digest)
RUN useradd -m -u 10001 -s /bin/bash runner
COPY --from=runner --chown=runner:runner /home/runner /home/runner
RUN /home/runner/bin/installdependencies.sh && rm -rf /var/lib/apt/lists/*
COPY --chmod=0755 pg-start.sh entrypoint.sh sonda.sh /opt/
ENV PATH=/usr/lib/postgresql/17/bin:$PATH \
    RUNNER_ALLOW_RUNASROOT=0 \
    ACTIONS_RUNNER_PRINT_LOG_TO_STDOUT=1
USER runner
WORKDIR /home/runner
ENTRYPOINT ["/opt/entrypoint.sh"]
```

### 6.3 `runner-imagem/pg-start.sh`

```bash
#!/usr/bin/env bash
# Sobe o Postgres 17 do job: 127.0.0.1:5432, usuário postgres / senha postgres_ci (constante pública de CI), dados descartáveis.
set -euo pipefail
export PGDATA="$HOME/pgdata"
initdb -D "$PGDATA" -U postgres --auth-local=trust --auth-host=scram-sha-256 --pwfile=<(printf 'postgres_ci\n') >/dev/null
pg_ctl -D "$PGDATA" -w -t 60 -l "$HOME/pg.log" \
  -o "-c listen_addresses=127.0.0.1 -c unix_socket_directories=/tmp -c fsync=off -c synchronous_commit=off -c full_page_writes=off -c max_connections=200" start >/dev/null
pg_isready -h 127.0.0.1 -p 5432 -U postgres
```

### 6.4 `runner-imagem/entrypoint.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail
if [ "${1:-}" = sonda ]; then exec /opt/sonda.sh; fi
IFS= read -r jit || true            # JIT por stdin: nunca por -e, argumento ou arquivo
[ -n "${jit:-}" ] || { echo 'sem configuracao JIT no stdin' >&2; exit 1; }
/opt/pg-start.sh
export ACTIONS_RUNNER_INPUT_JITCONFIG="$jit"
unset jit
exec /home/runner/run.sh
```

### 6.5 `runner-imagem/sonda.sh` (prova da configuração, sem GitHub)

```bash
#!/usr/bin/env bash
# Roda dentro do contêiner com as mesmas flags do runner: runner-subir.sh --sonda
ok=0; falha() { echo "FALHA: $*"; ok=1; }
passa() { echo "ok: $*"; }
[ "$(id -u)" != 0 ] && passa "usuario nao root ($(id -u))" || falha 'roda como root'
if sudo -n true 2>/dev/null; then falha 'sudo funciona'; else passa 'sem sudo'; fi
if command -v docker >/dev/null || [ -S /var/run/docker.sock ]; then falha 'docker ou docker.sock presente'; else passa 'sem docker'; fi
if ls /home/runner/.credentials* /home/runner/.runner >/dev/null 2>&1; then falha 'credencial do runner em disco'; else passa 'sem credencial em disco'; fi
if env | grep -Eiq 'JITCONFIG|RUNNER_TOKEN|GH_TOKEN|GITHUB_TOKEN'; then falha 'token no ambiente'; else passa 'sem token no ambiente'; fi
/opt/pg-start.sh >/dev/null && passa 'postgres 17 no ar' || falha 'postgres'
[ "$(cat /sys/fs/cgroup/memory.max)" != max ] && passa "memoria limitada ($(cat /sys/fs/cgroup/memory.max))" || falha 'sem limite de memoria'
[ "$(cat /sys/fs/cgroup/pids.max)" != max ] && passa "pids limitado ($(cat /sys/fs/cgroup/pids.max))" || falha 'sem limite de pids'
gw="$(ip route | awk '/^default/{print $3; exit}')"
for alvo in "$gw:22" 10.0.0.1:80 172.16.0.1:80 192.168.0.1:80 169.254.169.254:80 100.64.0.1:80; do
  curl -s -m 4 -o /dev/null "http://$alvo" ; rc=$?
  [ "$rc" = 28 ] && passa "bloqueado (timeout): $alvo" || falha "alcancavel ou rejeitado (rc=$rc): $alvo"
done
curl -sf -m 15 -o /dev/null -I https://github.com && passa 'internet (github.com) ok' || falha 'sem internet'
[ -x "$(command -v gitleaks)" ] && passa "gitleaks $(gitleaks version)" || falha 'gitleaks ausente'
[ -d "${PLAYWRIGHT_BROWSERS_PATH:-/ms-playwright}" ] && passa 'navegadores do Playwright presentes' || falha 'sem navegadores'
exit "$ok"
```

### 6.6 `runner-rede.sh` (o dono roda com sudo; recria a cada boot do WSL)

```bash
#!/usr/bin/env bash
# Rede "metricas-ci" so com saida para a internet. Uso: sudo ./runner-rede.sh
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo 'rode com sudo' >&2; exit 1; }
NET=metricas-ci
SUB=172.30.77.0/24
docker network inspect "$NET" >/dev/null 2>&1 \
  || docker network create --driver bridge --subnet "$SUB" -o com.docker.network.bridge.enable_icc=false "$NET" >/dev/null
BLOQ='10.0.0.0/8 172.16.0.0/12 192.168.0.0/16 169.254.0.0/16 100.64.0.0/10 224.0.0.0/4'
for CH in METRICAS-CI METRICAS-CI-IN; do iptables -N "$CH" 2>/dev/null || iptables -F "$CH"; done
# DNS dos resolvers do host (podem estar em faixa privada)
for ns in $(awk '/^nameserver/{print $2}' /etc/resolv.conf); do
  for p in udp tcp; do
    iptables -A METRICAS-CI -d "$ns" -p "$p" --dport 53 -j RETURN
    iptables -A METRICAS-CI-IN -d "$ns" -p "$p" --dport 53 -j ACCEPT
  done
done
for r in $BLOQ; do iptables -A METRICAS-CI -d "$r" -j DROP; done      # saida para outras redes
iptables -A METRICAS-CI-IN -j DROP                                    # servicos do proprio host (gateway)
iptables -C DOCKER-USER -s "$SUB" -j METRICAS-CI 2>/dev/null || iptables -I DOCKER-USER 1 -s "$SUB" -j METRICAS-CI
iptables -C INPUT -s "$SUB" -j METRICAS-CI-IN 2>/dev/null || iptables -I INPUT 1 -s "$SUB" -j METRICAS-CI-IN
touch /run/metricas-ci.ok
echo 'rede metricas-ci pronta'
```

### 6.7 `runner-subir.sh`

```bash
#!/usr/bin/env bash
# Runners efemeros do MetricasDSPD (1 job por contêiner, JIT, sem privilegio, sem Docker).
# Uso: runner-subir.sh [vagas=3]   |   runner-subir.sh --sonda   |   runner-parar.sh
set -euo pipefail
R=rodrigo-isensee/MetricasDSPD
DIR="$(cd "$(dirname "$0")" && pwd)"
IMG=metricas-runner:v2
NET=metricas-ci
MEM=${MEM:-4g}; CPUS=${CPUS:-3}; PIDS=${PIDS:-2048}
RUN="$HOME/.metricas-runner"; mkdir -p "$RUN/log"; chmod 700 "$RUN" "$RUN/log"

flags=(--rm --init -i --network "$NET" --label metricas-runner=1
  --cap-drop ALL --security-opt no-new-privileges
  --memory "$MEM" --memory-swap "$MEM" --cpus "$CPUS" --pids-limit "$PIDS" --shm-size 1g)

[ -e /run/metricas-ci.ok ] || { echo 'rede nao preparada: rode "sudo ./runner-rede.sh" (some a cada boot do WSL)' >&2; exit 1; }

construir() {
  # shellcheck disable=SC1091
  . "$DIR/runner-imagem/versoes.env"
  case "$RUNNER_BASE$GITLEAKS_VERSION$GITLEAKS_SHA256" in *RESOLVER*) echo 'versoes.env com RESOLVER: preencha antes' >&2; exit 1;; esac
  docker image inspect "$IMG" >/dev/null 2>&1 \
    || docker build -t "$IMG" --build-arg RUNNER_BASE="$RUNNER_BASE" --build-arg GITLEAKS_VERSION="$GITLEAKS_VERSION" \
         --build-arg GITLEAKS_SHA256="$GITLEAKS_SHA256" "$DIR/runner-imagem"
}

jit() {  # imprime so o valor codificado; nunca o grava nem o loga
  gh api -X POST "repos/$R/actions/runners/generate-jitconfig" \
    -f "name=$1" -F runner_group_id=1 \
    -f 'labels[]=self-hosted' -f 'labels[]=Linux' -f 'labels[]=X64' -f 'labels[]=metricas' \
    --jq .encoded_jit_config
}

vaga() {  # laco de uma vaga: JIT novo -> contêiner novo -> 1 job -> contêiner some
  local i=$1 enc
  while [ ! -e "$RUN/parar" ]; do
    if enc="$(jit "wsl-metricas-$i-$(date +%s)")"; then
      printf '%s\n' "$enc" | docker run "${flags[@]}" --name "metricas-runner-$i" "$IMG" || sleep 5
    else
      sleep 30
    fi
    enc=
  done
}

case "${1:-}" in
  --vaga) vaga "$2" ;;
  --sonda) construir; docker run "${flags[@]}" --name metricas-sonda "$IMG" sonda </dev/null ;;
  *)
    construir
    rm -f "$RUN/parar"
    for i in $(seq 1 "${1:-3}"); do
      nohup "$DIR/runner-subir.sh" --vaga "$i" >"$RUN/log/vaga-$i.log" 2>&1 &
      echo $! >"$RUN/vaga-$i.pid"
    done
    echo "vagas no ar; logs em $RUN/log. Parar: $DIR/runner-parar.sh"
    ;;
esac
```

### 6.8 `runner-parar.sh`

```bash
#!/usr/bin/env bash
# Para os laços e os contêineres dos runners (um job em andamento é cancelado).
RUN="$HOME/.metricas-runner"
touch "$RUN/parar"
for f in "$RUN"/vaga-*.pid; do [ -e "$f" ] && kill "$(cat "$f")" 2>/dev/null; rm -f "$f"; done
docker ps -q --filter label=metricas-runner=1 | xargs -r docker stop
```

## 7. Como aplicar e provar (ordem)

1. Preencher `versoes.env` (digest do runner, versão e sha256 do gitleaks).
2. `sudo ./runner-rede.sh` (dono), depois `./runner-subir.sh --sonda`: a saída deve ter só linhas `ok:` e código de saída 0. Esta é a prova de A1 (sem root, sem docker, sem caps), A3 (sem dockerd), A4 e A6, antes de ligar qualquer vaga.
3. `./runner-subir.sh 3`; no `gh api repos/<repo>/actions/runners` aparecem runners `wsl-metricas-N-<ts>` só enquanto esperam ou rodam (somem sozinhos).
4. Enviar `docs/devops/107-runner-v2.md` e os scripts à segurança para revalidar (A1 a A3 e A9; incluindo a verificação do `JITCONFIG` na seção 2).
5. Só depois: branch `melhoria/*` com os ajustes da seção 5 (devops prepara, tech-lead revisa, dono envia o workflow).

Pendências honestas: não rodei nada; `generate-jitconfig` (rótulos, `runner_group_id=1`, leitura de `ACTIONS_RUNNER_INPUT_JITCONFIG`), a resolução de DNS pela rede fechada, o `installdependencies.sh` sobre a base do Playwright e o `postgresql-17` do PGDG precisam ser validados na primeira execução. Os scripts moram fora do repositório; sugiro um cartão para versioná-los (ex.: `ops/runner/`).
