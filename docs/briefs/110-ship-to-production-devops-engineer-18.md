Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.75

## Objetivo
Docs de implantação em dia com o que mudou hoje.

## Entregar
- "E2.75 (devops-engineer): docs de implantação em dia: ficha (hostname real de homologação, APONTAMENTO_HOSTS, API_UPSTREAM e porta 8080 do front), K-421 (roteiros do dono sem o worker em produção) e a parte de docs do K-423 (linha do APM por --import, ref-sync-sle por release)." (E2.75)
- (E2.75, E2) (E1) nada aqui. (E2) Só com Edit, em docs/devops/: (1) docs/devops/110-ficha-implantacao.txt: o endereço real de homologação é metricas-dspd.homol.redeunifique.com.br (o de produção segue a definir pelo dono, deixe como pendência, sem inventar); nova variável APONTAMENTO_HOSTS por ambiente (P-110-27: nomes aceitos pela aba Apontamento, comparação exata, não é segredo; homolog = o endereço acima); no front, API_UPSTREAM (endereço da API, padrão http://api:3000) e a porta do contêiner do front que passa de 80 para 8080 (docs/devops/110-lote5-imagem.md, seção 3); o proxy do DevOps repassa o Host original. (2) K-421: docs/devops/105-roteiro-dono.md (linhas 38, 112 e 217) e docs/devops/104-roteiro-dono.md:93 deixam de citar o worker em produção (docs/architecture/110-worker.md). (3) Parte de docs do K-423 em docs/devops/110-crons-coleta.md: a linha do APM passa à partida por --import do módulo próprio (node --import tsx --import ./src/entradas/apm-partida.ts, só com ELASTIC_APM_SERVER_URL), nunca elastic-apm-node/start.js; o ref-sync-sle sai do agendamento e roda por release no preparo (docs/architecture/110-ref-sync-sle.md). Liste o que mudou. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/devops/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 807419bc3c6d55f0af17892d6f9922bc553e3f44490809e7ec73570f92295b06 (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `grep -n -m1 APONTAMENTO_HOSTS /home/rodrigoisensee/Metricas/MetricasDSPD/docs/devops/110-ficha-implantacao.txt` · espera: linhas=1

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
