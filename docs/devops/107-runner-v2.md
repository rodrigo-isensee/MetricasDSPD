# Runner próprio v2 (sem privilégio, efêmero, sem Docker em TCP)

Pedido: 107-ci-sem-gasto (E7.613 do 105). Autor: devops-engineer. Data: 2026-11-17. Rascunho sem commit; não é parecer de revisão. Responde a `docs/security/107-runner-proprio.md` (reprovado: A1 a A3 bloqueantes, A4 a A9 recomendados). Leitor: assistente do app (aplica), security-engineer (revalida), dono (executa no terminal dele), tech-lead (workflows).

Revisão 2 (2026-11-17, E1.11): ajustes A10 a A14 da revalidação em `docs/security/107-runner-proprio.md` (aceita o desenho no papel), remoção do v1 e ordem de aplicação (seção 7). Mudou: seções 2 (A10, A11), 6.2 a 6.7 (A12, A13, A14), 7 e a nova 7.1 (remover o v1).

Nada do runner foi executado: só leitura de arquivos. Nenhum `docker`, runner, token ou `.env` tocado. Só o comando da prova do JIT (A10) foi rodado, com variável fictícia e processos locais (seção 2). Os scripts abaixo passaram por `bash -n`/`shellcheck` quando disponíveis (ver relatório); **não foram rodados**. O que depende de rodar está marcado "validar".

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

- Registro por **configuração JIT** (`generate-jitconfig`): vale para um runner e um job; o runner some do GitHub ao terminar. O `gh` do dono, que só existe no host, gera o JIT; o valor vai ao contêiner por **stdin** (`printf ... | docker run -i`), lido pelo entrypoint e passado ao runner por variável de ambiente do processo (`ACTIONS_RUNNER_INPUT_JITCONFIG`). Nunca vai em `-e`, em argumento, em arquivo nem em `docker inspect`. **Ele fica visível em `/proc/<pid>/environ` dentro do contêiner** (ver A11 abaixo). O token de registro de 1 hora deixa de existir (A9).
- Não há `.credentials` persistente em disco; a credencial vive na memória do runner e morre com o contêiner. O contêiner é recriado a cada job (`docker run --rm`).

### A11: o JIT fica legível pelo job (risco residual registrado)

- O `entrypoint.sh` exporta a variável e faz `exec run.sh`. O `run.sh` e o `run-helper.sh` são bash que chamam o próximo sem `exec` e ficam vivos durante o job, e o `Runner.Listener` nasce com a variável. O bloco `environ` inicial de cada processo fica em `/proc/<pid>/environ` até o processo morrer, e todos eles têm o uid 10001, o mesmo dos passos do job. A afirmação anterior deste texto ("nunca em /proc") estava errada.
- **Dá para limpar? Não, dentro do contêiner.** `unset` no entrypoint não altera o `environ` de um processo já criado por `exec`; um passo do job não consegue apagar o `environ` dos outros processos; trocar para `--jitconfig` por argumento só move o valor para `/proc/*/cmdline`; o arquivo em `tmpfs` apagado antes do `exec` não resolve pelo mesmo motivo (mesmo uid). A segurança concluiu o mesmo (A11) e não exige o esforço.
- **Impacto: baixo.** O JIT vale para um runner e um job, e esse job já é o código em execução. O runner some do GitHub ao terminar e o valor não sobrevive ao contêiner. Ler o valor não dá job de outra branch, não dá o portão de `homolog`, não dá acesso ao host. Risco aceito como residual baixo pela segurança, sem aceite formal do dono. Mantém-se o aviso: **nenhum segredo de maior alcance pode entrar neste contêiner** (`-e`, montagem ou arquivo), porque o job o leria do mesmo jeito.

### A10: a prova do JIT num job real

O comando antigo (`tr ... </proc/*/environ`) não provava nada: o bash recusa um glob com vários arquivos num redirecionamento ("ambiguous redirect"), o `tr` não roda e o `grep -c` imprime 0 sempre. Comando correto, para um passo de um job real no runner:

```bash
for f in /proc/[0-9]*/environ; do tr '\0' '\n' <"$f" 2>/dev/null; done | grep -c '^ACTIONS_RUNNER_INPUT_JITCONFIG='
```

Resultado esperado: **maior que 0** (o risco da A11 já está aceito; o número confirma o desenho, não é falha). O valor da variável nunca é impresso: `grep -c` só conta.

Testado antes, aqui, com variável fictícia (`X_RUNNER_INPUT_JITCONFIG`, só processos locais, sem runner):
- forma antiga, caso que deve falhar: `bash: /proc/*/environ: ambiguous redirect` e contagem `0`, mesmo com a variável presente em processos vivos;
- forma nova com a variável presente: contagem `5`;
- forma nova sem a variável (depois que os processos do teste anterior morreram): contagem `0` e código de saída 1 do `grep`, então a forma nova distingue "tem" de "não tem".

No job de prova (seção 7, passo 4) o passo guarda o número e o confere, sem `continue-on-error`:

```bash
n=$(for f in /proc/[0-9]*/environ; do tr '\0' '\n' <"$f" 2>/dev/null; done | grep -c '^ACTIONS_RUNNER_INPUT_JITCONFIG=' || true)
echo "JITCONFIG visivel em $n environ"
test "$n" -gt 0   # esperado: o job fica verde so se a contagem for maior que 0
```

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

> **Operação (2026-11-18, dentro do A4):** com 3 vagas de 4 GB/3 CPUs, a cobertura do web (jsdom) e a do servidor, que rodam juntas, e o e2e estouraram tempo por falta de recurso (falhas espalhadas, testes de 40 a 150 s; e2e com 8 workers morto por OOM). Passou a 2 vagas de 6 GB/6 CPUs (o mesmo teto de 12 GB): `MEM=6g CPUS=6 runner-subir.sh 2`, na sessão tmux `runners-metricas` (vagas filhas de uma chamada `wsl.exe` morrem quando ela termina). O e2e roda com `--workers=3` (#551). Teste local pesado na mesma máquina só sem job nas vagas.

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
COPY --chmod=0755 pg-start.sh entrypoint.sh sonda.sh rede-teste.sh /opt/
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

A12: a cada job, antes de ler o JIT e de subir o runner, o entrypoint confere as **regras de rede de fato** (alvos que devem dar timeout), não a marca `/run/metricas-ci.ok`. Um `iptables -F` deixa a marca e libera a rede local; aqui o contêiner sai com erro. Custo: cerca de 2 s por alvo em sequência, até uns 10 s no pior caso (alvos em paralelo no `rede-teste.sh`, ver 6.5a, caem para uns 3 s).

```bash
#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in
  sonda) exec /opt/sonda.sh ;;
  rede)  exec /opt/rede-teste.sh ;;   # so a conferencia de rede (o laco usa antes de gerar o JIT)
esac
/opt/rede-teste.sh || { echo 'rede local acessivel: regras do runner-rede.sh ausentes; job recusado' >&2; exit 1; }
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
/opt/rede-teste.sh amplo >/tmp/rede.out 2>&1; rc=$?; cat /tmp/rede.out
[ "$rc" = 0 ] && passa 'rede local e faixas privadas bloqueadas' || falha 'rede local acessivel'
# A13: o estado de fato do contêiner, nao so o desenho (campos de /proc/self/status)
st() { awk -v k="$1:" '$1==k{print $2}' /proc/self/status; }
[ "$(st CapEff)" = 0000000000000000 ] && passa 'CapEff zerado' || falha "CapEff=$(st CapEff)"
[ "$(st CapBnd)" = 0000000000000000 ] && passa 'CapBnd zerado' || falha "CapBnd=$(st CapBnd)"
[ "$(st NoNewPrivs)" = 1 ] && passa 'NoNewPrivs=1' || falha "NoNewPrivs=$(st NoNewPrivs)"
[ "$(st Seccomp)" = 2 ] && passa 'Seccomp=2 (filtro ativo)' || falha "Seccomp=$(st Seccomp) (0 = unconfined)"
curl -sf -m 15 -o /dev/null -I https://github.com && passa 'internet (github.com) ok' || falha 'sem internet'
[ -x "$(command -v gitleaks)" ] && passa "gitleaks $(gitleaks version)" || falha 'gitleaks ausente'
[ -d "${PLAYWRIGHT_BROWSERS_PATH:-/ms-playwright}" ] && passa 'navegadores do Playwright presentes' || falha 'sem navegadores'
exit "$ok"
```

A sonda agora confere (A13) `CapEff`/`CapBnd` zerados, `NoNewPrivs 1` e `Seccomp 2` em `/proc/self/status`. `Seccomp 0` significa contêiner `unconfined`: falha. Para a sonda do JIT (A10) não há checagem aqui: o `JITCONFIG` só existe no modo job, então a prova é o passo do job real da seção 2. A linha antiga `env | grep JITCONFIG` fica só como garantia de que o modo `sonda` não recebe token.

### 6.5a `runner-imagem/rede-teste.sh` (A12 e A14; usado pelo entrypoint, pela sonda e pelo laço)

```bash
#!/usr/bin/env bash
# Sai 0 so se todo alvo fechado der timeout (curl rc 28 = pacote descartado pelo DROP). Alvos em paralelo.
# Sem argumento: o minimo do entrypoint (gateway:22 e 10.0.0.1:80, ~3 s). Com "amplo": todas as faixas do BLOQ (sonda).
gw="$(ip route | awk '/^default/{print $3; exit}')"
alvos=("$gw:22" 10.0.0.1:80)
if [ "${1:-}" = amplo ]; then
  alvos+=("$gw:80" 172.16.0.1:80 192.168.0.1:80 169.254.169.254:80 100.64.0.1:80 \
          198.18.0.1:80 240.0.0.1:80)   # 198.18/15 e 240/4 (A14); 0.0.0.0/8 e 224.0.0.0/4 so por regra, ver nota
fi
# Nota (E1.20): 0.0.0.0/8 e 224.0.0.0/4 ficam provados pela regra do runner-rede.sh (BLOQ + iptables -C, A15), nao aqui:
# o kernel recusa localmente o connect() TCP para esses destinos (multicast: errno 101, curl rc 7 em 0 ms), sem pacote
# sair, entao o DROP nunca seria exercitado e o timeout (rc 28) nunca viria. Todos os alvos acima continuam exigindo rc 28.
d="$(mktemp -d)"
for a in "${alvos[@]}"; do
  ( curl -s -m 3 -o /dev/null "http://$a"; echo $? >"$d/${a//[:.]/_}" ) &
done
wait
ok=0
for a in "${alvos[@]}"; do
  rc="$(cat "$d/${a//[:.]/_}")"
  if [ "$rc" = 28 ]; then echo "ok: bloqueado (timeout): $a"; else echo "FALHA: alcancavel ou rejeitado (rc=$rc): $a"; ok=1; fi
done
rm -rf "$d"
exit "$ok"
```

Nota (validar): `0.0.0.0/8` não tem alvo de teste porque o kernel recusa localmente (rc 7), o que não diz nada sobre a regra; ela vale pela regra no `BLOQ`, conferida com `iptables -S METRICAS-CI`. Se o kernel do WSL também recusar `240.0.0.1` ou `224.0.0.1` localmente (rc 7), o alvo sai do modo `amplo` na primeira execução (não é lacuna, a regra continua no `BLOQ`).

### 6.6 `runner-rede.sh` (o dono roda com sudo; recria a cada boot do WSL)

```bash
#!/usr/bin/env bash
# Rede "metricas-ci" so com saida para a internet. Uso: sudo ./runner-rede.sh
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo 'rode com sudo' >&2; exit 1; }
# A16: o passo abaixo esvazia as cadeias (iptables -F); com vaga no ar, um job ficaria sem bloqueio nesse intervalo.
if docker ps -q --filter label=metricas-runner=1 | grep -q .; then
  echo 'ha conteiner metricas-runner no ar: pare as vagas antes (runner-parar.sh) e religue depois' >&2; exit 1
fi
NET=metricas-ci
SUB=172.30.77.0/24
docker network inspect "$NET" >/dev/null 2>&1 \
  || docker network create --driver bridge --subnet "$SUB" -o com.docker.network.bridge.enable_icc=false "$NET" >/dev/null
# A14: acrescentados 0.0.0.0/8, 198.18.0.0/15 e 240.0.0.0/4. Rotas de VPN corporativa para enderecos PUBLICOS nao
# estao aqui: o dono confere (ip route no WSL e route print no Windows, com a VPN ligada) e acrescenta o que aparecer, ex. BLOQ_EXTRA="203.0.113.0/24"
BLOQ="10.0.0.0/8 172.16.0.0/12 192.168.0.0/16 169.254.0.0/16 100.64.0.0/10 224.0.0.0/4 0.0.0.0/8 198.18.0.0/15 240.0.0.0/4 ${BLOQ_EXTRA:-}"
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
# A15: confere cada faixa do BLOQ/BLOQ_EXTRA e os ganchos antes de criar a marca; faltando algo, sai com erro e sem marca
falta=0
for r in $BLOQ; do iptables -C METRICAS-CI -d "$r" -j DROP 2>/dev/null || { echo "falta DROP para $r" >&2; falta=1; }; done
iptables -C METRICAS-CI-IN -j DROP 2>/dev/null || { echo 'falta DROP em METRICAS-CI-IN' >&2; falta=1; }
iptables -C DOCKER-USER -s "$SUB" -j METRICAS-CI 2>/dev/null || { echo 'falta gancho DOCKER-USER' >&2; falta=1; }
iptables -C INPUT -s "$SUB" -j METRICAS-CI-IN 2>/dev/null || { echo 'falta gancho INPUT' >&2; falta=1; }
[ "$falta" = 0 ] || { rm -f /run/metricas-ci.ok; echo 'regras incompletas: marca NAO criada' >&2; exit 1; }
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

marca() { [ -e /run/metricas-ci.ok ] || { echo 'rede nao preparada: rode "sudo ./runner-rede.sh" (some a cada boot do WSL)' >&2; return 1; }; }
marca || exit 1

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
    # A12: marca a cada volta e, antes de gerar o JIT, a conferencia das regras de fato (evita runner orfao no GitHub)
    if ! marca || ! docker run "${flags[@]}" --name "metricas-rede-$i" "$IMG" rede </dev/null >/dev/null 2>&1; then
      echo "$(date +%T) rede sem regras (marca ou teste de rede falhou); vaga $i em espera" >&2; sleep 30; continue
    fi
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

## 7. Ordem para o assistente (remover v1, aplicar v2, sonda, job de prova, só então o PR)

Tudo no terminal do dono, dentro da proteção. Não pule nem reordene: o v2 usa os mesmos nomes `metricas-runner-N` do v1, então o v1 sai primeiro.

1. **Remover o v1** (seção 7.1: listar, conferir, remover runners do GitHub, contêineres, volumes, imagens e a pasta de trabalho).
2. **Aplicar o v2:** substituir `~/runner-metricas/` pelos scripts da seção 6 (incluindo `runner-imagem/rede-teste.sh`) e preencher `runner-imagem/versoes.env` (digest do runner, versão e sha256 do gitleaks). O dono confere `ip route` e `route print` (com a VPN ligada) e, se houver rota de VPN para endereço público, exporta `BLOQ_EXTRA` (A14). Depois `sudo ./runner-rede.sh` (cria a rede, as regras e a marca).
3. **Sonda:** `./runner-subir.sh --sonda`. Passa só se **todas** as linhas forem `ok:` e o código de saída for 0 (inclui caps, `NoNewPrivs`, `Seccomp` e as faixas de rede). Qualquer `FALHA:` pára tudo; nada sobe. Conferir também `sudo iptables -S METRICAS-CI` (as 9 faixas mais DNS).
4. **Job real de prova numa branch descartável** (nunca `develop`, `homolog` nem `main`; apagada depois), com `./runner-subir.sh 3` rodando e `runs-on: [self-hosted, metricas]`. Passos que imprimem, sem segredo: `id -u` (esperado 10001), `command -v docker` (nada), o bloco da prova do JIT da seção 2 (A10; contagem maior que 0), `/opt/rede-teste.sh amplo` (saída 0) e `pg_isready -h 127.0.0.1`. A saída do job vai ao relatório e à segurança. Conferir em `gh api repos/<repo>/actions/runners` que os runners `wsl-metricas-N-<ts>` somem ao terminar. Esta branch mexe em `.github/`: o hook `conformidade` pode exigir o prefixo `melhoria/` (ex.: `melhoria/runner-v2-prova`); o tech-lead orienta o nome.
5. **Revalidação da segurança** com as saídas dos passos 3 e 4 e o digest do `versoes.env`; o parecer vira `aprovado` em commit novo.
6. **Só então o PR do `runs-on`** (branch `melhoria/*` com os ajustes da seção 5; devops prepara, tech-lead revisa, dono envia o workflow). O `homolog-aprovada` só vai ao runner com aceite do dono.

### 7.1 Remover o v1 (comando a comando; sem `--force` cego)

O v1 criou, por vaga N de 1 a 3: contêiner `metricas-dind-N` (`--privileged`), contêiner `metricas-runner-N`, volume `metricas-dind-dados-N` e a pasta `/tmp/metricas-runner-work-N` (modo 777). Mais a imagem `metricas-runner:2.338.2`, a `docker:27.5.1-dind` e, de uma montagem ainda mais antiga, possivelmente `metricas-runner` e `metricas-dind` sem número. No GitHub: runners `wsl-metricas-1` a `-3`.

**a) Listar primeiro e conferir que só aparece coisa do v1** (nada é apagado aqui):

```bash
docker ps -a --filter 'name=^metricas-' --format '{{.ID}}  {{.Names}}  {{.Image}}  {{.Status}}'
docker volume ls --filter 'name=metricas-dind-dados' --format '{{.Name}}'
docker images --format '{{.Repository}}:{{.Tag}}  {{.ID}}'
ls -ld /tmp/metricas-runner-work-1 /tmp/metricas-runner-work-2 /tmp/metricas-runner-work-3
gh api repos/rodrigo-isensee/MetricasDSPD/actions/runners --jq '.runners[] | "\(.id)  \(.name)  \(.status)  busy=\(.busy)"'
```

Se algum runner estiver `busy=true`, espere o job acabar. Se a lista de contêineres trouxer algo que não seja `metricas-runner*` ou `metricas-dind*`, pare e pergunte; os comandos abaixo usam nomes explícitos, sem curinga.

**b) Remover os runners do GitHub** (um por vez, pelo id da listagem; só `wsl-metricas-1` a `-3`):

```bash
gh api -X DELETE repos/rodrigo-isensee/MetricasDSPD/actions/runners/ID
```

**c) Parar e remover os contêineres** (primeiro os runners, depois os dind). `docker rm` sem `-f` recusa contêiner que não parou, que é o desejado:

```bash
docker stop metricas-runner-1 metricas-runner-2 metricas-runner-3
docker rm metricas-runner-1 metricas-runner-2 metricas-runner-3
docker stop metricas-dind-1 metricas-dind-2 metricas-dind-3
docker rm metricas-dind-1 metricas-dind-2 metricas-dind-3
```

Se a listagem (a) mostrou os da montagem antiga, o mesmo com `docker stop` e `docker rm` para `metricas-runner` e `metricas-dind`.

**d) Remover os volumes** (só depois dos contêineres; `docker volume rm` recusa volume em uso):

```bash
docker volume rm metricas-dind-dados-1 metricas-dind-dados-2 metricas-dind-dados-3
```

**e) Remover as imagens.** A `docker:27.5.1-dind` só sai se a listagem (a) não mostrar outro contêiner que a use:

```bash
docker rmi metricas-runner:2.338.2
docker rmi docker:27.5.1-dind
```

**f) Remover a pasta de trabalho do host** (confira o caminho com o `ls -ld` do passo a):

```bash
rm -r /tmp/metricas-runner-work-1 /tmp/metricas-runner-work-2 /tmp/metricas-runner-work-3
```

**g) Conferir que acabou** (as quatro primeiras devem sair vazias; a última, só depois de trocar pelo v2, sem saída):

```bash
docker ps -a --filter 'name=^metricas-' -q
docker volume ls --filter 'name=metricas-dind-dados' -q
gh api repos/rodrigo-isensee/MetricasDSPD/actions/runners --jq '.runners[].name'
grep -n -E 'privileged|2375' ~/runner-metricas/runner-subir.sh
```

Pendências honestas: não rodei nada do runner; `generate-jitconfig` (rótulos, `runner_group_id=1`, leitura de `ACTIONS_RUNNER_INPUT_JITCONFIG`), a resolução de DNS pela rede fechada, o `installdependencies.sh` sobre a base do Playwright, o `postgresql-17` do PGDG e os alvos `240.0.0.1` e `224.0.0.1` do modo `amplo` precisam ser validados na primeira execução. Os scripts moram fora do repositório; sugiro um cartão para versioná-los (ex.: `ops/runner/`). Se o `rede-teste.sh` recusar um job legítimo por lentidão, aumente o `-m` antes de pensar em afrouxar a regra.

## Delta do #551 (E1.22): `--workers=3` no e2e e prettier no `artefatos.test.ts`

Revisado em `ci/107-runs-on-proprio`, commit `6b4c9b32` (só leitura): `ci.yml:221` e `homolog.yml:142` ganham `--workers=3` no `test:chromium` (partes 1/2 e 2/2), e `tools/homolog/src/artefatos.test.ts:141` troca as aspas da asserção por uma forma que o prettier aceita (mesma string, mesma asserção).

**Parecer: aprovado.**

- **O `playwright.config` respeita a linha de comando?** Sim. `e2e/playwright.config.ts:19` define `workers: CI ? undefined : WORKERS_LOCAL`; na CI fica sem valor e o Playwright usa o número de núcleos que o contêiner enxerga (8, os do host). Os projetos que o `test:chromium` roda (`chromium` e `chromium-semente-alt`) não fixam `workers`; só `perf` e `perf-api`, fora deste script, fixam 1. O comentário da linha 15 diz que `--workers` na linha de comando prevalece. O `test:chromium` do `e2e/package.json` é `playwright test --project=chromium --project=chromium-semente-alt`, e o `pnpm run` repassa `--shard` e `--workers` ao fim.
- **A causa do rc 137 está certa?** Sim: 8 workers, cada um com um Chromium, sob `--memory 4g --memory-swap 4g` (A4), sem swap, dá morte por OOM do cgroup.
- **3 workers cabem na vaga?** Cabem, por estimativa, não por medição. A vaga tem `--cpus 3`, então 3 workers é um por CPU. Memória: sobram menos de 4 GB depois do servidor da aplicação e do Postgres do job, divididos entre 3 Chromium e os processos Node dos workers; a margem é razoável, não folgada. `--shm-size 1g` cobre o `/dev/shm` de 3 navegadores. Não rodei o e2e: o pico real fica para a primeira execução. Se ainda sair 137, o passo seguinte é `--workers=2`, não subir a memória da vaga.
- **Efeito no tempo do e2e:** mais lento que um e2e que tivesse 8 núcleos, mas 8 workers em 3 CPUs só trocava contexto e acabava morto. Com 3 workers em 3 CPUs o e2e fica limitado a 3 núcleos; o shard em 2 partes continua e cada parte roda em sua vaga, em paralelo. Sem medição não declaro o número: meça com `gh run list` e `gh run view` na primeira execução e registre no checkpoint de release (variação acima de 20% abre cartão). Custo em dinheiro: zero (runner próprio, `R-CUSTO`).
- **Regras:** a mudança só acrescenta um argumento fixo, sem interpolar entrada não confiável, sem `continue-on-error`, sem teste pulado e sem afrouxar check (`R-VERIFY`). Nenhuma permissão ou segredo mudou.
- **Arquivo protegido:** o diff mexe em `.github/workflows/`; o `tech-lead` confere se a catraca pede o rótulo `afrouxa-regra` do dono no PR (a mudança não afrouxa regra, mas o arquivo é protegido).
- **Lacunas:** `actionlint` e `shellcheck` não foram rodados nesta passada; o diff é de uma linha por arquivo, sem sintaxe nova.

## K-418 (E1.24): SIS-INV-03 e IF-I05 sensíveis à carga das vagas (diagnóstico e proposta, só leitura)

Lido: `fila314-ASSISTENTE-551-status.txt`, o log `551-e2e2-ac35e6ce.log` e, em `origin/develop`, `intensivo-sistemico.spec.ts`, `intensivo-filtros.spec.ts`, `e2e/playwright.config.ts` e o job `e2e-parte` do `ci.yml`. Nada foi rodado nem alterado fora deste arquivo.

**Causa.** O teste, não o código, tem um orçamento de tempo de parede fixo que não escala com a carga:
- O `playwright.config.ts` não define `timeout`: vale o padrão de 30 s por teste, com `retries: 1` na CI.
- SIS-INV-03 (`intensivo-sistemico.spec.ts:329`) faz, dentro desse único teste de 30 s, 4 `goto` de painéis, 4 chamadas a `prontos()` (linha 33; cada uma com `poll` de até 30 s), 4 `abrirMaisMetricas` (clica todos os `details` e chama `prontos()` de novo), a leitura do `innerText` de cada cartão (uma ida ao navegador por cartão) e mais 2 `goto` do EI-SUST. Ao contrário do SIS-CONS-01, que declara `test.setTimeout(400_000)`, este não declara nada. Os `timeout: 30_000` internos de `prontos()` não valem: o teto real é o do teste. O log mostra "Test timeout of 30000ms exceeded" (31 s) nas duas tentativas.
- IF-I05 (`intensivo-filtros.spec.ts:615`) liga `Emulation.setCPUThrottlingRate` 6x e espera até 30 s (`expect.poll`) dentro do mesmo teste de 30 s, que já gastou parte com `goto` e `retrato`: 34,5 s na 1a tentativa, passou no retry. Com 3 workers em 3 CPUs e a vaga vizinha cheia (load do WSL ~8), a CPU efetiva do Chromium cai e o 6x vira mais que 6x.
- Prova de que não é código: o merge `ac35e6ce` tem a mesma árvore que o #550 testou (`6b4c9b32` + `e81e514b`), e lá o e2e-parte 2/2 passou inteiro (07:13 a 07:30, run 44255198471). Mesma suíte, mesma vaga, resultado conforme a carga.

**Menor correção sem afrouxar o teste (recomendada).** Nenhuma asserção muda; muda o orçamento de tempo, declarado por teste, como o SIS-CONS-01 já faz:
1. SIS-INV-03: `test.setTimeout(180_000)` no início do teste. Cada `prontos()` já espera por estado (`data-estado`, `aria-busy`), que é o certo; só o teto do teste estava curto. Dono: `qa-engineer` (conteúdo de teste), uma linha.
2. IF-I05 (e, por consistência, IF-I06, mesmo desenho): `test.setTimeout(90_000)`. O `poll` de 30 s fica como está e o teste deixa de morrer antes dele. Dono: `qa-engineer`.
3. Opcional, em `e2e/playwright.config.ts` (dono: `devops-engineer`): `timeout: CI ? 60_000 : 30_000` como teto geral na CI, se aparecer um terceiro teste sensível. Começar pelos dois acima evita mudar o padrão de todos.

Alternativas avaliadas:
- Workers por shard: o `--workers=3` (E1.22) já é um por CPU da vaga. Baixar para 2 reduz a disputa, mas alonga a parte 2/2 (hoje 17,5 min) em até cerca de 1/3 e não elimina a dependência de parede. Reserva, se os itens 1 e 2 não bastarem.
- Mais shards: 3 partes em vez de 2 encurtam cada parte, mas com 2 vagas só deslocam a carga. Não resolve o teto fixo.
- Vaga única de 12 GB/12 CPUs: tira a disputa entre vagas, mas serializa as partes (cerca de 2 x 17 min) e foge da decisão A4 (2 vagas de 6 GB/6 CPUs). Só como paliativo, fora do repositório.
- Rerun `--failed` com a fila vazia: paliativo operacional. O `retries: 1` cobre o IF-I05 (flaky), mas não o SIS-INV-03, que falha nas duas tentativas.

**Efeito esperado no CI.** Teste que passa não fica mais lento: o teto só atinge quem estoura. Rodadas que hoje falham por timeout deixam de exigir rerun (cerca de 17 min de vaga cada). Não declaro número de ganho sem medir: confira por `gh run list` no checkpoint de release (variação acima de 20% abre cartão). Custo em dinheiro: zero.

**O que pede review e segurança.**
- Review (`R-REVIEW`): mudança em arquivo de teste (QA, com code review do tech-lead) e, no item 3, em `e2e/playwright.config.ts` (parecer de devops). Não toca `.github/`, então não pede o rótulo `afrouxa-regra`. Alargar o timeout não afrouxa o teste (`R-VERIFY`): nenhuma asserção sai, nenhum teste é pulado, sem `continue-on-error`. O revisor confere só que o diff se limita a `test.setTimeout` (e ao `timeout` do config, se houver) e que nenhuma asserção mudou.
- Segurança (`R-SEGURANCA`): sem gatilho. Não há dado, credencial, permissão, rede ou dependência envolvidos.
- Lacuna: não li o relatório Playwright (artefato `e2e-relatorio-2`) com o tempo por etapa; a divisão do tempo entre os 4 painéis é inferida do código.

## Parecer do #555 (E1.26): CI de volta ao `ubuntu-latest`

Revisado em `origin/ci/107-volta-ubuntu-latest` (só leitura: `git diff`, `git show`, `git log`), head `77124030`, dois commits sobre `269f105f` (develop): `050b1b9c` (workflows, action e teste) e `77124030` (formato do item de changelog). Decisão do dono, no pedido 107: "CI no GitHub de novo", com o repositório público (runners hospedados sem custo, `R-CUSTO`).

**Parecer: aprovado.** Frontmatter de revisão fica para o commit do parecer, que não faço aqui (brief: sem commit).

### Os 5 arquivos ficam idênticos ao estado anterior ao 107

O primeiro commit do `runs-on` próprio chegou à develop como o squash `a597ef39` (#551); o pai dele é `acb62951`.

- `git diff acb62951 origin/ci/107-volta-ubuntu-latest -- .github/workflows/ci.yml .github/workflows/homolog.yml .github/workflows/restauracao.yml .github/actions tools/homolog/src/artefatos.test.ts` sai **vazio** (`--stat` sem linhas, rc 0). Vale também para a action do Playwright e, de brinde, para `.github/actions/preparar`.
- O `--workers=3` do #551 (delta E1.22) some junto: `grep workers` no `ci.yml` da branch não acha nada. O `test:chromium` volta a não passar `--workers`.
- Resultado da volta no `ci.yml`: `services: postgres`, `container:` do Playwright (digest fixado), gitleaks em contêiner e o job único `migracao-smoke` voltam; `ubuntu-latest` e `ubuntu-24.04` (jobs do Playwright, K-269) voltam; `grep self-hosted` em `.github/` da branch não acha nada. O `timeout-minutes` 25 (testes) e 45 (e2e-parte) já estavam no `acb62951`: não vieram do runner próprio.

### O que fica e o que mais muda

- **Fica o #550** (e2e do habilitador): `e2e/tests/intensivo-filtros.spec.ts` (o `habilitador` em `TIPOS`, que o #551 só carregou consigo) e `docs/reviews/105-e2e-habilitador.md`. A diferença contra `acb62951` nesses caminhos é exatamente o conteúdo do #550.
- **Ficam os docs do 107**: `docs/devops/107-runs-on-proprio-revisao.md`, `docs/reviews/107-runs-on-proprio.md`, `docs/security/107-runs-on-proprio.md` e `changelog.d/ci-107-runs-on-proprio.md` não são tocados. Este arquivo (`107-runner-v2.md`) e `docs/security/107-runner-proprio.md` também: o v2 vira histórico.
- **Muda além dos 5 arquivos:** só `changelog.d/ci-107-volta-ubuntu-latest.md` (novo, categoria "Alterado"; texto confere com o que o diff faz). Contra `a597ef39` aparecem também `changelog.d/ci-105-timeout-testes.md`, `docs/devops/105-implantacao-vm.md`, `docs/qa/105-k407-roteiro-vm.md`, `docs/reviews/105-ci-esperas-explicitas.md`, `docs/reviews/105-k407-roteiro-vm.md` e os testes do `web/`: são do #548 e #552, que já estão no ancestral `269f105f` e não são mudança da branch (`git log origin/develop..origin/ci/107-volta-ubuntu-latest` lista só os 2 commits acima).
- **Regras:** nenhum `continue-on-error`, `[skip ci]` ou teste pulado entra (`R-VERIFY`: o diff é a reversão exata de um estado já revisado); nenhuma escrita na `main` (`R-MAIN`); sem serviço pago (`R-CUSTO`).
- **Arquivo protegido:** o diff mexe em `.github/workflows/` e na action do Playwright. Como a volta restaura o estado anterior, a catraca pode ou não pedir `afrouxa-regra`; o `tech-lead` confere no PR. Quem envia é o dono (o token do bot não tem o escopo `workflow`).

### O que se perde

- **`--workers=3` do e2e.** Foi paliativo da vaga de 6 GB/6 CPUs (8 workers morriam por OOM). Sai com o runner próprio e não precisa voltar: o `playwright.config.ts:19` deixa `workers` indefinido na CI e o Playwright escolhe pelos núcleos do runner.
- **O e2e cabe no `ubuntu-latest` sem OOM?** Por evidência histórica, sim; não medi agora. O runner hospedado padrão de repositório público tem 4 vCPU e 16 GB (confira a documentação vigente do GitHub; não consultei). O e2e rodava nele antes do 107 (estado `acb62951`, `timeout-minutes: 45` na e2e-parte) sem o OOM, que só apareceu com o teto de 4 GB por vaga. Com `workers` indefinido, o Playwright usa metade dos núcleos (2 workers em 4 vCPU, regra da ferramenta, não verificada aqui), muito abaixo dos 8 que morreram. Se a primeira rodada mostrar rc 137, o passo é `--workers=2` explícito, nunca runner pago.
- **Velocidade e fila.** Sem fila de 2 vagas: os ~11 jobs do `ci.yml` rodam em paralelo no hospedado (ganho). O e2e fica limitado a 4 vCPU por parte, sem o teto de carga que quebrava SIS-INV-03 e IF-I05 (K-418): o diagnóstico lá era orçamento de 30 s sensível à carga das vagas; com a carga normal do hospedado o risco cai, mas a causa (teto fixo) continua no teste (`qa-engineer`).
- **Minutos da franquia.** Repositório público: minutos de runner hospedado sem custo; a franquia de 2.000 min/mês era de repositório privado. Meço no checkpoint de release (`gh run list`), como manda a skill.
- **Postura de segurança.** O runner hospedado é efêmero por desenho, sem montar nada do host do dono: sai a superfície de rede e kernel compartilhado da seção 1. Em compensação, repositório público exige a aprovação obrigatória para PR de fora (decidida pelo dono em `381b3fa0`), que é do dono configurar (`R-CONFORMIDADE`); não verifiquei se já está ativa.
- **Perde-se o trabalho do v2** (scripts em `~/runner-metricas/`, imagem `metricas-runner:v2`, rede `metricas-ci`): fica só como histórico.

### Plano de desligar as vagas (dono, no terminal dele; nada aqui foi executado)

Ordem: só depois do merge da branch na develop **e** do merge da develop nas branches abertas que ainda tenham `runs-on: [self-hosted, metricas]` (branch aberta sobre o #551 continua pedindo vaga; sem vaga o job fica na fila para sempre).

1. Conferir que não resta uso: `gh api repos/rodrigo-isensee/MetricasDSPD/actions/runs --jq '.workflow_runs[] | select(.status=="queued" or .status=="in_progress") | "\(.id) \(.name) \(.head_branch)"'` e `git grep -n 'self-hosted' origin/develop -- .github` (esperado: vazio).
2. Parar as vagas: `~/runner-metricas/runner-parar.sh` (cancela job em andamento; confira o passo 1 antes) e encerrar a sessão `tmux kill-session -t runners-metricas`.
3. Remover os runners do GitHub (os `wsl-metricas-N-<ts>` efêmeros somem sozinhos; confira): `gh api repos/rodrigo-isensee/MetricasDSPD/actions/runners --jq '.runners[] | "\(.id)  \(.name)  \(.status)"'` e, para cada restante, `gh api -X DELETE repos/rodrigo-isensee/MetricasDSPD/actions/runners/ID`.
4. Remover o que o v2 criou: `docker ps -a --filter label=metricas-runner=1 -q` (vazio), `docker rmi metricas-runner:v2`, `docker network rm metricas-ci`. As regras: com a rede removida, `sudo iptables -D DOCKER-USER -s 172.30.77.0/24 -j METRICAS-CI` e `sudo iptables -D INPUT -s 172.30.77.0/24 -j METRICAS-CI-IN`, depois `-F` e `-X` das duas cadeias, e `sudo rm -f /run/metricas-ci.ok`. Reiniciar o WSL já apaga as regras e a marca.
5. Devolver recurso: o teto de 12 GB/12 CPUs das vagas volta ao WSL do dono; confirmar que `docker ps` não lista `metricas-*`.
6. Conferir no GitHub (Settings, Actions, Runners) que a lista está vazia. Mudar configuração do repositório é do dono (`R-CONFORMIDADE`).
7. Os scripts em `~/runner-metricas/` podem ficar arquivados fora do repositório; não versionar (cartão `ops/runner/` sugerido acima fica cancelado).

### Lacunas

`actionlint` e `shellcheck` não foram rodados (git só leitura; não verifiquei se estão no PATH); como o diff dos workflows contra `acb62951` é vazio, o risco de sintaxe é o do estado já em uso. Não medi tempo nem OOM do e2e no hospedado: fica para a primeira rodada do PR e o checkpoint de release.
