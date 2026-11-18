---
tipo: revisao-seguranca
contrato: 1
pedido: 107-ci-sem-gasto
branch: docs/jarvis-2026-10-23
commit: 31da64dadf9d265758e50a8d4b91c1bfdf439990
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: runner próprio do GitHub Actions sem custo (pedido 107; E7.610 e E7.615 do 105)

Propósito: dizer ao dono se os 3 runners próprios montados em `~/runner-metricas` (`wsl-metricas-1` a `wsl-metricas-3`, rótulos `self-hosted, Linux, X64, metricas`) podem receber os jobs do CI, e o que mudar antes da troca de `runs-on`. Público: dono, devops-engineer, tech-lead, Jarvis.

Revisão estática, toda dentro da proteção do terminal. Lidos: `~/runner-metricas/runner-subir.sh`, `~/runner-metricas/runner-imagem/Dockerfile` e os 4 workflows em `.github/workflows/` no commit acima. Nenhum `docker` foi rodado, nenhum runner foi tocado, nenhum `.env` nem token foi aberto (só nome, tipo e permissão por `stat`).

## Gatilhos
CI e execução de código não revisado na máquina do dono, credenciais (token do `gh` do dono, credenciais do runner, `.env`, cofre), cadeia de suprimentos (dependências executadas nos testes), isolamento da proteção do terminal (ordem do dono: tudo dentro da proteção) (`R-SEGURANCA`, `R-MAIN`).

## Resumo
**#555, volta ao `ubuntu-latest` (2026-11-18, E1.27): aprovado, pode mesclar.** Head `77124030`: todo o `.github/` e o `artefatos.test.ts` são idênticos ao estado `acb62951`, já aprovado. Permissões, gatilhos, segredos e ações fixadas por SHA ficam iguais. O A17 fecha só quando os runners saírem do GitHub (passo 3 do plano), não com o merge. Detalhe na seção "Parecer do #555 (E1.27)".

**Repositório público (2026-11-18, E1.25): recomendo voltar o CI ao `ubuntu-latest` e desligar as vagas.** O `aprovado` abaixo partia de um repositório privado, em que só o dono, o bot e o Dependabot empurram código. Com o repositório público, qualquer conta do GitHub abre PR de fork. O `ci.yml` roda em `pull_request` nas vagas próprias, e o próprio PR pode reescrever o workflow. A aprovação de colaborador externo é a única barreira, e ela é um clique humano. O motivo do runner próprio era o custo, e esse motivo some: em repositório público, o `ubuntu-latest` é grátis. Manter as vagas com o repositório público pede aceite do dono (A17). Detalhe na seção "Repositório público: fork e vagas próprias (E1.25)".

**Delta do #551 (2026-11-18, E1.23): o aprovado vale no head novo.** O `6b4c9b32` (sobre o `3bd8fcc7`) só acrescenta `--workers=3` ao e2e e troca as aspas de uma string num teste. Não toca `runs-on`, permissões, segredos nem gatilhos. Detalhe na seção "Delta do #551 no head novo (E1.23)".

**Reconferência (2026-11-18, E1.21): aprovado.** O v2 está aplicado e o v1 foi removido. A sonda só deu `ok:`, com as checagens de A13. A prova do JIT (A10) rodou num job real e contou 3. A opção B está cumprida. O incidente das vagas não muda nada de segurança. Do lado do runner, o #551 pode mesclar com o CI verde do run novo. Ficam 3 recomendados em aberto (A14, A15 e A16), que não bloqueiam. Detalhe na seção "Reconferência do runner v2 (E1.21)".

**Primeira rodada (2026-11-17): reprovado.** O desenho tem boas decisões (nada de `/home`, `~/.ssh` nem o socket do Docker da máquina montados; Postgres do job dentro do dind; token de registro não impresso; actions fixadas por SHA; nenhum `pull_request_target`; nenhum segredo de repositório nos jobs). Mas o contêiner `metricas-dind-N` roda `--privileged` e o job controla esse Docker sem restrição. Na prática, **qualquer código que roda no job vira root na VM do WSL do dono**, fora da proteção do terminal. Esse código pode ser o de qualquer branch, inclusive as dos agentes, ou o de uma dependência maliciosa chamada pelos testes. A troca de `runs-on` para `[self-hosted, metricas]` **não pode entrar** antes de A1 a A3 resolvidos ou de um aceite do dono (`riscos-aceitos`, `R-DECISAO`).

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

## Reconferência do runner v2 (E1.21, 2026-11-18)

Lidos: `~/pedidos-assistente/fila296-ASSISTENTE-sonda-prova-k416.txt` (parte fila294 e INCIDENTE), `~/.metricas-runner-prova/sonda.txt`, `~/.metricas-runner-prova/prova.log`, `~/runner-metricas/runner-imagem/rede-teste.sh` e o commit `0eca83a6` (`docs/devops/107-runner-v2.md`). Para conferir o que esses textos citam, li também os outros arquivos de `~/runner-metricas/` (estado de 02:18), o relato `fila281-ASSISTENTE-v1-removido.txt` e os logs das vagas, destes só contagens (S12). Não rodei `docker` nem `sudo`. Não li token nem `.env`.

### Os 4 passos de "Para aprovar a troca de `runs-on`"
| Passo | Situação | Evidência |
|---|---|---|
| 1. v2 aplicado, `versoes.env` preenchido, sonda só `ok:` com A13 | **Cumprido** | `sonda.txt`: 25 linhas `ok:`, nenhuma `FALHA`, rc 0. Inclui `CapEff`/`CapBnd` zerados, `NoNewPrivs=1`, `Seccomp=2`, memória 4 GiB, pids 2048 e 9 alvos com timeout. `runner-subir.sh` não tem mais `privileged` nem `2375` (S10). |
| 2. Prova do JIT (A10) num job real | **Cumprido** | `prova.log`, run 44243488758: o passo usa o laço por `/proc/[0-9]*/environ`, sem `continue-on-error`, e conta **3**. São os 3 processos previstos em A11 (`run.sh`, `run-helper.sh` e `Runner.Listener`). O mesmo job deu `id -u` 10001, sem docker, `rede-teste.sh amplo` com 9 timeouts e Postgres em `127.0.0.1:5432`. O runner se chama `wsl-metricas-3-<ts>`, um nome de JIT. O `GITHUB_TOKEN` só tem leitura. |
| 3. v1 removido | **Cumprido, pelo relato** | O `fila281` lista 6 contêineres, 4 volumes, 2 imagens e os runners 22 a 24 removidos do GitHub, com 0 runners no repositório. Confirmei o que dá para ver sem docker e sem token: nenhum `/tmp/metricas-runner-work-*` (S11) e os scripts do v1 fora de uso em `~/runner-metricas-v1-desativado`. Contêineres, volumes e o registro no GitHub valem pelo relato. |
| 4. Digest do `versoes.env` | **Cumprido, com uma lacuna** | `versoes.env:3` fixa `actions-runner:2.338.2@sha256:6d0b…1300`, e `:5-6` fixam o gitleaks 8.30.1 com sha256, conferido no build por `sha256sum -c` (`Dockerfile:21-23`). A base do Playwright também está fixada por digest (`Dockerfile:4`). Não conferi o digest contra o registro, porque isso pede rede ou docker. Fixado, ele impede que a base seja trocada sem aviso. |

**A12 e A13, de fato:** `entrypoint.sh:7` testa a rede antes de ler o JIT. `runner-subir.sh:39` confere a marca e a rede a cada volta da vaga, antes de gerar o JIT. `sonda.sh:16-20` lê o `/proc/self/status`. Os logs das vagas não têm nenhum "rede sem regras" nem "job recusado", e o JIT aparece mascarado (`'***'`, S12).

**Desvio do `COPY` no Dockerfile** (`Dockerfile:29-30`, no lugar do `COPY --chmod` do doc): os scripts de `/opt` ficam com dono root e modo 0755, e o job não os altera. O `/home/runner`, que é do uid 10001 (`:27`), o job altera, mas só no próprio contêiner, que é `--rm`. Sem efeito.

### Opção B
**Cumprida.** `rede-teste.sh:5-8` não tem mais o `224.0.0.1`, e a nota de `:10-12` diz o que foi pedido. A sonda e o job de prova só deram `ok:`. Os itens 1 e 2 da "prova pela regra" continuam valendo (`runner-rede.sh:11`, `:20` e `:21`).

O complemento A15 está escrito e certo em `runner-rede.sh:24-31`: confere cada faixa do `BLOQ` e do `BLOQ_EXTRA`, o DROP da `METRICAS-CI-IN` e os dois ganchos, e sem eles não cria a marca. Mas **não rodou**: a marca atual nasceu sem essa conferência. Não bloqueia, porque os 9 timeouts provam as duas cadeias vivas. Fica como recomendado em aberto, para a próxima vez que o dono rodar `sudo ./runner-rede.sh`.

### Incidente das vagas (02:26)
- **A morte das vagas não tem efeito de segurança.** Os contêineres eram `--rm` e sumiram. O JIT é de uso único e nunca foi gravado em disco (`runner-subir.sh:28-47`); nos logs ele aparece mascarado. Os 3 runners órfãos (offline e busy) não podem ser retomados por ninguém, porque a credencial morreu com o contêiner. O GitHub os descarta.
- **A troca de `nohup` para tmux não muda nada.** Ela troca só o pai dos laços. Os controles valem a cada volta e a cada job (marca, `rede-teste.sh`, JIT novo, `--rm`), não na partida. Uma vaga que reinicia passa pelos mesmos testes. Recomendado ao devops-engineer: o doc e o `runner-subir.sh:58` ainda dizem `nohup`, e devem passar a dizer tmux, para o dono não reabrir as vagas do jeito que morre.
- **Os jobs do #551 começaram antes da reconferência.** É desvio de ordem do passo 4, sem efeito de segurança. Eles rodaram depois da sonda (02:19) e da prova (05:23 UTC, 02:23 local), no mesmo estado que esta reconferência aprova, com o código do próprio PR. Não reabre nada e não é preciso parar as vagas. Para a próxima mudança de runner: as vagas sobem só para o job de prova até a reconferência.
- **Achado novo, recomendado (A16):** `runner-rede.sh:12` esvazia `METRICAS-CI` e `METRICAS-CI-IN` com `iptables -F` e as remonta, mas os ganchos continuam apontando para elas. Se houver vaga no ar, um job em andamento fica sem DROP nesse intervalo e alcança a rede local. Isso acontece justamente na próxima execução, para rodar A15. O `para-o-dono-de-manha.md` já manda parar os runners antes. Correção mínima: o script recusar rodar enquanto houver contêiner com `label=metricas-runner=1` no ar. Dono: devops-engineer escreve, o dono roda.

### O #551 pode mesclar com o CI verde?
**Do lado do runner, sim**, com o CI verde do run novo. Os jobs interrompidos às 02:26 não contam. Esta reconferência não substitui os portões próprios do #551: o review do tech-lead e os pareceres de devops e de segurança do `runs-on` (E1.13 a E1.19). Continuam valendo dois pontos: o `homolog-aprovada` fica em `ubuntu-latest`, salvo aceite do dono (A14), e nenhum `--privileged`, `--cap-add` ou `seccomp=unconfined` entra para destravar job (pergunta 2).

## Delta do #551 no head novo (E1.23, 2026-11-18)

Lido: `git show 6b4c9b32a9d6f83b7c97af13477ad9543048d467` (`ci/107-runs-on-proprio`, fila299), cujo pai é o `3bd8fcc7405323d9645954a20646d3520e350a47`. O `git diff 3bd8fcc7 6b4c9b32 --stat` dá 3 arquivos, com 3 linhas trocadas por 3. Só leitura, sem docker, sem token e sem `.env`.

| Linha | O que muda | Efeito de segurança |
|---|---|---|
| `.github/workflows/ci.yml:221` | `--workers=3` ao fim do `test:chromium --shard=${{ matrix.parte }}/2` | Nenhum. A expressão já existia e vem de `matrix.parte: [1, 2]` (`ci.yml:205`), um valor fixo que não aceita entrada externa. Limitar os workers reduz o uso de memória dentro do teto de 4 GiB da vaga (A4) e não afrouxa nada. |
| `.github/workflows/homolog.yml:142` | o mesmo, no `e2e-parte` de homolog (`matrix.parte: [1, 2]`, `:129`) | Nenhum, pelo mesmo motivo. |
| `tools/homolog/src/artefatos.test.ts:141` | aspas do prettier na string esperada | Nenhum. A string comparada é a mesma, e o teste continua exigindo o mesmo trecho do `homolog.yml`. |

**Respostas:** o delta **não muda** `runs-on`, `permissions:`, segredos (`secrets.`) nem gatilhos (`on:` e `if:`). Também não muda ações, SHAs, imagens nem o runner. O único caminho que uma flag nova na linha de `run:` poderia abrir seria injeção pela expressão, e ele não existe aqui, porque o valor vem da matriz fixa.

**O parecer aprovado vale no head novo:** sim, sem achado novo e sem mudar o estado de A1 a A16. Como antes, isso não substitui o CI verde do run novo nem os portões do tech-lead e do devops (E1.22). Continuam valendo o `homolog-aprovada` em `ubuntu-latest` (A14) e a proibição de `--privileged`, `--cap-add` e `seccomp=unconfined`. Recomendação ao devops, sem bloquear: se o OOM (rc 137) voltar, a correção é baixar os workers ou dividir em mais partes, nunca soltar o limite de memória da vaga.

## Repositório público: fork e vagas próprias (E1.25, 2026-11-18)

Lidos: os workflows na `origin/develop` local (`269f105f`, de 07:54 de hoje; o `git fetch` foi recusado pela proteção do terminal, então mudança no remoto depois disso não foi vista), este parecer e `docs/devops/107-runner-v2.md`. Só leitura. Sem docker, sem token, sem `.env` e sem consulta ao GitHub.

### O que muda com o repositório público
- **Quem dispara passa a ser qualquer conta do GitHub.** O `ci.yml` roda em `pull_request` sem filtro de branch nem de origem (`ci.yml:5`). Dos 11 jobs, 10 vão para `[self-hosted, metricas]` (`ci.yml:24`, `:41`, `:85`, `:121`, `:152`, `:181`, `:200`, `:236`, `:252`, `:282`); só o `imagem` usa `ubuntu-latest` (`:171`). Um PR de fork chega às vagas da estação do dono.
- **O PR de fork escolhe o que roda.** No evento `pull_request`, o GitHub usa o workflow do próprio PR (o merge do fork com a base). Então o atacante troca os passos, o `runs-on` e o `if:` do `ci.yml` no próprio PR. Nenhuma guarda escrita no workflow segura isso, nem um `if: ... head.repo.fork` nem um `runs-on` que mande fork para o `ubuntu-latest`. O atacante nem precisa mexer no workflow: um `postinstall` numa dependência trocada no `pnpm-lock.yaml`, ou um teste novo, já roda no `pnpm install` e nos testes.
- **Não há grupo de runner.** Repositório pessoal não tem grupo de runner nem lista de workflows ou branches autorizados (pergunta 3). Toda vaga registrada aceita qualquer job do repositório que peça `self-hosted, metricas`.
- **`pull_request_target` hoje não existe** (sonda S14). Se alguém o acrescentar, o job roda com o token de escrita da base e no contexto da base. Com checkout do código do PR, numa vaga própria, isso dá ao fork escrita no repositório a partir da estação do dono. A regra continua: nenhum `pull_request_target`, e nenhum `workflow_run` que faça checkout do código do PR. O `homolog-reavalia.yml` (`workflow_run`, `actions: write`) está certo: roda em `ubuntu-latest`, não faz checkout e só age em evento `push` da `homolog`, que fork não dispara.
- **O que o fork não alcança:** `push`, `schedule` e `workflow_dispatch` (o `homolog.yml` e o `restauracao.yml` inteiros) são só de quem tem escrita. O `homolog-aprovada.yml` roda em `ubuntu-latest` e faz checkout da base (`homolog-aprovada.yml:22`). No PR de fork, o `GITHUB_TOKEN` só lê, e o repositório não tem segredo (S4, S14).

### As defesas atuais bastam?
**Contra o que já foi provado, sim. Contra o que fica, não para um repositório aberto ao mundo.** O que o v2 garante (E1.21) continua valendo:
- JIT efêmero e `--rm`: o job do fork não persiste nem herda credencial de outro job (A2, A11);
- `--cap-drop ALL`, `no-new-privileges`, seccomp padrão e uid 10001, sem montagem do host: o job não lê o token do `gh`, o `~/.ssh` nem os `.env` do dono (A1, pergunta 2);
- rede `metricas-ci`: sem acesso à rede local, à corporativa nem ao próprio host (A6, A12 a A16);
- nenhum segredo no job: o fork não leva nada do repositório, que já é público.

O que sobra, com um caminho realista de ataque:
1. **Escape pelo kernel compartilhado** (pergunta 2). No repositório privado, o risco era baixo porque o atacante precisava já empurrar código. Agora é qualquer pessoa, a qualquer hora, e varrer repositórios públicos com runner próprio é técnica conhecida e automatizada. Uma falha local do kernel 6.6 do WSL, ainda não corrigida pelo `wsl --update`, leva da vaga à VM do dono: token do `gh` (administrador do repositório), `~/.ssh`, `.env` com as credenciais do BusinessMap, do Acelerato e do PostgreSQL, banco com dados de pessoa e, pela interop, o Windows. Probabilidade baixa, impacto crítico.
2. **Abuso da saída para a internet a partir da rede do dono.** A vaga sai para a internet pelo IP da estação, que é o IP corporativo quando o dono está na empresa ou na VPN. Um fork usa isso para mineração (contida pelo teto de CPU e memória e pelo `timeout-minutes`), para varredura ou ataque a terceiros, ou como proxy. A conta e o endereço que aparecem são os do dono e da empresa. Também ficam as rotas de VPN para endereço público que o `BLOQ_EXTRA` ainda não cobre (A14).
3. **Disponibilidade:** forks em série ocupam as 3 vagas e a CPU da estação, junto com as sessões dos agentes e o homolog local.

**A aprovação obrigatória ajuda, mas não basta sozinha.** Com "Require approval for all external contributors", nenhum job de fork roda sem o clique de quem tem escrita, e isso fecha o caminho automático. Mas a aprovação é um controle humano sobre um diff que pode trocar o workflow, o lockfile e os testes, e um `postinstall` escondido numa dependência é difícil de ver na revisão. O padrão do GitHub é mais fraco: só pede aprovação a quem contribui pela primeira vez, ou só a contas novas. Quem teve um PR aceito antes, ou tem conta antiga, roda direto. Por isso a própria documentação do GitHub recomenda não usar runner próprio em repositório público.

### Recomendação: voltar ao `ubuntu-latest` e desligar as vagas
**Motivo:** o runner próprio existe por um motivo só, não gastar dinheiro (decisão do dono de 2026-11-17 21:02). Em repositório público, o runner padrão do GitHub é grátis e sem limite de minutos. Os riscos 1 a 3 continuam, e o ganho que os justificava acabou. No `ubuntu-latest`, o código do fork roda numa VM descartável do GitHub, sem nenhuma ligação com a estação, a rede ou a conta do dono.

Como fazer (o devops-engineer escreve, em `melhoria/*`, com review, QA e o rótulo do dono no arquivo protegido; o dono envia, porque o token do bot não tem o escopo `workflow`):
1. Trocar `runs-on: [self-hosted, metricas]` por `ubuntu-latest` no `ci.yml`, no `homolog.yml` e no `restauracao.yml`. Os ajustes do v2 (`107-runner-v2.md`: sem `services` nem `container:`, gitleaks como binário) param de valer. O devops decide o que volta (o Postgres como `services`, a imagem do Playwright, o gitleaks com versão e digest fixados), sem `pull_request_target`, com as ações fixadas por SHA e `permissions:` mínimas.
2. Depois do merge, o dono para as vagas (`runner-parar.sh`) e confere que a lista de runners do repositório ficou vazia. Sem vaga registrada, um PR de fork que peça `self-hosted` só fica na fila e expira, sem rodar nada.
3. Os scripts do v2 e este parecer ficam guardados. Se o repositório voltar a ser privado, o runner volta com o `aprovado` da E1.21, sem refazer nada.
4. **Até o merge**, as vagas continuam recebendo PR de fork. Para fechar já: o dono liga a aprovação para todos os colaboradores externos (abaixo) **hoje**, ou para as vagas e aceita o CI parado até o merge.

**Se o dono preferir manter as vagas**, é risco aceito, gravado por ele em `docs/security/aceites/` (A17, `R-DECISAO`), com estas condições mínimas: aprovação para todos os colaboradores externos ligada; nunca aprovar job de fork que mexa em `.github/`, `pnpm-lock.yaml`, `package.json`, scripts ou testes sem ler o diff inteiro; A14 e A16 fechados; `wsl --update` em dia; e as vagas só no ar quando o dono está fora da VPN corporativa.

### O que o dono confere no GitHub (Settings)
Não li nada disso daqui, porque pede o token. O dono confere com o navegador:
- **Actions > General > "Approval for running fork pull request workflows from contributors":** "Require approval for all external contributors". Vale mesmo depois de voltar ao `ubuntu-latest`, porque segura o abuso da cota e de execução pelo nome do repositório.
- **Actions > General > "Actions permissions":** permitir só ações do GitHub e as escolhidas, e ligar a exigência de ação fixada por SHA completo, se a opção aparecer.
- **Actions > General > "Workflow permissions":** "Read repository contents and packages permissions" (só leitura) e "Allow GitHub Actions to create and approve pull requests" desligado.
- **Actions > Runners:** depois da volta ao `ubuntu-latest`, nenhum runner listado. Com as vagas mantidas, só nomes `wsl-metricas-N-<ts>` (JIT), nunca um runner fixo.
- **Secrets and variables > Actions:** nenhum segredo de repositório nem de ambiente (os workflows não usam nenhum, S4). Se houver algum antigo, apagar e rotacionar.
- **Branches (ou Rulesets):** `main`, `homolog` e `develop` protegidas como antes, com PR obrigatório, checks exigidos e sem envio forçado. Ver se "Do not allow bypassing" está ligado.
- **Code security:** ligar o secret scanning com "Push protection", os alertas do Dependabot e o "Private vulnerability reporting" (todos grátis em repositório público). Abrir a aba de alertas de secret scanning e ver se ela acusa algo no histórico.
- **Deploy keys e Webhooks:** ver se não há nada que o dono não reconheça.

**Histórico do git sem `.env`:** em todas as refs locais (4797 commits), os únicos arquivos `.env*` que já entraram no git são `.env.example`, `.env.homolog.example`, `server/.env.example` e `web/.env.example` (S13). O `.env` e o `server/.env` estão no `.gitignore` (`.gitignore:5`, `server/.gitignore:2`). Isso não prova que nenhum segredo entrou por outro arquivo, e o `gitleaks` não está no PATH do terminal. O dono roda, no terminal dele, `gitleaks git --redact` no clone (todas as refs) e lê a aba de secret scanning. Achado real é **rotação** da credencial (apikey do BusinessMap, token do Acelerato, senhas do PostgreSQL). Apagar do histórico não basta, porque o repositório já foi público e pode ter sido clonado. Vale o mesmo para os `.example`: o dono confere que só têm valores de exemplo (eu não os abro, porque a proteção do terminal nega `.env.*`).

## Parecer do #555 (E1.27, 2026-11-18)

Lidos: `origin/ci/107-volta-ubuntu-latest` no head `7712403073c6f7b00f7c6cb2f1ed0fe95c1a5358` (dois commits sobre `269f105f`: `050b1b9c` e `77124030`) e a seção "Parecer do #555 (E1.26)" de `docs/devops/107-runner-v2.md`. Só `git diff`, `git show`, `git grep` e `git log`. Sem docker, sem token, sem `.env`.

**Veredito: aprovado. O #555 pode mesclar.** Ele também precisa do CI verde do PR e dos portões do tech-lead e do devops (E1.26). É o caminho da E1.25 ("Recomendação", item 1).

- **Volta exata (S15):** `git diff --stat acb62951 77124030 -- .github tools/homolog/src/artefatos.test.ts` sai vazio. Todo o `.github/` (workflows e actions) e o teste são byte a byte os do estado anterior ao #551, que já estava aprovado. O que muda além disso é só `changelog.d/ci-107-volta-ubuntu-latest.md`, e o texto bate com o diff.
- **Permissões e gatilhos:** iguais ao `acb62951`. `contents: read` no topo (`ci.yml:14-15`) e `pull-requests: read` só nos jobs `rapida` e `filtro` (`ci.yml:25-27`, `:87-89`). Gatilhos `push`, `pull_request`, `schedule` e `workflow_dispatch` (`ci.yml:3-8`). Nenhum `pull_request_target` (S16).
- **Segredos:** nenhum `secrets.` em `.github/` (S16).
- **Ações fixadas por SHA:** as 47 linhas `uses:` de ação externa são todas `@<sha40>`. Só as 10 de ação local (`./.github/actions/...`) ficam sem SHA, como deve ser (S16). O Playwright entra em contêiner fixado por digest (`ci.yml:201`, `:257`; `homolog.yml:137`, `:189`).
- **`runs-on`:** só `ubuntu-latest` e `ubuntu-24.04`. Nenhum `self-hosted` (S16). Com isso, código de fork roda numa VM descartável do GitHub, sem ligação com a estação do dono.
- **O que volta junto, sem bloquear:** `postgres:17` por tag (`ci.yml:116`; `homolog.yml:97`, `:222`) e `zricethezav/gitleaks:latest` (`ci.yml:302`). O A7 volta a valer no CI. Em runner efêmero, sumiu o envenenamento entre jobs que motivava o A7. Sobra o risco comum de cadeia de suprimentos de uma tag, e o gitleaks é só informativo (`|| echo '::warning::'`, `ci.yml:303`). Recomendado ao devops, num pedido à parte: fixar as duas imagens por digest.

**Plano de desligar as vagas** (`107-runner-v2.md`, "Plano de desligar as vagas"): está certo, inclusive a ordem. Merge primeiro. Depois a conferência de que nada mais pede `self-hosted` (passo 1). Depois parar as vagas, remover os runners do GitHub e limpar a máquina (passos 2 a 4). Por último, a conferência visual (passo 6). Três pontos para o dono:
1. **O A17 só fecha no passo 3, não no merge.** No evento `pull_request`, o workflow vem do próprio PR. Mesmo com a `develop` limpa, um fork pode escrever `runs-on: [self-hosted, metricas]` e cair numa vaga que ainda esteja registrada. Até o passo 3, vale a aprovação para todos os colaboradores externos (seção E1.25). Se as vagas ficarem paradas entre o merge e o passo 3, sem nenhum runner registrado no GitHub, o risco já cai a zero.
2. **No passo 3, apagar todo runner listado, não só os `wsl-metricas-N`.** Depois conferir que a lista do passo 6 ficou vazia. O `gh` do dono, que registrava as vagas, não precisa de token novo, e não há token de registro guardado (JIT por stdin, A9). Se algum token de acesso foi criado só para as vagas, o dono o revoga.
3. **No passo 4, a ordem das regras não importa para a segurança.** Elas filtram por sub-rede, e sem a rede não há tráfego. Reiniciar o WSL basta.

**O que fecha do A17:** o lado do workflow fecha com o merge na `develop`, e nenhum workflow da base pede vaga. O A17 inteiro fecha quando a lista de runners do repositório estiver vazia (passos 3 e 6, que o dono confere). A partir daí, A1 a A16 viram histórico do v2: valem só se o runner próprio voltar com o repositório privado (E1.25, item 3).

## Achados
- A1 (bloqueante) ~/runner-metricas/runner-subir.sh:18 · dind --privileged dava root na VM do WSL ao código do job. Fechado na E1.21: v1 removido (fila281; S10, S11), v2 sem dind nem Docker, sonda só ok com CapEff/CapBnd zero, NoNewPrivs 1, Seccomp 2 e uid 10001 no job real.
- A2 (bloqueante) ~/runner-metricas/runner-subir.sh:26 · Runner persistente com credenciais legíveis pelo job. Fechado na E1.21: JIT por job e --rm (runner-subir.sh:35-48), sonda "sem credencial em disco", runner wsl-metricas-3-<ts> no job de prova e v1 fora do GitHub (fila281).
- A3 (bloqueante) ~/runner-metricas/runner-subir.sh:20 · dockerd do dind em 0.0.0.0:2375 sem TLS. Fechado na E1.21: sem dockerd no v2 (sonda e job de prova "sem docker"), rede metricas-ci com enable_icc=false (runner-rede.sh:8) e v1 removido.
- A4 (recomendado) ~/runner-metricas/runner-subir.sh:23 · Sem --memory, --cpus e --pids-limit: um job em laço trava a estação do dono. Resolvido no v2 (107-runner-v2.md:242).
- A5 (recomendado) ~/runner-metricas/runner-subir.sh:16 · Diretório de trabalho do host com chmod 777 em /tmp. Resolvido no v2: sem diretório no host.
- A6 (recomendado) ~/runner-metricas/runner-subir.sh:24 · Job alcança a rede local e corporativa pela NAT do WSL. Resolvido no v2 (rede metricas-ci e runner-rede.sh), com as ressalvas de A12 e A14.
- A7 (recomendado) .github/workflows/ci.yml:297 · Imagens por tag. Fechado no runner na E1.21: versoes.env:3 com digest, :5-6 gitleaks 8.30.1 com sha256 conferido no build (Dockerfile:21-23). Digest não conferido contra o registro (lacuna); o ci.yml segue no #551.
- A8 (recomendado) .github/workflows/restauracao.yml:46 · Contêiner pgci não removido. No v2, o restauracao.yml deixa de usar Docker (107-runner-v2.md:76); fecha com o workflow ajustado.
- A9 (recomendado) ~/runner-metricas/runner-subir.sh:25 · Token de registro por -e, visível em docker inspect e /proc/1/environ. Resolvido no v2: JIT por stdin, com a ressalva de A11.
- A10 (recomendado) docs/devops/107-runner-v2.md:49 · A prova do JIT dava 0 sempre (S5). Fechado na E1.21: o job real 44243488758 usou o laço por /proc/[0-9]*/environ, sem continue-on-error, e contou 3 (run.sh, run-helper.sh e Listener, como A11 previa).
- A11 (recomendado) docs/devops/107-runner-v2.md:167 · O JIT exportado antes do exec fica no /proc/<pid>/environ do run.sh, run-helper.sh e Listener, que têm o uid do job (S6). Impacto baixo (vale só para o job atual). Corrigir a afirmação em :47 e registrar o risco residual.
- A12 (recomendado) docs/devops/107-runner-v2.md:244 · A marca não provava as regras. Fechado na E1.21: entrypoint.sh:7 testa a rede antes de ler o JIT, e runner-subir.sh:39 confere a marca e a rede a cada volta; nenhum "rede sem regras" nos logs das vagas.
- A13 (recomendado) docs/devops/107-runner-v2.md:303 · A sonda não conferia caps. Fechado na E1.21: sonda.sh:16-20 lê CapEff, CapBnd, NoNewPrivs e Seccomp, e a sonda das 02:19 deu ok nos quatro.
- A14 (recomendado) docs/devops/107-runner-v2.md:209 · 0/8, 198.18/15 e 240/4 entraram (runner-rede.sh:11; 198.18 e 240 com timeout na sonda). Em aberto: rotas de VPN para endereço público (BLOQ_EXTRA), que o dono confere com ip route e route print. homolog-aprovada no runner só com aceite.
- A15 (recomendado) ~/runner-metricas/runner-imagem/rede-teste.sh:8 · B cumprida: 224.0.0.1 saiu da lista TCP (:5-8, nota :10-12) e a sonda só deu ok. Em aberto: a conferência por iptables -C (runner-rede.sh:24-31) está escrita e certa, mas não rodou; a marca atual nasceu sem ela.
- A16 (recomendado) ~/runner-metricas/runner-rede.sh:12 · iptables -F esvazia METRICAS-CI e METRICAS-CI-IN com os ganchos no lugar: um job em andamento fica sem DROP até a remontagem. Recusar rodar com contêiner label=metricas-runner=1 no ar; hoje só o para-o-dono manda parar antes.
- A17 (recomendado) .github/workflows/ci.yml:5 · Repositório público: fork roda nas vagas da estação. Lado do workflow resolvido no #555 (77124030, só ubuntu-latest, S15, S16). Fecha de vez quando a lista de runners do repositório ficar vazia (passos 3 e 6 do plano, dono).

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
- S10 · grep -c -E 'privileged|2375' ~/runner-metricas/runner-subir.sh · espera: 0 (v2 aplicado) · obtido: 0 (A1, A3)
- S11 · ls -ld /tmp/metricas-runner-work-* · espera: nada · obtido: "No such file or directory" (A1, A5)
- S12 · grep -c 'rede sem regras', 'job recusado' e -i 'jitconfig' em ~/.metricas-runner/log/vaga-{1,2,3}.log, com as linhas de jitconfig redigidas por sed · espera: 0, 0 e valor nunca impresso · obtido: 0, 0 e 4 por vaga, todas "Removing env var" ou "Env arg 'jitconfig': '***'" (A2, A12)
- S13 · git log --all --name-only --diff-filter=AM -- '.env' '*/.env' '.env.*' '*/.env.*' · espera: só arquivos .example · obtido: .env.example, .env.homolog.example, server/.env.example e web/.env.example (E1.25)
- S14 · grep de pull_request_target, secrets. e runs-on nos workflows da origin/develop · espera: sem pull_request_target nem secrets. · obtido: nenhum dos dois; ci.yml:5 pull_request e 10 jobs self-hosted (A17)
- S15 · git diff --stat acb62951 origin/ci/107-volta-ubuntu-latest -- .github tools/homolog/src/artefatos.test.ts · espera: vazio · obtido: vazio, rc 0 (E1.27, A17)
- S16 · git grep -nE 'pull_request_target|secrets\.|self-hosted' e 'uses: ' sem @sha40, em .github da origin/ci/107-volta-ubuntu-latest · espera: nada, salvo ações locais · obtido: nada; 47 uses: com @sha40 e só as 10 linhas ./.github/actions/... sem SHA (E1.27, A17)

## Riscos aceitos e ferramentas
- Nenhum risco aceito pelo dono, e o `aprovado` não depende de nenhum. Classifico como residual baixo, sem exigir aceite formal: o kernel compartilhado (pergunta 2) e o JIT legível pelo próprio job (A11, provado com 3 no job real). Mover o `homolog-aprovada` ao runner pede aceite do dono (A14).
- Com o repositório público (E1.25), o kernel compartilhado deixa de ser residual baixo para PR de fork. Manter as vagas pede aceite do dono (A17). A recomendação é voltar ao `ubuntu-latest`. O #555 faz essa volta (E1.27).
- Ficam abertos, sem bloquear: A14 (rotas de VPN no `BLOQ_EXTRA`), A15 (rodar a conferência por `iptables -C`) e A16 (o `runner-rede.sh` recusar rodar com vaga no ar). O A15 roda depois do A16, ou com as vagas paradas antes (`runner-parar.sh`). Com o #555 e as vagas desligadas, os três viram histórico.
- Lacunas, sem instalar nada: `zizmor`, `actionlint`, `shellcheck`, `trivy` e `gitleaks` não foram rodados por mim (nenhum está no PATH do terminal). Não li a configuração de fork e de Actions do repositório, a versão do Docker da máquina, a modalidade de `iptables` (legacy ou nft) nem a lista de runners no GitHub, porque isso exigiria o token, o `docker` ou `sudo`. Os digests de `versoes.env` não foram conferidos contra o registro. Na E1.21, a remoção dos contêineres, volumes e registros do v1 vale pelo relato do assistente (`fila281`). O comportamento do `run.sh` da actions/runner foi lido do fonte público. A contagem 3 no job real é coerente com ele. Na E1.25, o `git fetch` foi recusado (rede do terminal); a `origin/develop` lida é a local, `269f105f`. Na E1.27, li a `origin/ci/107-volta-ubuntu-latest` local (`77124030`), sem `fetch`.
