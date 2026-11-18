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
# Review de segurança: runner próprio do GitHub Actions sem custo (pedido 107; E7.610 e E7.615 do 105)

Propósito: dizer ao dono se os 3 runners próprios montados em `~/runner-metricas` (`wsl-metricas-1` a `wsl-metricas-3`, rótulos `self-hosted, Linux, X64, metricas`) podem receber os jobs do CI, e o que mudar antes da troca de `runs-on`. Público: dono, devops-engineer, tech-lead, Jarvis.

Revisão estática, toda dentro da proteção do terminal. Lidos: `~/runner-metricas/runner-subir.sh`, `~/runner-metricas/runner-imagem/Dockerfile` e os 4 workflows em `.github/workflows/` no commit acima. Nenhum `docker` foi rodado, nenhum runner foi tocado, nenhum `.env` nem token foi aberto (só nome, tipo e permissão por `stat`).

## Gatilhos
CI e execução de código não revisado na máquina do dono, credenciais (token do `gh` do dono, credenciais do runner, `.env`, cofre), cadeia de suprimentos (dependências executadas nos testes), isolamento da proteção do terminal (ordem do dono: tudo dentro da proteção) (`R-SEGURANCA`, `R-MAIN`).

## Resumo
**Reprovado.** O desenho tem boas decisões (nada de `/home`, `~/.ssh` nem o socket do Docker da máquina montados; Postgres do job dentro do dind; token de registro não impresso; actions fixadas por SHA; nenhum `pull_request_target`; nenhum segredo de repositório nos jobs). Mas o contêiner `metricas-dind-N` roda `--privileged` e o job controla esse Docker sem restrição. Na prática, **qualquer código que roda no job vira root na VM do WSL do dono**, fora da proteção do terminal. Esse código pode ser o de qualquer branch, inclusive as dos agentes, ou o de uma dependência maliciosa chamada pelos testes. A troca de `runs-on` para `[self-hosted, metricas]` **não pode entrar** antes de A1 a A3 resolvidos ou de um aceite do dono (`riscos-aceitos`, `R-DECISAO`).

**Revalidação (2026-11-17, E7.615):** o desenho v2 (`docs/devops/107-runner-v2.md`, rascunho sem commit) resolve A1, A2 e A3 **no papel**. O parecer continua `reprovado` porque o que está instalado ainda é o v1 (`~/runner-metricas/runner-subir.sh:18` com `--privileged`, conferido hoje, sonda S7). Aprovo o desenho v2 como caminho, com 5 recomendados (A10 a A14). A troca de `runs-on` entra depois de três coisas: o v2 aplicado, a sonda passando com as checagens de A13 e a sonda correta do JIT (A10) registrada. Detalhe na seção "Revalidação (runner v2)".

**Multicast na sonda do v2 (2026-11-18, E1.20):** opção **B**. A falha `224.0.0.1:80` da sonda das 02:09 é falso positivo do teste: o kernel recusa TCP para multicast antes de sair pacote. O 224.0.0.0/4 passa a ser provado pela regra. Detalhe na seção "Decisão: multicast na sonda do v2".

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

## Revalidação (runner v2)

Revalidação estática do desenho `docs/devops/107-runner-v2.md` (rascunho do devops-engineer, sem commit, lido na árvore de trabalho em 2026-11-17), toda dentro da proteção do terminal. Nenhum `docker` foi rodado, nenhum token nem `.env` foi lido. As sondas S5 e S6 rodaram só processos locais com variáveis fictícias. Os números de linha `107-runner-v2.md:N` são do rascunho e mudam se ele for editado.

### Situação dos achados anteriores
| Achado | No desenho v2 | Fecha quando |
|---|---|---|
| A1 `--privileged` | **Resolvido no papel.** Não há dind nem socket nem CLI do Docker. Usuário uid 10001 sem `sudo`, `--cap-drop ALL`, `no-new-privileges`, seccomp padrão e nenhuma montagem do host (`107-runner-v2.md:240-242`, `:126`, `:133`). | v2 aplicado e a sonda (`:303`) passando, com as checagens de A13. |
| A2 runner persistente | **Resolvido no papel.** JIT por job, `--rm`, nada em disco e nada sobra entre jobs (`:262-272`). Sobra o JIT legível pelo job durante o próprio job (A11), de impacto baixo. | Mesma sonda, mais a sonda correta do JIT (A10) num job real. |
| A3 API em TCP | **Resolvido no papel.** Nenhum dockerd. A rede `metricas-ci` tem `enable_icc=false` e as vagas não se enxergam (`:208`). | Sonda passando. |
| A4 limites | Resolvido (`:242`). | Sonda (`memory.max`, `pids.max`). |
| A5 diretório 777 | Resolvido: não há diretório no host. `~/.metricas-runner` fica com modo 700 (`:238`). | Já. |
| A6 rede | Resolvido, com 2 ressalvas: A12 (as regras somem sem aviso) e A14 (faixas faltando). | Sonda passando a cada job (A12). |
| A7 digests | Encaminhado: `versoes.env` com `RESOLVER` e o script aborta enquanto não for preenchido (`:249`). O gitleaks vira binário conferido por sha256 (`:128-131`). | Valores preenchidos pelo assistente. Confiro o digest na próxima rodada. |
| A8 `pgci` | Resolvido: o `restauracao.yml` deixa de usar Docker (`:76`). | Workflow ajustado em `melhoria/*`. |
| A9 token de registro em `-e` | Resolvido: o token de 1 hora some e o JIT vai por stdin. A ressalva é a do A11. | Já. |

O v1 continua instalado: `~/runner-metricas/runner-subir.sh:18` tem `--privileged`, `:24` tem `DOCKER_HOST=tcp://127.0.0.1:2375` e `:26` registra com `config.sh` sem `--ephemeral` (sonda S7). Por isso A1 a A3 seguem bloqueantes **contra o script instalado**, e a recomendação de parar os 6 contêineres do v1 continua de pé.

### Pergunta 2: kernel compartilhado (opção sem Docker)
- **Pelo desenho, o job não chega à VM, ao token do `gh`, ao `~/.ssh` nem aos `.env`.** Nenhum caminho do host é montado. O usuário do job é o uid 10001, que não é o dono (uid 1000), e os arquivos do dono não existem no sistema de arquivos do contêiner. Sem capacidades e com `no-new-privileges`, um binário setuid esquecido na imagem não dá root.
- **O que sobra é escape por falha do kernel** (o 6.6.87.2 do WSL, compartilhado). O seccomp padrão do Docker reduz bastante essa superfície: sem `CAP_SYS_ADMIN`, ele bloqueia criar user namespace, `bpf`, `keyctl`, `perf_event_open` e montagem, que são os vetores mais comuns de escalada local. Os controles que mantêm o risco baixo são três:
  - nunca acrescentar `--security-opt seccomp=unconfined`, `--privileged` ou `--cap-add` para "fazer o Chromium funcionar". O Playwright já desliga o sandbox do Chromium por padrão, então nada disso é necessário;
  - manter o kernel do WSL atualizado (`wsl --update`, no Windows, pelo dono);
  - a sonda provar o estado de fato, não só o desenho (A13).
- **Classificação:** risco residual baixo e aceitável para CI de um repositório privado, em que só o dono, o bot e o Dependabot empurram código. O isolamento mais forte continua sendo a VM Hyper-V (opção d). Não exijo agora.

### Pergunta 3: JIT por stdin e `ACTIONS_RUNNER_INPUT_JITCONFIG`
- **A variável fica legível pelo job.** O `entrypoint.sh` exporta a variável e faz `exec /home/runner/run.sh` (`107-runner-v2.md:167-169`). O `environ` inicial do processo que nasce do `exec` contém o valor, e o `/proc/<pid>/environ` mostra esse bloco pelo resto da vida do processo (sonda S6). Pelo `run.sh` público da actions/runner, o `run.sh` e o `run-helper.sh` são bash que chamam o próximo sem `exec` e ficam vivos durante o job, e o `Runner.Listener` também nasce com a variável. Mesmo que o runner apague a variável da própria memória ao ler, o bloco em `/proc` não muda. Todos esses processos são do uid 10001, o mesmo dos passos do job. O Yama (`ptrace_scope=1`) não protege `environ`, porque essa leitura não exige anexar ao processo.
- **Impacto: baixo.** A configuração JIT vale para um runner e um job, e esse job já é o do atacante. O runner é removido do GitHub ao terminar. Ler o valor não dá job de outra branch, não dá o portão de `homolog` e não sobrevive ao contêiner. A afirmação do desenho (`:47`, "nunca em `docker inspect`" está certa, "nunca em /proc" não) precisa ser corrigida no texto (A11).
- **A prova proposta não prova nada (A10).** O passo `tr '\0' '\n' </proc/*/environ 2>/dev/null | grep -c JITCONFIG` (`:49`) falha no bash com "ambiguous redirect" (glob em redirecionamento com vários arquivos). O `tr` não roda e o `grep -c` imprime `0` sempre (sonda S5). Do mesmo modo, a checagem da sonda (`:183`) olha só o `env` do próprio processo, que nem recebe JIT no modo `sonda`. Prova correta, num passo de um job real no runner:
  `for f in /proc/[0-9]*/environ; do tr '\0' '\n' <"$f" 2>/dev/null; done | grep -c '^ACTIONS_RUNNER_INPUT_JITCONFIG='`
  Com o entrypoint atual, o resultado esperado é maior que 0. Aceito esse resultado como risco residual (impacto acima), desde que registrado no desenho. A saída "arquivo em `tmpfs` apagado antes do `exec`" (`:49`) não resolve, pelo mesmo motivo: o job tem o mesmo uid do runner. Não vale o esforço.

### Pergunta 4: rede
- **O bloqueio cobre o essencial.** Ficam bloqueados: as faixas privadas, link-local (inclui metadados de nuvem), CGNAT, multicast e o próprio host. A cadeia `INPUT` derruba tudo da sub-rede, salvo DNS ao resolver, e por isso alcança os serviços do WSL e as portas publicadas em `127.0.0.1`. Porta publicada em `0.0.0.0` passa pelo DNAT e cai no `DOCKER-USER` com destino 172.x, que é derrubado. O resolver hoje é `10.255.255.254` (DNS tunneling do WSL), um endereço local do WSL. A liberação na `METRICAS-CI-IN` cobre esse caso, mas o funcionamento só se prova rodando (o `github.com` da sonda testa isso). IPv6: não há `/etc/docker/daemon.json` (sonda S8), então o Docker não liga IPv6 na rede `metricas-ci` e a rede é criada sem `--ipv6`. Está certo.
- **Depois do boot do WSL:** as regras do `iptables` e a marca `/run/metricas-ci.ok` somem juntas (`/run` é tmpfs), e as vagas, que são processos `nohup` e contêineres `--rm`, também morrem. Nada sobe sozinho, e o `runner-subir.sh` recusa subir sem a marca (`:244`). Esse caso está coberto.
- **O caso que não está coberto (A12):** as regras somem **sem o boot**, por exemplo num `iptables -F`, num firewall recarregado ou no Docker reiniciado em outro modo de `iptables` (legacy ou nft). Nesses casos a marca continua lá. Além disso, o laço da vaga confere a marca só na partida do script, não a cada job, e a marca só diz que o script rodou um dia, não que as regras existem. O resultado é um job com acesso à rede local e corporativa sem nenhum aviso. Correção mínima: o `entrypoint.sh`, antes do `run.sh`, testa 2 alvos com `curl -m 2` (o gateway na porta 22 e `10.0.0.1:80`) e sai com erro se algum não der timeout. O custo é de cerca de 4 s por job. O laço da vaga (`:264`) passa a conferir a marca a cada volta.
- **Faixas que faltam (A14):** `0.0.0.0/8`, `198.18.0.0/15` e `240.0.0.0/4`. Além delas, rotas de VPN corporativa para endereços públicos, se houver, passam pelo filtro. O dono confere com `ip route` no WSL e `route print` no Windows, com a VPN ligada, e acrescenta essas faixas ao `BLOQ` (`:209`).

### Pergunta 5: jobs em `ubuntu-latest` sem cota e checks exigidos
- Sem cota, o `imagem` e o `homolog-aprovada` não começam, e os merges que os exigem travam. Isso é disponibilidade (devops-engineer e tech-lead), sem efeito direto de segurança.
- **Efeito de segurança indireto:** a pressão para destravar. Destravar não pode virar merge de administrador, check exigido removido ou `homolog-aprovada` marcado à mão. Isso afrouxa a proteção da `main` e vira decisão do dono (`R-CONFORMIDADE`, `R-DECISAO`, `R-MAIN`).
- **Mover o `homolog-aprovada` ao runner** (proposta do devops, `107-runner-v2.md:87`): com o v2 aplicado e provado, um job de branch não toca o contêiner de outro job. A integridade do check que libera a `main` passa a depender só do risco residual do kernel compartilhado (pergunta 2). Não tenho objeção técnica, mas o movimento leva o check mais sensível do fluxo à máquina do dono, e por isso pede aceite do dono (A14).

### Para aprovar a troca de `runs-on`
1. O assistente aplica o v2 e preenche o `versoes.env`. O dono roda `sudo ./runner-rede.sh` e `./runner-subir.sh --sonda`, e a saída só tem linhas `ok:`, já com as checagens de A13.
2. A prova do JIT (A10) roda num job real, e a saída vai ao relatório. O valor esperado é maior que 0, e o risco já está aceito pelo impacto (A11).
3. Os v1 são parados e removidos: os 6 contêineres, o volume `metricas-dind-dados-N` e o `/tmp/metricas-runner-work-N`. Os runners `wsl-metricas-1` a `-3` saem do GitHub.
4. Eu revalido com essas saídas e com o digest do `versoes.env`. O parecer vira `aprovado` num commit novo e a troca de `runs-on` entra em `melhoria/*`.

## Decisão: multicast na sonda do v2 (E1.20, 2026-11-18)

Lidos: `~/pedidos-assistente/fila293-ASSISTENTE-sonda-v2.txt`, `~/.metricas-runner-prova/sonda-0209.txt` (26 `ok:` e a falha em `224.0.0.1:80`, rc 7, que puxa a linha "rede local acessivel"), `~/runner-metricas/runner-imagem/rede-teste.sh` e `~/runner-metricas/runner-rede.sh`. Sem `docker`, sem `sudo`, sem token nem `.env`. A única sonda (S9) rodou dentro da proteção do terminal, e nenhum pacote saiu da máquina.

**Decisão: B.** Tirar `224.0.0.1:80` da lista TCP de `rede-teste.sh:8` e provar o 224.0.0.0/4 pela regra, como já se faz com o 0.0.0.0/8. O rc 28 continua exigido para todos os outros alvos.

**Motivo:**
- **A leitura do assistente está certa: é falso positivo do teste, não buraco na rede.** O Linux recusa o `connect()` TCP para destino multicast antes de sair qualquer pacote: devolve `ENETUNREACH` e o curl sai com rc 7. Reproduzi isso no sandbox do terminal, que tem rede própria e nenhuma cadeia `METRICAS-CI` (S9): `224.0.0.1` e `239.1.1.1` dão errno 101 em 0,1 ms.
- **A não serve, porque o teste passaria mesmo sem a regra.** A recusa vem do kernel e não depende do iptables. Então "rc 7 em menos de 50 ms" acontece com o DROP de `runner-rede.sh:20` presente ou ausente. Um teste que nunca falha não prova nada e ainda dá a impressão de cobertura. Ele também é frágil no tempo: no S9 o curl levou 10 a 25 ms só para partir e falhar, perto do limite de 50 ms numa estação carregada. Um estouro ali pararia os runners sem motivo.
- **O risco real do multicast é UDP de ida** (mDNS, SSDP e outras descobertas), sem resposta que um curl veja. De dentro do contêiner, nenhum teste distingue "descartado pelo DROP" de "ninguém respondeu". A prova só pode ser pela regra.

**Prova pela regra (o que fecha):**
1. `runner-rede.sh:11` tem `224.0.0.0/4` no `BLOQ`, e `:20` o aplica como DROP na `METRICAS-CI`, o caminho de saída para outras redes. Já `:21` derruba na `METRICAS-CI-IN` tudo o que vem da sub-rede para o próprio host, salvo DNS, e isso cobre o multicast entregue ao WSL.
2. A sonda já prova a cada job que as duas cadeias estão vivas: `gw:22` cobre a `INPUT`, e `10.0.0.1:80` e as outras 6 faixas testadas cobrem a `DOCKER-USER`, todas com timeout. O `BLOQ` inteiro entra num só laço (`:20`). Com a cadeia viva e as outras faixas do mesmo laço derrubando, o 224/4 está lá, a menos que o script seja editado, e edição do script passa por esta revisão.
3. **Complemento (recomendado; o devops-engineer escreve e o dono roda):**
   - em `runner-rede.sh`, antes do `touch` de `:24`, conferir cada faixa com `iptables -C METRICAS-CI -d "$r" -j DROP` para todo `r` do `BLOQ`, inclusive o `BLOQ_EXTRA`, e sair com erro se faltar alguma. Assim a marca só nasce com todas as regras no lugar;
   - a nota de `rede-teste.sh:8` passa a dizer: "0.0.0.0/8 e 224.0.0.0/4 só por regra: o kernel recusa TCP para multicast (ENETUNREACH, rc 7) sem sair pacote; ver docs/security/107-runner-proprio.md".

**O que não muda:** os outros 25 `ok:` da sonda das 02:09 continuam valendo. O parecer continua `reprovado` até os passos de "Para aprovar a troca de `runs-on`". Com o ajuste, a imagem é reconstruída e a sonda nova, só com linhas `ok:`, vai à reconferência, junto com a prova do JIT (A10) e o link do run.

## Achados
- A1 (bloqueante) ~/runner-metricas/runner-subir.sh:18 · dind com --privileged e API sem restrição para o job: código de qualquer branch, ou dependência chamada nos testes, vira root na VM do WSL e lê o token do gh, ~/.ssh, .env e cofre. v2 resolve no papel; fecha com o v2 aplicado e a sonda passando.
- A2 (bloqueante) ~/runner-metricas/runner-subir.sh:26 · Runner não efêmero: o job lê .credentials e .credentials_rsaparams, sequestra o runner e forja o portão; imagens, volumes e processos sobram entre jobs. v2 (JIT por job, --rm) resolve no papel; fecha com o v2 aplicado.
- A3 (bloqueante) ~/runner-metricas/runner-subir.sh:20 · dockerd do dind escuta 0.0.0.0:2375 sem TLS na bridge padrão: o job de um runner controla o Docker dos outros dois. v2 (sem dockerd, enable_icc=false) resolve no papel; fecha com o v2 aplicado e o v1 removido.
- A4 (recomendado) ~/runner-metricas/runner-subir.sh:23 · Sem --memory, --cpus e --pids-limit: um job em laço trava a estação do dono. Resolvido no v2 (107-runner-v2.md:242).
- A5 (recomendado) ~/runner-metricas/runner-subir.sh:16 · Diretório de trabalho do host com chmod 777 em /tmp. Resolvido no v2: sem diretório no host.
- A6 (recomendado) ~/runner-metricas/runner-subir.sh:24 · Job alcança a rede local e corporativa pela NAT do WSL. Resolvido no v2 (rede metricas-ci e runner-rede.sh), com as ressalvas de A12 e A14.
- A7 (recomendado) .github/workflows/ci.yml:297 · Imagens por tag (gitleaks:latest, dind, actions-runner). No v2, o versoes.env aborta com RESOLVER e o gitleaks vira binário com sha256; fecha com os valores preenchidos.
- A8 (recomendado) .github/workflows/restauracao.yml:46 · Contêiner pgci não removido. No v2, o restauracao.yml deixa de usar Docker (107-runner-v2.md:76); fecha com o workflow ajustado.
- A9 (recomendado) ~/runner-metricas/runner-subir.sh:25 · Token de registro por -e, visível em docker inspect e /proc/1/environ. Resolvido no v2: JIT por stdin, com a ressalva de A11.
- A10 (recomendado) docs/devops/107-runner-v2.md:49 · A prova do JIT usa </proc/*/environ: o bash recusa (ambiguous redirect) e grep -c dá 0 sempre (S5). A sonda (:183) só olha o próprio env. Usar o laço por /proc/[0-9]*/environ num job real.
- A11 (recomendado) docs/devops/107-runner-v2.md:167 · O JIT exportado antes do exec fica no /proc/<pid>/environ do run.sh, run-helper.sh e Listener, que têm o uid do job (S6). Impacto baixo (vale só para o job atual). Corrigir a afirmação em :47 e registrar o risco residual.
- A12 (recomendado) docs/devops/107-runner-v2.md:244 · A marca /run/metricas-ci.ok não prova que as regras existem: iptables -F ou firewall recarregado deixa a marca e libera a rede local, e o laço só confere na partida. Entrypoint testa gateway:22 e 10.0.0.1 com timeout antes do run.sh.
- A13 (recomendado) docs/devops/107-runner-v2.md:303 · A sonda diz provar "sem caps", mas não confere. Acrescentar em /proc/self/status: CapEff e CapBnd zerados, NoNewPrivs 1 e Seccomp 2; falhar se o contêiner tiver seccomp unconfined.
- A14 (recomendado) docs/devops/107-runner-v2.md:209 · BLOQ sem 0.0.0.0/8, 198.18.0.0/15 e 240.0.0.0/4 e sem rotas de VPN para endereços públicos (o dono confere com ip route e route print). Mover homolog-aprovada ao runner (:87) só com aceite do dono.
- A15 (recomendado) ~/runner-metricas/runner-imagem/rede-teste.sh:8 · 224.0.0.1:80 na lista TCP dá rc 7 sempre (o kernel recusa TCP a multicast, S9), com ou sem a regra: falso positivo. Opção B: tirar o alvo e provar 224/4 pela regra; runner-rede.sh confere o BLOQ com iptables -C antes do touch.

## Sondas
- S1 · stat -c '%A %U %n' ~/.config/gh/hosts.yml ~/.ssh · espera: só o dono · obtido: -rw------- e drwx------ do dono (protege de outro usuário, não de root via A1)
- S2 · ls -ld /tmp/metricas-runner-work-1 · espera: drwx------ · obtido: drwxrwxrwx (A5)
- S3 · grep -n pull_request_target .github/workflows/*.yml · espera: nada · obtido: nada
- S4 · grep -n 'secrets\.' .github/workflows/*.yml · espera: nada · obtido: nada
- S5 · X_JITCONFIG_TESTE=1 bash -c 'sleep 5 & tr "\0" "\n" </proc/*/environ 2>/dev/null | grep -c JITCONFIG' e o mesmo com o laço for f in /proc/[0-9]*/environ · espera: as duas formas acham a variável · obtido: 0 (ambiguous redirect) contra 4 no laço (A10)
- S6 · bash -c 'export X_RUNNER_INPUT_JITCONFIG=v; exec bash -c "sleep 3"' & e grep no /proc/$!/environ · espera: 0 se o exec limpasse · obtido: 1, a variável exportada fica no environ do processo nascido do exec (A11)
- S7 · grep -n -E 'privileged|2375' ~/runner-metricas/runner-subir.sh · espera: nada (v2 aplicado) · obtido: :18 --privileged e :24 DOCKER_HOST=tcp://127.0.0.1:2375, v1 ainda instalado (A1 a A3)
- S8 · cat /etc/docker/daemon.json · espera: sem ipv6 ligado · obtido: arquivo não existe (padrão do Docker, IPv6 desligado)
- S9 · python3 -I com socket.connect(("224.0.0.1",80)) e ("239.1.1.1",80), e curl --noproxy '*' -m 3 nos mesmos, no sandbox do terminal sem cadeia METRICAS-CI · espera: timeout se a recusa dependesse do iptables · obtido: errno 101 ENETUNREACH em 0,1 ms e curl rc 7 em 10 a 25 ms, sem regra nenhuma (A15)

## Riscos aceitos e ferramentas
- Nenhum risco aceito pelo dono. `riscos-aceitos` depende do aceite do dono com `commit:` igual a este parecer, pedido pelo Jarvis (`R-SEGURANCA`, `R-DECISAO`). Na revalidação, eu classifico como residual baixo, sem exigir aceite formal, o kernel compartilhado (pergunta 2) e o JIT legível pelo próprio job (A11). Mover o `homolog-aprovada` ao runner pede aceite do dono (A14).
- Lacunas, sem instalar nada: `zizmor`, `actionlint`, `shellcheck` e `trivy` não foram rodados por mim. A configuração de fork e de Actions do repositório, a versão do Docker da máquina e a modalidade de `iptables` (legacy ou nft) não foram lidas, porque exigiriam o token, o `docker` ou `sudo`. Ficam para o dono conferir e para a sonda provar. O comportamento do `run.sh` da actions/runner foi lido do fonte público, não da imagem fixada: conferir na imagem do `versoes.env`.
