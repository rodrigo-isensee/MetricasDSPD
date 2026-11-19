---
tipo: revisao-devops
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-systemd-143
commit: 4e45d74c
parecer: aprovado
revisor: forge:devops-engineer
data: 2026-11-18
---
# Review de devops: 110-ship-to-production (K-423, SuccessExitStatus=143 nas units)

## Achados

- A1 (recomendado) deploy/systemd/metricas-referencias.service:19 · a unit tem 4 `ExecStart`; `SuccessExitStatus` vale para todos. Uma 143 vinda de fora do `systemctl stop` (ex.: `docker stop` do container) deixaria a cadeia seguir para o próximo passo em vez de parar. Sem dano: os 4 passos são idempotentes. Registrado, não bloqueia.
- A2 (recomendado) deploy/systemd/metricas-coleta-businessmap.service:17 · o `commit` do frontmatter era o head da base (`258ad0bd`); agora é o head da entrega (`4e45d74c`) e a validade segue o `forge-check parecer delta`. A mesma diretiva está nas outras 3 units, na mesma posição.

## Detalhes
Aprovado. Mudança: `SuccessExitStatus=143` (mais um comentário) após `TimeoutStartSec` em `metricas-coleta-businessmap.service`, `metricas-coleta-acelerato.service`, `metricas-coleta-acelerato-releitura.service` e `metricas-referencias.service`. Causa: `systemctl stop` (deploy, reboot) envia SIGTERM; o job sai 143 (contrato do lote 3, `docs/devops/110-crons-coleta.md`, seção 1), o systemd conta como falha e dispara `OnFailure=metricas-coleta-falha@%n.service` (e-mail). Parada pedida não é falha; a marca d'água recupera o atraso na execução seguinte.

Decisão sobre o 3: **não entra** como sucesso. Motivos: (1) o 3 significa duas coisas, "trava ocupada" e "parcial" (etapa do worklog ou toque falhou, cards gravados); `SuccessExitStatus` não os distingue e esconderia o parcial real. (2) A releitura de domingo que sai 3 porque a coleta das 06:30 passou de 1 h não relê naquela semana, e a seção 1 manda vigiar justamente isso; na VM esse vigia é o `OnFailure`. (3) A trava ocupada é rara e o e-mail extra tem custo baixo; o BusinessMap hoje ainda sai 1 com a trava, então nada mudaria para ele agora. Se o dono quiser silenciar só a trava, o caminho é o job distinguir o caso por código próprio (cartão do dev da stack), não afrouxar o systemd. Os timers e o `aviso-falha.sh` não foram tocados.

Provas: `git diff --stat`: 4 arquivos, 8 inserções. `systemd-analyze verify` não pôde rodar (sandbox: `Failed to setup working directory: Read-only file system`); sintaxe é a diretiva padrão do systemd.exec. Não testado numa VM real: a confirmação de que `docker compose run` propaga 143 ao receber SIGTERM do systemd fica para o smoke da VM (se o cliente do compose sair com outro código, como 130, a diretiva não cobre; nesse caso acrescentar o código observado). Ferramentas: `actionlint` e `shellcheck` sem uso (nenhum workflow nem script tocado).

## Roteiro de smoke da VM (recomendados A1 e A2 do review)
- Só depois do lote 3 (F0/F3) na VM: hoje a coleta não trata SIGTERM e o node é PID 1 sem init, então o `systemctl stop` sai 137, e o 137 não entra em `SuccessExitStatus` (também é OOM e SIGKILL, falha real).
- Depois do `systemctl stop`, conferir que o container some (`docker ps` com o rótulo one-off do compose), não só o código de saída: se o `compose run` não repassar o SIGTERM, o job segue órfão, gravando, depois do stop.

## Custo e rollback
Sem custo e sem minuto de CI. Rollback: reverter o commit e `systemctl daemon-reload` na VM.
