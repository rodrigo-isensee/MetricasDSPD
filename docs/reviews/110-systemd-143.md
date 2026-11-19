---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-systemd-143
commit: 748306c8bb7dd36f453fb683dc1e13b7d25ba3b8
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-18
---
# Review: 110-ship-to-production, SuccessExitStatus=143 nas units da VM (K-423, E2.153)

**Escopo:** `git diff 258ad0bd..4e45d74c`, 5 arquivos, +34. Configuração: 8 linhas em 4 units (`SuccessExitStatus=143` e um comentário em cada); o resto é o parecer de devops. H1 dentro do teto, um comportamento só. Referência: `docs/devops/110-crons-coleta.md`, seção 1 (repositório principal; o arquivo não está nesta branch).

## Ferramentas (citadas, sem refazer)
Parecer de devops `docs/devops/110-systemd-143.md`: aprovado; `systemd-analyze verify` não rodou (sandbox); `actionlint` e `shellcheck` sem alvo (nenhum workflow nem script tocado). Nenhuma suíte alcança `deploy/systemd/`; não rodei pnpm nem docker (brief). Não há PR aberto: o CI fica para o PR. `forge-check docs` na árvore deste commit: rc=1, `docs/devops/110-systemd-143.md: achados: linha do bloco ## Achados fora do formato` (o A2 do devops cita "as 4 units" em vez de `<arquivo>:<linha>`). É o único erro do comando; este parecer passa nele.

## Análise
1. **Contra a tabela da seção 1.** 0 ok; 1, 2 e 4 alertam; 143 é parada pedida e "não é falha"; o parágrafo da VM recomenda `SuccessExitStatus=143` e manda o 3 seguir como falha para o systemd. A mudança faz exatamente isso: só o 143 entra, o 3 fica de fora. Os timers, o `metricas-coleta-falha@.service` e o `aviso-falha.sh` não mudam.
2. **Decisão de manter o 3 como falha.** Concordo. `SuccessExitStatus` não separa "trava ocupada" de "parcial", e silenciar o 3 esconderia o parcial real e a releitura de domingo que não relê, que a seção 1 manda vigiar (na VM, o vigia é o `OnFailure`). A divergência com o Kubernetes (lá o 3 não alerta) é registrada na própria seção 1 e tem motivo: o CronJob filtra por código no alerta, o systemd não. O caminho para silenciar só a trava (código próprio no job) é o certo e não cabe aqui.
3. **Quarta unit (referências).** A seção 1 lista três units; o diff põe a diretiva também em `metricas-referencias.service`. É coerente: os `ref-sync-*` entram no contrato do lote 3, e um `systemctl stop` nela tem o mesmo efeito. O A1 do devops (143 de origem externa no meio da cadeia de 4 `ExecStart` deixa o próximo passo rodar) está correto e sem dano, pois os passos são idempotentes.
4. **Ponto aberto: o `docker compose run` propaga 143?** Não está provado e o diff não depende disso para ser seguro. O systemd já conta como limpa a morte do processo principal por SIGTERM (padrão do `systemd.service`: SIGHUP, SIGINT, SIGTERM, SIGPIPE); a diretiva só importa quando o cliente do compose **sai com código** 143, repassando o do container. Dois fatos desta base mudam o que o smoke vai observar: (a) na `develop` (258ad0bd) as entradas de coleta ainda não têm manipulador de SIGTERM (`git grep SIGTERM` só acha `api.ts` e `worker.ts`), e o `node` é o PID 1 do container sem `init` (`docker-compose.prod.yml:66`); PID 1 sem manipulador ignora o SIGTERM, e o `docker stop` mata com SIGKILL depois do prazo, saída 137; (b) o SIGTERM do `systemctl stop` vai ao cgroup da unit, onde está o cliente do compose, não o container (que é filho do dockerd); se o compose não repassar o sinal, o container segue rodando depois do stop. Ver A1 e A2.
5. **Frontmatter do devops.** O `commit` do parecer de devops é a base (`258ad0bd`), não o head. O conteúdo revisado por ele é o mesmo deste commit (as 4 units batem com o descrito), mas a validade é do Jarvis pelo `forge-check parecer delta` (o próprio devops registrou no A2 dele).
6. **Regras invioláveis.** Nada toca cálculo, fonte nem credencial; nenhuma variável nova nas units.

## Achados
- A1 (recomendado) deploy/systemd/metricas-coleta-businessmap.service:17 · o smoke do 143 só vale depois do lote 3 (F0/F3) na VM: hoje a coleta não trata SIGTERM e o node é PID 1 sem init, então sai 137. Não acrescentar 137 ao SuccessExitStatus: 137 também é OOM e SIGKILL, falha real.
- A2 (recomendado) docs/devops/110-systemd-143.md:23 · o smoke da VM deve conferir também que o container some após o systemctl stop (docker ps com o rótulo one-off do compose), não só o código: se o compose run não repassar o SIGTERM, o job segue órfão, gravando, depois do stop.
- A3 (recomendado) docs/devops/110-crons-coleta.md:19 · repositório principal: o parágrafo da VM diz "Ainda não aplicado" e lista 3 units; depois do merge, citar o 110-systemd-143 e a quarta unit (referências).

## Revalidação (delta 4e45d74c..748306c8, E2.172)
`forge-check parecer delta docs/reviews/110-systemd-143.md`: intervalo 4e45d74c..748306c8, "delta: nenhum arquivo do domínio mudou" (mudaram só `docs/devops/110-systemd-143.md` e este parecer). Lido o delta do parecer de devops:
- O A4 anterior (bloqueante, formato do A2 do devops) está resolvido: o A2 do devops cita agora `deploy/systemd/metricas-coleta-businessmap.service:17` (conferido: é a linha `SuccessExitStatus=143`), e o frontmatter dele passou a `commit: 4e45d74c`. `forge-check docs` na worktree: rc=0.
- A versão anterior deste parecer (reprovada) está commitada no head `748306c8`.
- O roteiro de smoke da VM (`docs/devops/110-systemd-143.md:25-27`) traz o A1 (só depois do lote 3; 137 fora do `SuccessExitStatus`) e o A2 (conferir que o container some depois do `systemctl stop`).

Veredito do delta: aprovado. A1 a A3 seguem recomendados; o CI fica para o PR.
