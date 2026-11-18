Agente destino: forge:qa-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.87

## Objetivo
Roteiro curto para validar a homologação no cluster depois de cada promoção.

## Entregar
- "E2.87 (qa-engineer): roteiro de smoke da homologação no cluster (metricas-dspd.homol.redeunifique.com.br), para o dono e o DevOps rodarem depois de cada promoção: painéis abrem, aba Apontamento 200 com APONTAMENTO_HOSTS e 421 com Host forjado, front na 8080 com API_UPSTREAM, health, sem dado de pessoa visível." (E2.87)
- (E2.87, E2) (E1) nada aqui. (E2) Grave docs/qa/110-smoke-homologacao.md: roteiro de smoke da homologação no cluster (https://metricas-dspd.homol.redeunifique.com.br) e, trocando o endereço, da produção (https://metricas-dspd.prd.redeunifique.com.br, P-110-28), em passos que uma pessoa não técnica segue no navegador e, à parte, os comandos curl que o DevOps roda: página inicial e os painéis FL1, FL2, FL3 e sustentação abrem; aba Apontamento responde 200 com APONTAMENTO_HOSTS cadastrada e 421 sem corpo com Host forjado (R7-5 da ADR 0020 revisão 7, branch docs/110-adr-apontamento-hosts); /health/live e /health/ready; front na porta 8080 com API_UPSTREAM (docs/devops/110-lote5-imagem.md); nomes de pessoa não aparecem (APONTAMENTO_NOMES desligado); fonte e selo de dado real ou fictício conferem. Use os nomes reais das rotas e telas lendo web/src e server/src da origin/develop por git show, sem inventar. Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/qa/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 57683b2787a4c3194d81d1d74159076ca3f0165365c63a579161a623195542e2 (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/qa/110-smoke-homologacao.md`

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
