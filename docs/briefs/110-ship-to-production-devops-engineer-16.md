Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.37

## Objetivo
Desenho do lote 5 (imagem), que não chegou a ser gravado na primeira delegação.

## Entregar
- "E2.37 (devops-engineer): desenho do lote 5 (imagem): compilar o server para JS (com o que o passo 2 da divisão já provou nos pacotes) ou manter tsx como ⚠️, HEALTHCHECK, nginx com upstream por variável, front sem root, .dockerignore; recomendação com custo, risco e a ordem, sem implementar." (E2.37)
- (E2.37, E2) (E1) nada aqui. (E2) Grave docs/devops/110-lote5-imagem.md com o desenho do lote 5 de docs/devops/110-plano.md: (1) compilar o server para JS ou manter tsx (P-110-17: o chamado sai com tsx como pendência e o compilar corre em paralelo), contando o que o passo 2 da divisão já provou nos pacotes (docs/architecture/110-prova-passo2-pacotes.md e o empacotar.mjs da worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l3, só leitura) e a partida do APM por --import (worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l5-apm, só leitura); custo, risco e recomendação; (2) HEALTHCHECK nas imagens do server e do web; (3) nginx.conf do front com o upstream da API por variável e a imagem do front sem root, lembrando que o front agora mora no repositório separado metricas-dspd-frontend (worktree /home/rodrigoisensee/MetricasDSPD-wt/front, só leitura); (4) .dockerignore; (5) o que muda nos compose da VM provisória (sem worker em produção) e o que fica para o Kubernetes; (6) a ordem dos arquivos em um ou dois lotes, por repositório, e o que o CI do DevOps deve provar (smoke da imagem). Não implemente. Leia a origin/develop por git show. Write, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/devops/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 76f2b30e21b464a27c61664ef4fc30c3f7209e9408594f32824dd0500f4ff3db (29 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/devops/110-lote5-imagem.md`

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
