Agente destino: forge:node-backend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-apontamento-hosts   Base: develop   Base-sha: 709e15e2fd93e5d2b107d87c2d82ce8b46bfc73a
Etapa: codigo   Cobre: E2.85

## Objetivo
Volta 1 do APONTAMENTO_HOSTS: os bloqueantes do review, do QA e da segurança numa passada.

## Entregar
- "E2.85 (node-backend): volta 1 do APONTAMENTO_HOSTS com os achados dos três portões: recusar IP na variável (R7-2), recusar APONTAMENTO_NOMES=1 com APONTAMENTO_HOSTS preenchida (R7-4), testes R7-5 que faltam, docs/api/apontamento.md." (E2.85)
- (E2.85, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-ap-hosts (branch feature/110-apontamento-hosts, head bb4d317e), leia os três pareceres sem commit da própria worktree, docs/reviews, docs/qa e docs/security 110-apontamento-hosts.md, e corrija só o código, os testes e a doc da API: (1) server/src/plataforma/config.ts:29, a validação de APONTAMENTO_HOSTS recusa IP (IPv4 inclusive 0.0.0.0, número inteiro como 2130706433, IPv6), exigindo que o último rótulo comece por letra, além de curinga, ponto no início, esquema, porta e item vazio (R7-2 da ADR 0020 revisão 7, branch docs/110-adr-apontamento-hosts); (2) config.ts:62, superRefine recusa APONTAMENTO_NOMES=1 com APONTAMENTO_HOSTS preenchida, com mensagem fixa (R7-4, bloqueante da segurança); (3) testes de partida: IP, ponto no início, a,,b e cada valor recusado sem eco no erro; testes de rota: Host pai, Host atacante com a lista, Origin atacante com Host aceito, nome de produção metricas-dspd.prd.redeunifique.com.br (P-110-28), lista com dois nomes, e a repetição com APONTAMENTO_NOMES ligado; o teste de log confere também o Origin recusado; (4) docs/api/apontamento.md:100 e :111 citam APONTAMENTO_HOSTS na linha do 421 e na tabela de variáveis. Não mexa nos pareceres nem nas ADRs. Rode os testes do módulo e o pnpm run pronto e cole as saídas finais com o rc. Git só leitura, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: server/src/plataforma/config.ts, server/src/modulos/apontamento/, server/tests/, docs/api/apontamento.md

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 57683b2787a4c3194d81d1d74159076ca3f0165365c63a579161a623195542e2 (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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
- "E2.86"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/110-apontamento-hosts` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 110-ship-to-production --branch feature/110-apontamento-hosts --base develop --base-sha 709e15e2fd93e5d2b107d87c2d82ce8b46bfc73a --etapa codigo` · espera: rc=0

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
