---
tipo: revisao-devops
contrato: 1
pedido: 113-como-ler-para-leigos
branch: docs/113-devops-chaves-ambiente
commit: 895575548be72e44ec6bab93a2b7f7a10acdf7f5
parecer: aprovado
revisor: forge:devops-engineer
data: 2026-11-25
---
# Ficha de devops: chaves por ambiente (E18.202)

Duas configurações, decididas no pedido 113 (decisão 42a do dono e K-593). Nenhum segredo, nenhuma alteração em cluster. **Correção (E18.209):** a primeira versão desta ficha disse que o projeto não tem cluster; está errado. Pela ADR 0033 o runtime de homologação e produção é o Kubernetes do DevOps da Unifique (pipeline GitLab `.gitlab-ci.yml`, jobs `build-homolog`, `publish-homolog` e `deploy-homolog`; namespace `homolog-metricas-dspd`, deployment `metricas-dspd-api`, coleta como CronJob). O Compose local `docker-compose.homolog.yml` é só o ambiente sob demanda do time. O texto sobre a VM e o systemd é histórico (a ADR 0033 encerrou esse runtime); onde o brief diz "pods", vale o cluster e, no Compose local, os contêineres.

## Resumo

| Chave | Ambiente | Tipo | Onde entra | Quem aplica |
| --- | --- | --- | --- | --- |
| `VITE_MARCAS_CRITERIO=ligada` | produção | variável de BUILD do front (vira constante no bundle) | `args` do serviço `web` em `docker-compose.prod.yml` (feito, histórico pela ADR 0033) e `ARG VITE_MARCAS_CRITERIO` em `docker/web/Dockerfile` (vem com o front, E18.113). Na produção do cluster, o build é do pipeline do DevOps (ver seção 1) | o assistente commita o arquivo; a chave no build de produção é pergunta ao DevOps, no chamado |
| `DSPD_AMBIENTE` | homologação local (Compose) | não se aplica | **não é definida**: o Compose local de homologação é mock e não tem serviço de coleta; a API e o worker não leem a variável | ninguém |
| `DSPD_AMBIENTE=homologacao` | homologação publicada (Kubernetes, a que o dono usa) | variável de runtime do CronJob da coleta do Acelerato (só ele a lê) | **fora deste repositório** (ver 2.1); o pipeline daqui só constrói e publica a imagem | DevOps da Unifique, por chamado aberto pelo dono (GR04) |

Padrões seguros: sem `VITE_MARCAS_CRITERIO` nenhuma marca aparece; sem `DSPD_AMBIENTE` vale `producao` (trava de mudança de critério ligada na coleta do Acelerato). Por isso a produção não define `DSPD_AMBIENTE` e nunca deve defini-lo. **Decisão do time de 2026-11-25 (15:16):** a API não lê `DSPD_AMBIENTE`; só a coleta do Acelerato lê (`carregarAmbienteColeta`; o teste T9 da K-593 exige).

## 1. VITE_MARCAS_CRITERIO=ligada (produção)

- **Por que build e não runtime:** o front é estático (nginx); a chave é lida pelo Vite na construção. Mudar depois exige nova imagem.
- **Dependência de ordem:** o `Dockerfile` desta base ainda não declara o `ARG`; o `build.args` sem `ARG` é ignorado sem erro. A linha `ARG VITE_MARCAS_CRITERIO` (padrão vazio ou `desligada`, como a E18.113 do front define) e o `ENV` correspondente entram com o front. Não editei o `Dockerfile` aqui para não colidir com essa branch. **Só publicar na produção depois de o front estar na base e de a conferência abaixo passar.**
- **Sem segredo:** valor literal público; não vai em `compose.env`.
- **Conferir (depois do build, antes de publicar):** `docker compose -f docker-compose.prod.yml config` mostra `VITE_MARCAS_CRITERIO: ligada` em `web.build.args`. **Não use `grep ligada` no bundle:** o literal `desligada` (valor padrão do `ARG`) também o contém, e a conferência passaria com a chave desligada. A prova do bundle é um texto que só exista com a marca renderizada; esse texto é do front (E18.113) e a ficha o recebe do `react-frontend` (pendente: sem ele, a conferência do bundle fica só pela tela). Visual: abrir um gráfico com mudança de critério registrada e ver a marca.
- **Homologação e dev:** não passam a chave; as marcas ficam ocultas (decisão 42a). `docker-compose.homolog.yml` não mudou no `web`.
- **Desfazer:** remover o bloco `args` do `web` em `docker-compose.prod.yml` e reconstruir a imagem do `web` (`docker compose build web && docker compose up -d web`); as marcas somem. O registro de critério segue no código e na base.

### Onde o build de produção recebe a chave hoje (ADR 0033)

O roteiro de reconstruir o `web` na VM (`docs/devops/105-implantacao-vm.md`, `docker compose build web`) é histórico: a ADR 0033 encerrou a VM e o Compose de produção como runtime, e o build da imagem final do front é do pipeline do DevOps (itens 4 e 6; o `.gitlab-ci.yml` só inclui o pipeline dele). **Não está provado neste repositório** se esse pipeline passa `VITE_MARCAS_CRITERIO=ligada` ao build do `web` na produção, nem se o job aceita um build-arg. O que falta saber, e vai no chamado: (1) o job de build do `web` da produção aceita o build-arg `VITE_MARCAS_CRITERIO=ligada`? (2) a homologação o deixa de fora, como manda a decisão 42a? O `docker-compose.prod.yml` fica como histórico e prova de build local, sem ser caminho de publicação.

## 2. DSPD_AMBIENTE=homologacao (só a coleta do Acelerato, na homologação publicada)

- **Regra no código:** `carregarAmbienteColeta` (`server/src/modulos/acelerato/config.ts:95`): ausente ou vazio vale `producao`; só o literal `homologacao` (sem acento, minúsculas) é aceito; outro valor lança `ErroConfiguracao` citando só o nome da variável e derruba a partida.
- **Onde entra:** só no CronJob da coleta do Acelerato da homologação publicada (2.1). **Não** entra na API, no worker nem no Compose local de homologação: o Compose é mock, não tem serviço de coleta, e a linha que havia em `api` e `worker` foi retirada (não tinha efeito e contradizia a decisão de 15:16). Se o Compose local um dia tiver coleta do Acelerato, só esse serviço leva `DSPD_AMBIENTE: homologacao`.
- **Produção:** não define a variável: a coleta fica no padrão `producao`, com a trava ligada. Nunca definir `DSPD_AMBIENTE=homologacao` em arquivo de ambiente de produção (no histórico da VM: `coleta.env` e `compose.env`; no cluster, o cofre do DevOps). Nada em `deploy/` mudou.
- **Quem lê:** só `modulos/acelerato/config.ts` (`carregarAmbienteColeta`). A API, o worker e o BusinessMap não leem; não há leitura na partida da API, e nenhum valor dessa variável derruba a API.
- **Conferir (Compose local):** `docker compose -f docker-compose.homolog.yml config | grep -c DSPD_AMBIENTE` imprime `0` (com as senhas de homologação definidas no shell). Para a homologação publicada, ver 2.1.
- **Desfazer:** no Compose local não há o que desfazer; no cluster, ver 2.1.

### 2.1 Homologação publicada pelo pipeline (Kubernetes)

**O que há neste repositório.** O `.gitlab-ci.yml` (7 linhas) só faz `include` do projeto `devops/pipelines`, arquivo `/protheus/metricas-dspd/index.yml`, ref `main`, mantido pelo DevOps ("pedir ao DevOps, não editar aqui"). Os jobs `build-homolog`, `publish-homolog` e `deploy-homolog` vivem lá. Não há neste repositório chart, values, manifesto, ConfigMap nem variável de pipeline (ADR 0033 item 4, GR01). Por isso **nada foi alterado aqui para o cluster**: a variável não entra por commit deste repositório.

**Onde as variáveis entram (o que o repositório permite afirmar).** Pela ficha `docs/devops/110-k211-verificacoes.md`, as variáveis do back na homologação ficam no Secret `homolog-metricas-dspd-backend-secret` (namespace `homolog-metricas-dspd`), sincronizado do OpenBao. O contrato do nome e do valor é o `.env.example` (ADR 0033 R05). Não li o chart nem o cluster, então **não está provado** se o CronJob da coleta do Acelerato compartilha esse Secret, nem se o chart aceita variável não secreta em values ou ConfigMap. `DSPD_AMBIENTE` não é segredo (é o nome do ambiente); a forma de entrada (chave no OpenBao, values ou ConfigMap) é do DevOps, pelo padrão da casa. A exigência é uma só: **a variável chega ao CronJob da coleta do Acelerato** (único leitor).

**Estado atual.** Sem a variável, a homologação publicada vale `producao`: a trava de mudança de critério fica ligada e a coleta do Acelerato não reconhece o ambiente. Nada quebra; só a função de homologação não age.

**Chamado ao DevOps (texto para o dono abrir; sem segredo).**

> Pedido para o namespace `homolog-metricas-dspd`: definir a variável de ambiente `DSPD_AMBIENTE` com o valor exato `homologacao` (minúsculas, sem acento, sem espaço) apenas no CronJob da coleta do Acelerato. Não é segredo; pode ir em values, ConfigMap ou no mesmo Secret `homolog-metricas-dspd-backend-secret`, como o DevOps preferir. Não definir na API, no CronJob do BusinessMap nem na produção. Informar onde ficou definida. Pergunta adicional: o job de build do `web` da produção aceita o build-arg `VITE_MARCAS_CRITERIO=ligada` (e a homologação o deixa de fora)?

**Como conferir (o dono, pelo Rancher; só leitura, imprime só o nome do ambiente).**

1. CronJob da coleta do Acelerato (Rancher, Workloads, CronJobs, View YAML): em `spec.jobTemplate.spec.template.spec.containers[].env` ou `envFrom` aparece a variável (ou o Secret ou ConfigMap que a traz). Na linha de comando: `kubectl get cronjob -n homolog-metricas-dspd -o yaml | grep -n -B1 -A1 DSPD_AMBIENTE`; se vier por Secret, o grep não acha e vale o passo 2.
2. Job avulso (`kubectl create job teste-ambiente --from=cronjob/<nome-da-coleta-do-acelerato> -n homolog-metricas-dspd`, depois `printenv DSPD_AMBIENTE` no pod dele, que deve imprimir `homologacao`) só fora da janela de cota (K-612) e com liberação do dono.
3. A API (`metricas-dspd-api`) **não** é conferida: não lê a variável, e a ausência dela nela é o estado correto.

**Desfazer:** o DevOps remove a variável do CronJob (volta a `producao`).

## 3. O que só o dono aplica

1. **Homologação publicada:** abrir o chamado do item 2.1 ao DevOps para `DSPD_AMBIENTE=homologacao` só no CronJob da coleta do Acelerato, e conferir pelos passos dali. Nada foi aplicado no cluster por este time.
2. **`VITE_MARCAS_CRITERIO` em produção:** no Kubernetes o build do `web` é do pipeline do DevOps; a pergunta de onde e se a chave é passada vai no mesmo chamado (seção 1, "Onde o build de produção recebe a chave hoje"). O roteiro da VM não é mais o caminho.

Nada por `gh api`, nenhum segredo, nenhum `environment` do GitHub. Proteção de branch e checks seguem inalterados (`R-CONFORMIDADE`).

## Parecer de devops

Aprovado, sem bloqueio, na volta do review A1 a A6 (decisão de 15:16: só a coleta do Acelerato lê `DSPD_AMBIENTE`).

- Sem segredo; os valores são literais públicos. `.env.example` e `docker-compose.homolog.yml` não citam mais a API nem o worker como leitores; a variável saiu de `api` e `worker` do Compose local (A3, A6).
- O chamado pede a variável só no CronJob da coleta do Acelerato; a ficha não tem mais a ordem do B2 nem o `CrashLoopBackOff` (A1, A2).
- A conferência do bundle não usa mais `grep ligada` (A4); o roteiro da VM foi trocado por "onde o build de produção recebe a chave hoje", com o que falta saber no chamado (A5).
- Portas, usuários e demais controles do Compose não mudaram. Nenhum workflow tocado (`.github/` intacto), sem custo (`R-CUSTO`). `actionlint` e `shellcheck`: não se aplicam (sem workflow nem script).
- **Recomendado (vira cartão depois do merge):** (a) o `docker/web/Dockerfile` precisa do `ARG VITE_MARCAS_CRITERIO` vindo da E18.113; (b) o `react-frontend` informa o texto que só existe com a marca, para a conferência do bundle; (c) a resposta do DevOps sobre o build-arg da produção.
