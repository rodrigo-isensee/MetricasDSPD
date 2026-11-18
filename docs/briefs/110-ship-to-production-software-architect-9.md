Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.99

## Objetivo
Desenho do lote 3 pronto para o node-backend começar assim que worker e APM entrarem na develop.

## Entregar
- "E2.99 (software-architect): desenho do lote 3 (jobs e migração) pronto para implementar logo depois de worker e APM na develop: separar vm-preparar em migrar e preparo de uma vez por versão (com o ref-sync-sle), agregador ref-sync-tudo, contrato dos jobs (idempotência, SIGTERM, código de saída, marca d'água, fuso America/Sao_Paulo), proteção contra reprojeção com coleta ativa, K-422 (WORKER_FONTES e o consumidor do Acelerato) e as partes de servidor do K-423; arquivos por lote, testes e a ordem." (E2.99)
- (E2.99, E2) (E1) nada aqui. (E2) Grave docs/architecture/110-lote3-jobs.md com o desenho do lote 3 de docs/devops/110-plano.md (Ordem em lotes, lote 3; lista A itens 2 e 3): (1) separar server/src/entradas/vm-preparar.ts em migrar (uma vez por deploy) e preparo de uma vez por versão, onde entra o ref-sync-sle (docs/architecture/110-ref-sync-sle.md); (2) agregador ref-sync-tudo das referências; (3) contrato dos jobs de coleta e referência: idempotência, SIGTERM (o que acontece com a carga em andamento, sem sobrescrever histórico), código de saída diferente de 0 em falha, marca d'água, fuso America/Sao_Paulo; (4) proteção contra reprojeção com coleta ativa (decisão do dono: janela fora do horário de coleta com aviso de 1 dia útil); (5) K-422 do KANBAN.md (WORKER_FONTES e o consumidor do Acelerato no worker de dev e homolog; docs/architecture/110-worker.md); (6) as partes de servidor do K-423 (docs/devops/110-crons-coleta.md). Para cada item: arquivos, testes que provam, riscos, e o que já existe (leia origin/develop e as branches feature/110-worker-fora-da-producao e feature/110-apm por git show, só leitura; diga de qual branch leu cada arquivo). Divida em fatias por arquivo para node-backend em paralelo sem conflito, e diga a ordem. Não implemente. Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até d906573577b16e1c9a224b54ddbbae35a9dde6fc4c74e0ae194f78e9ab83b208 (33 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033, ADR 0003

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
- "E2.56"
- "E2.57"
- "E2.58"
- "E2.59"
- "E2.60"
- "E2.61"
- "E2.62"
- "E2.63"
- "E2.64"
- "E2.65"
- "E2.66"
- "E2.67"
- "E2.68"
- "E2.69"
- "E2.70"
- "E2.71"
- "E2.72"
- "E2.73"
- "E2.74"
- "E2.75"
- "E2.76"
- "E2.77"
- "E2.78"
- "E2.79"
- "E2.80"
- "E2.81"
- "E2.82"
- "E2.83"
- "E2.84"
- "E2.85"
- "E2.86"
- "E2.87"
- "E2.88"
- "E2.89"
- "E2.90"
- "E2.91"
- "E2.92"
- "E2.93"
- "E2.94"
- "E2.95"
- "E2.96"
- "E2.97"
- "E2.98"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/architecture/110-lote3-jobs.md`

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
