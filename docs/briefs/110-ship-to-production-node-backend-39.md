Agente destino: forge:node-backend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-l3-f0-job   Base: develop   Base-sha: 258ad0bdef9a29d659888a0e29248fc9990d50d1
Etapa: codigo   Cobre: E2.156

## Objetivo
Volta da F0 do lote 3 com os achados do review e da segurança.

## Entregar
- "E2.156 (node-backend): volta da F0 com os recomendados do review e da segurança: agregador espera o filho no sinal (o pai não sai 143 com o filho vivo; SIGKILL do filho no teto), filho morto por sinal não repassado não vira 143, flush do APM com teto próprio de 2 s, teste do finally que prove algo, nome da entrada validado." (E2.156)
- (E2.156, E2) (E1) nada aqui. (E2) Leia na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l3-f0 os pareceres docs/reviews/110-lote3-f0.md e docs/security/110-lote3-f0.md e o desenho /home/rodrigoisensee/Metricas/MetricasDSPD/docs/architecture/110-lote3-jobs.md (seções 2, 3.3 e 3.6). Em server/src/plataforma/job.ts e apm.ts, só o que os achados pedem: A2 do review, um agregador que usa executarEntrada não pode sair 143 com o filho vivo (dê ao job.ts um jeito de o aoSair esperar o filho corrente, com o teto do pai acima dos 20 s do SIGKILL do filho, e um teste que prove que o pai só sai depois do filho); A1 do review, filho morto por sinal que não veio do repasse não vira 143; A3 do review, o flush do APM com teto próprio de 2 s, independente do teto do sinal; A4 do review, o teste do finally em job.test.ts prova algo (cai com mutante); A1 da segurança, o nome da entrada só com letras minúsculas, dígitos e hífen, com teste que recusa ../x; o comentário de descarregarApm registra que a saída normal depende do beforeExit do agente. F1 e F2 adotam depois, nas voltas delas. Rode só job.test.ts e apm.test.ts e depois a cobertura do server, um de cada vez (a máquina roda uma suíte por vez), e cole as saídas com rc; o pg job.pg.test.ts fica para o assistente. Git só leitura, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: server/src/plataforma/job.ts, server/src/plataforma/apm.ts, server/tests/job.test.ts, server/tests/apm.test.ts, server/tests/job.pg.test.ts

## Ler
- comece por `forge-check proximo 110-ship-to-production --etapa E2.156` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 71b2b7588c4b5e2e2c6909405835047e67e8a882821a229e1fda5293d43284a4 (34 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0003, ADR 0033
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39 · outras delegações
- E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69, E2.70, E2.71, E2.72, E2.73, E2.74, E2.75, E2.76, E2.77, E2.78, E2.79 · outras delegações
- E2.80, E2.81, E2.82, E2.83, E2.84, E2.85, E2.86, E2.87, E2.88, E2.89, E2.90, E2.91, E2.92, E2.93, E2.94, E2.95, E2.96, E2.97, E2.98, E2.99, E2.100, E2.101, E2.102, E2.103, E2.104, E2.105, E2.106, E2.107, E2.108, E2.109, E2.110, E2.111, E2.112, E2.113, E2.114, E2.115, E2.116, E2.117, E2.118, E2.119 · outras delegações
- E2.120, E2.121, E2.122, E2.123, E2.124, E2.125, E2.126, E2.127, E2.128, E2.129, E2.130, E2.131, E2.132, E2.133, E2.134, E2.135, E2.136, E2.137, E2.138, E2.139, E2.140, E2.141, E2.142, E2.143, E2.144, E2.145, E2.146, E2.147, E2.148, E2.149, E2.150, E2.151, E2.152, E2.153, E2.154, E2.155, E2.157, E2.158, E2.159, E2.160 · outras delegações
- E2.161, E2.162, E2.163, E2.164, E2.165, E2.166, E2.167, E2.168, E2.169, E2.170, E2.171 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/110-l3-f0-job` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 110-ship-to-production --branch feature/110-l3-f0-job --base develop --base-sha 258ad0bdef9a29d659888a0e29248fc9990d50d1 --etapa codigo` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
