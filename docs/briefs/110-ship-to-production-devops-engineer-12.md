Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.56

## Objetivo
Comandos dos jobs agendados de coleta real do BusinessMap e do Acelerato.

## Entregar
- "E2.56 (devops-engineer): comandos dos jobs agendados de coleta real (BusinessMap e Acelerato) para o Kubernetes e para a VM provisória." (E2.56)
- (E2.56, E2) (E1) nada aqui. (E2) Ordem do dono: criar os comandos para rodar os crons que buscam os dados reais do Acelerato e do BusinessMap. Lendo a origin/develop (git show e git grep, só leitura: deploy/systemd/*.timer e *.service, docker-compose.prod.yml serviço coleta, server/package.json scripts bm:* e ac:*, server/src/entradas/coleta*.ts e ref-sync*, docs/devops/061-coleta-diaria.md e runbook-coleta-diaria.md) e o plano docs/devops/110-plano.md (dimensão Jobs agendados) e docs/architecture/110-worker.md, grave docs/devops/110-crons-coleta.md com, para cada job (coleta do BusinessMap, coleta do Acelerato, releitura do Acelerato, referências, e o que mais houver): o comando exato da imagem do server (o que vai no command de um CronJob do Kubernetes), o horário em cron com fuso America/Sao_Paulo, as variáveis que ele lê (só nomes) e a origem, idempotência e o que acontece se rodar duas vezes ou em paralelo, código de saída em falha e parcial, concurrencyPolicy recomendada, timeout e retentativas; o equivalente na VM provisória (o docker compose run de hoje e os timers do systemd que existem); e como rodar cada um à mão uma vez para teste. Diga também se falta algum job ou comando no repositório e o que muda com a partida do APM por --import. Não escreva manifesto do Kubernetes (é do DevOps, GR01): só os comandos e parâmetros. Write, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/devops/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 6458f9b1d511982eeb97f6375ff638fafcffb68db63142d68a7e073b3bc41f6f (13 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"
- "E2.19"
- "E2.20"
- "E2.21"
- "E2.22"
- "E2.23"
- "E2.24"
- "E2.25"
- "E2.26"
- "E2.27"
- "E2.28"
- "E2.29"
- "E2.30"
- "E2.31"
- "E2.32"
- "E2.33"
- "E2.34"
- "E2.35"
- "E2.36"
- "E2.37"
- "E2.38"
- "E2.39"
- "E2.40"
- "E2.41"
- "E2.42"
- "E2.43"
- "E2.44"
- "E2.45"
- "E2.46"
- "E2.47"
- "E2.48"
- "E2.49"
- "E2.50"
- "E2.51"
- "E2.52"
- "E2.53"
- "E2.54"
- "E2.55"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/devops/110-crons-coleta.md`

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
