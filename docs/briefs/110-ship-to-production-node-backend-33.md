Agente destino: forge:node-backend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-l3-f3-coleta-bm   Base: develop   Base-sha: 258ad0bdef9a29d659888a0e29248fc9990d50d1
Etapa: codigo   Cobre: E2.141

## Objetivo
O teste pg da F3 passa contra o Postgres real.

## Entregar
- "E2.141 (node-backend): F3, o pg coleta-bm-sinal.pg.test.ts falha no Postgres real ("a segunda página não foi pedida", 60 s, linha 104); achar a causa no teste (ou no código) e corrigir." (E2.141)
- (E2.141, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l3-f3 (F3 commitada local em b60a2162), o assistente rodou server/tests/coleta-bm-sinal.pg.test.ts contra o Postgres pelo scripts/test-pg.sh (banco descartável) e ele falhou depois de 60 s em tests/coleta-bm-sinal.pg.test.ts:104 com 'Error: a segunda página não foi pedida'; nenhum outro erro no log (sem erro de certificado nem de conexão). Ache a causa pela leitura do teste, do dublê businessmap-coleta-duble, do servidor https local e do coletor (por exemplo: o filho não confia no certificado e falha antes da página 2, a coleta do quadro de teste tem uma página só, o caminho ou o parâmetro de página difere, ou o filho não herda NODE_EXTRA_CA_CERTS e BUSINESSMAP_URL_BASE) e corrija o teste (ou o código da F3, se for dele), sem mudar config.ts nem job.ts. Faça o teste falhar com mensagem clara quando o filho sai antes da página 2 (mostrando o stderr do filho, sem segredo), para a próxima rodada não esperar 60 s às cegas. Você não tem PG_TESTE_URL: rode typecheck e o vitest do arquivo (que pula) e cole as saídas com rc; o assistente roda o pg. Git só leitura, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: server/tests/, server/src/entradas/coleta-businessmap.ts

## Ler
- comece por `forge-check proximo 110-ship-to-production --etapa E2.141` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E2.120, E2.121, E2.122, E2.123, E2.124, E2.125, E2.126, E2.127, E2.128, E2.129, E2.130, E2.131, E2.132, E2.133, E2.134, E2.135, E2.136, E2.137, E2.138, E2.139, E2.140 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/110-l3-f3-coleta-bm` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 110-ship-to-production --branch feature/110-l3-f3-coleta-bm --base develop --base-sha 258ad0bdef9a29d659888a0e29248fc9990d50d1 --etapa codigo` · espera: rc=0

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
