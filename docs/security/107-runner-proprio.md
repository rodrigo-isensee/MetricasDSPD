---
tipo: revisao-seguranca
contrato: 1
pedido: 107-ci-sem-gasto
branch: docs/jarvis-2026-10-23
commit: 10dd282d5cf186dedbc729d2f89a231ede10fb03
parecer: reprovado
revisor: forge:security-engineer
data: 2026-11-17
---
# Review de segurança: runner próprio do GitHub Actions sem custo (pedido 107; E7.610 do 105)

Propósito: dizer ao dono se os 3 runners próprios montados em `~/runner-metricas` (`wsl-metricas-1` a `wsl-metricas-3`, rótulos `self-hosted, Linux, X64, metricas`) podem receber os jobs do CI, e o que mudar antes da troca de `runs-on`. Público: dono, devops-engineer, tech-lead, Jarvis.

Revisão estática, toda dentro da proteção do terminal. Lidos: `~/runner-metricas/runner-subir.sh`, `~/runner-metricas/runner-imagem/Dockerfile` e os 4 workflows em `.github/workflows/` no commit acima. Nenhum `docker` foi rodado, nenhum runner foi tocado, nenhum `.env` nem token foi aberto (só nome, tipo e permissão por `stat`).

## Gatilhos
CI e execução de código não revisado na máquina do dono, credenciais (token do `gh` do dono, credenciais do runner, `.env`, cofre), cadeia de suprimentos (dependências executadas nos testes), isolamento da proteção do terminal (ordem do dono: tudo dentro da proteção) (`R-SEGURANCA`, `R-MAIN`).

## Resumo
**Reprovado.** O desenho tem boas decisões (nada de `/home`, `~/.ssh` nem o socket do Docker da máquina montados; Postgres do job dentro do dind; token de registro não impresso; actions fixadas por SHA; nenhum `pull_request_target`; nenhum segredo de repositório nos jobs). Mas o contêiner `metricas-dind-N` roda `--privileged` e o job controla esse Docker sem restrição. Na prática, **qualquer código que roda no job vira root na VM do WSL do dono**, fora da proteção do terminal. Esse código pode ser o de qualquer branch, inclusive as dos agentes, ou o de uma dependência maliciosa chamada pelos testes. A troca de `runs-on` para `[self-hosted, metricas]` **não pode entrar** antes de A1 a A3 resolvidos ou de um aceite do dono (`riscos-aceitos`, `R-DECISAO`).

## Respostas às 6 perguntas

### 1. O dind roda `--privileged`? Risco de escape e montagens
- **Sim** (`runner-subir.sh:18`). O runner fala com esse dockerd por `DOCKER_HOST=tcp://127.0.0.1:2375`, sem TLS (`runner-subir.sh:19-20` e `:24`).
- **Caminho de ataque:** o passo do job roda `docker run --privileged -v /:/h ...` no dind. Um contêiner privilegiado dentro de um dind privilegiado vê os dispositivos do kernel da VM do WSL. Daí ele monta o disco ext4 da distribuição ou usa `nsenter`, módulos ou cgroups e chega como root à VM. O que fica ao alcance:
  - `/home/rodrigoisensee/.config/gh/hosts.yml` (token do `gh` do dono, que registra runners e é administrador do repositório; `-rw-------`, protege só de outro usuário, não de root);
  - `~/.ssh` (`drwx------`, idem);
  - os `.env` do principal e das cópias e o cofre;
  - o banco local `metricasdspd-postgres-1` e o volume `dspd-pg-data`;
  - pela interop do WSL, o disco `C:` e executáveis do Windows como o usuário do dono.
- **Quem dispara:** quem empurra código para o repositório, ou seja o dono, o bot dos agentes e o Dependabot. Hoje nenhum workflow usa os runners, e o token do bot não tem o escopo `workflow`, então os agentes não conseguem apontar um job para eles. Depois da troca de `runs-on`, **qualquer push de branch** basta. Um teste, um script do `package.json` ou uma dependência chamada pelos testes roda no runner. Isso anula a proteção do terminal dos agentes: o que o sandbox nega na estação, o CI faz como root.
- **Montagens:** não há `/home`, `~/.ssh`, `.env`, cofre nem `/var/run/docker.sock` da máquina (`runner-subir.sh:19` e `:24`). Só `/tmp/metricas-runner-work-N` e o volume `metricas-dind-dados-N`. As montagens estão certas; o problema é o `--privileged`, que dispensa montagem.

### 2. Token de registro e credenciais do runner
- **Token de registro:** é gerado pelo `gh` do dono (`runner-subir.sh:22`) e passado como `-e RUNNER_TOKEN` (`:25`). O `unset` em `:26` apaga só a variável do shell. O valor continua:
  - no `Config.Env` do contêiner, legível por `docker inspect` para quem usa o Docker da máquina;
  - em `/proc/1/environ` do contêiner do runner, legível pelo próprio job, porque o mesmo usuário `runner` roda o PID 1.
  Vale 1 hora e serve só para registrar runner novo no repositório. O impacto é baixo, mas é evitável.
- **Credenciais do runner** (`.runner`, `.credentials`, `.credentials_rsaparams`): ficam na camada gravável do contêiner, em `/home/runner`, donas do usuário `runner`, o mesmo que roda os jobs. **Todo job as lê.** Com elas, um atacante faz uma sessão falsa de `wsl-metricas-N` fora da máquina e recebe os próximos jobs. Leva o `GITHUB_TOKEN` deles e pode **devolver sucesso falso** nos jobs do portão de homologação, que liberam o check `homolog-aprovada`. Como o runner não é `--ephemeral` (`runner-subir.sh:26`), as credenciais duram para sempre.
- **Persistência:** a imagem oficial dá `sudo` sem senha ao usuário `runner` (Dockerfile público da `actions-runner`; conferir na imagem antes do aceite). Um job altera `run.sh`, os binários do runner ou o `PATH`, e o efeito vale para todos os jobs seguintes desse runner.

### 3. Fork, quem dispara e segredos
- Nenhum `pull_request_target` (`.github/workflows/*.yml`).
- Nenhum `secrets.*` nos workflows. O único token é o `GITHUB_TOKEN`, com `contents: read` no topo (`ci.yml:14-15`, `homolog.yml:18-19`, `restauracao.yml:10-11`), mais `pull-requests: read` em `ci.yml:84-86` e `actions: read` em `homolog-aprovada.yml:13-15` e `:31`. O vazamento dele dá leitura do repositório privado, que o atacante desse caminho já tem.
- O repositório é privado e pessoal. Runner de repositório pessoal não tem grupo de runner, então não dá para restringir quais workflows ou branches o usam. **Quem empurra para o repositório usa o runner.**
- **Conferir no GitHub (dono):** em Settings > Actions > General, "Fork pull request workflows in private repositories" desligado. Não consegui ler daqui sem usar o token, e o brief proíbe. Desligado, PR de fork não roda nada.

### 4. Isolamento entre jobs
- Não há isolamento. O runner não é efêmero (`runner-subir.sh:26`) e o dind reaproveita o volume `metricas-dind-dados-N` entre jobs e reinícios (`:19`). Ficam de um job para o outro:
  - imagens: um job de branch retaggeia `postgres:17` ou `zricethezav/gitleaks:latest` (`ci.yml:297`, sem versão fixa) e o próximo job, inclusive o portão de `homolog`, usa a imagem envenenada;
  - contêineres e volumes: `restauracao.yml:46` sobe `pgci` com `docker run -d` e nada o remove, então o próximo run quebra por nome repetido e os dados ficam no volume;
  - o diretório de trabalho `/tmp/metricas-runner-work-N` no host, com `chmod 777` (`runner-subir.sh:16`; sonda S2), e processos deixados em segundo plano no contêiner do runner.
- **Entre runners:** o dind publica a API sem TLS em `0.0.0.0:2375`, o padrão do `dockerd-entrypoint` sem `--host`, na rede `bridge` padrão do Docker da máquina. O job do runner 1 alcança o IP de `metricas-dind-2` na porta 2375 e controla o Docker do runner 2, inclusive o job que roda lá no momento. Os contêineres de serviço do próprio job também alcançam a 2375 pelo gateway da rede interna do dind.
- **Recursos:** sem `--memory`, `--cpus` nem `--pids-limit` (`runner-subir.sh:18` e `:23`). Um job em laço trava a estação do dono, que tem 18 GB e 16 núcleos para o WSL (`.wslconfig`), junto com as sessões dos agentes e o homolog local. Recomendado.

### 5. Rede
- O runner divide a rede com o seu dind (`--network container:metricas-dind-N`, `runner-subir.sh:24`). O job sai pela NAT do Docker e do WSL para a internet, por onde dados podem vazar, e para a rede do Windows. Daí alcança a rede local e corporativa (VPN incluída) e qualquer serviço interno que a estação do dono alcance, como um banco de produção na rede, se houver.
- **Banco local `metricasdspd-postgres-1`:** publicado só em `127.0.0.1` (`docker-compose.yml:19`; homolog em `docker-compose.homolog.yml:21`). Pela rede, o job não o alcança, porque o loopback do dind é outro. Pelo escape da pergunta 1, alcança o banco e o volume diretamente. Conferir também se o Docker da máquina é 28.0 ou mais novo. Antes disso, porta publicada em `127.0.0.1` era alcançável por vizinho da mesma rede L2, e o dind está na `bridge` da máquina.

### 6. O que mudar para aceitar, e a troca de `runs-on`
- **A troca de `runs-on` não entra agora.** Ela só entra com A1, A2 e A3 resolvidos e conferidos por mim numa revalidação, ou com o aceite do dono para o risco restante, gravado por ele em `docs/security/aceites/`.
- **Mínimo para aceitar** (dono: devops-engineer no script; o dono executa no terminal dele, porque mexe no Docker da máquina):
  1. **Tirar o `--privileged` do caminho do job (A1).** Opções em ordem de isolamento, todas gratuitas:
     - (a) runner numa VM própria (Hyper-V do Windows), sem acesso ao WSL do dono;
     - (b) runtime Sysbox (`--runtime=sysbox-runc`), que roda o dind sem `--privileged`, instalado pelo dono;
     - (c) Docker rootless dentro do contêiner do runner.
     Com (b) ou (c), o pior caso passa a ser o contêiner e não a VM do WSL.
  2. **Runner efêmero com configuração JIT (A2).** `gh api -X POST repos/<repo>/actions/runners/generate-jitconfig` por job e `./run.sh --jitconfig` com o valor lido de arquivo ou da entrada padrão, não por `-e`. Ao fim de cada job, recriar o contêiner do runner, o dind **e o volume** `metricas-dind-dados-N`. Assim a credencial vale para um job só e nada sobra entre jobs.
  3. **API do dind só no loopback (A3).** Passar `--host=tcp://127.0.0.1:2375` ao dind (o runner divide a rede, então continua alcançando), ou usar socket unix num volume dedicado. Pôr cada par runner+dind numa rede própria (`docker network create`), não na `bridge` padrão.
  4. **Recomendados:**
     - limites `--memory`, `--cpus` e `--pids-limit` nos dois contêineres (A4);
     - `/tmp/metricas-runner-work-N` com dono `1001` (`runner`) e modo `700` (A5);
     - bloqueio de saída do dind para a rede local e corporativa (cadeia `DOCKER-USER` do host, faixas `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`), deixando só internet (A6);
     - versão fixa ou digest em `zricethezav/gitleaks:latest` (`ci.yml:297`), `docker:27.5.1-dind` e `ghcr.io/actions/actions-runner:2.338.2` (A7);
     - `docker rm -f pgci` em passo `if: always()` no `restauracao.yml` (A8);
     - manter o job `homolog-aprovada` em `ubuntu-latest`. É curto, quase não gasta minutos e é o check que libera a `main`.
- **Enquanto isso:** os runners estão registrados e ociosos. Sem workflow que os peça e sem o escopo `workflow` no token do bot, o risco imediato é baixo. Ainda assim, recomendo ao dono parar os 6 contêineres (`docker stop`, no terminal dele) até a correção, para que um workflow novo não caia neles por engano.

## Achados
- A1 (bloqueante) ~/runner-metricas/runner-subir.sh:18 · dind com --privileged e API sem restrição para o job: código de qualquer branch, ou dependência chamada nos testes, vira root na VM do WSL e lê o token do gh, ~/.ssh, .env e cofre. Tirar o privileged do caminho do job: VM própria, Sysbox ou rootless.
- A2 (bloqueante) ~/runner-metricas/runner-subir.sh:26 · Runner não efêmero: o job lê .credentials e .credentials_rsaparams (mesmo usuário, sudo), sequestra o runner e forja o portão; imagens, volumes e processos sobram entre jobs. Usar jitconfig por job e recriar runner, dind e volume a cada job.
- A3 (bloqueante) ~/runner-metricas/runner-subir.sh:20 · dockerd do dind escuta 0.0.0.0:2375 sem TLS na bridge padrão: o job de um runner controla o Docker dos outros dois e os serviços do job alcançam a API. Passar --host=tcp://127.0.0.1:2375 e rede própria por par runner+dind.
- A4 (recomendado) ~/runner-metricas/runner-subir.sh:23 · Sem --memory, --cpus e --pids-limit no runner e no dind: um job em laço trava a estação do dono e as sessões dos agentes. Definir limites por contêiner.
- A5 (recomendado) ~/runner-metricas/runner-subir.sh:16 · Diretório de trabalho do host com chmod 777 em /tmp: qualquer processo local altera o checkout do job. Dono 1001 e modo 700.
- A6 (recomendado) ~/runner-metricas/runner-subir.sh:24 · Job alcança a rede local e corporativa pela NAT do WSL. Bloquear 10/8, 172.16/12, 192.168/16 e 169.254/16 na cadeia DOCKER-USER para a rede dos dind.
- A7 (recomendado) .github/workflows/ci.yml:297 · zricethezav/gitleaks:latest, docker:27.5.1-dind e actions-runner:2.338.2 por tag; no runner persistente a tag é envenenável entre jobs. Fixar por digest.
- A8 (recomendado) .github/workflows/restauracao.yml:46 · Contêiner pgci não é removido; em runner persistente o próximo run falha por nome repetido e os dados ficam. Passo if: always() com docker rm -f pgci.
- A9 (recomendado) ~/runner-metricas/runner-subir.sh:25 · Token de registro passado por -e: fica em docker inspect e em /proc/1/environ para o job, apesar do unset. Ler de arquivo ou da entrada padrão.

## Sondas
- S1 · stat -c '%A %U %n' ~/.config/gh/hosts.yml ~/.ssh · espera: só o dono · obtido: -rw------- e drwx------ do dono (protege de outro usuário, não de root via A1)
- S2 · ls -ld /tmp/metricas-runner-work-1 · espera: drwx------ · obtido: drwxrwxrwx (A5)
- S3 · grep -n pull_request_target .github/workflows/*.yml · espera: nada · obtido: nada
- S4 · grep -n 'secrets\.' .github/workflows/*.yml · espera: nada · obtido: nada

## Riscos aceitos e ferramentas
- Nenhum risco aceito. `riscos-aceitos` depende do aceite do dono com `commit:` igual a este parecer, pedido pelo Jarvis (`R-SEGURANCA`, `R-DECISAO`).
- Lacunas, sem instalar nada: `zizmor`, `actionlint` e `trivy` não foram rodados. A configuração de fork e de Actions do repositório e a versão do Docker da máquina não foram lidas, porque exigiriam o token ou o `docker`, que o brief proíbe. Ficam para o dono conferir (perguntas 3 e 5).
