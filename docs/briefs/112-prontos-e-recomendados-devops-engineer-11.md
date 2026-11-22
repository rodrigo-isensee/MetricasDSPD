Agente destino: forge:devops-engineer
Pedido: docs/pedidos/112-prontos-e-recomendados.md
Tipo: codigo
Branch: fix/112-k534-test-pg-sem-env   Base: develop   Base-sha: 4e87eb65d373d4c9a8bee0b09cfd80e0941edb74
Etapa: codigo   Cobre: E1.183

## Objetivo
K-534, volta única dos portões (review reprovado por um texto falso; segurança e QA com recomendados): o test:pg inteiro deixa de ler o .env, o texto diz a verdade e um teste versionado trava a regressão.

## Entregar
- "E1.183 (devops-engineer): volta do K-534, test:pg inteiro sem .env, texto verdadeiro e teste versionado." (E1.183)
- (E1.183, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k534-test-pg (branch fix/112-k534-test-pg-sem-env, head eac9aced), três correções num só retorno: (1) bloqueante do review E1.178: docs/engineering/praticas.md:67 diz que a proposta (a) não contraria a regra, mas o pnpm run test:pg roda server/tests/coleta-bm-sinal.pg.test.ts, que na linha 103 sobe server/src/entradas/coleta-businessmap.ts como processo filho, e essa entrada faz process.loadEnvFile do .env da raiz (linha 20); (2) recomendado da segurança E1.180 e do review: faça esse processo filho não ler o .env, usando o mesmo stub de loadEnvFile que outros testes já usam desde o K-261 (procure o stub em server/tests e use o mesmo jeito, por exemplo --import no spawn), e procure por grep (loadEnvFile, dotenv, config de env) em todas as entradas que os testes *.pg.test.ts sobem, corrigindo do mesmo jeito qualquer outra; depois disso, o texto de praticas.md:67 passa a ser verdadeiro, e diga nele quais leitores existiam e como foram fechados; (3) melhoria do QA E1.179, exigida pela classe C (teste para código mudado): um teste versionado, rodado pelo pronto, que prova que o test-pg.sh não leva valor do .env ao compose nem ao comando de teste, com .env falso numa pasta temporária e docker e pnpm de fachada (o QA deixou um harness de referência em /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/8d6fd14f-fc90-4151-b4fc-19ec09d74f34/scratchpad/prova.sh; leia, não copie cego), no estilo do test:trava do projeto; mostre que ele falha com a carga do .env de volta (mutante numa cópia). Nunca leia o .env real. Não rode o test:pg real nem a suíte inteira; rode só o teste novo e os arquivos de teste que mudar, com no máximo 2 workers. Sem commit (o assistente commita), sem git stash, sem dangerouslyDisableSandbox.
- arquivos: scripts/, docs/engineering/, server/tests/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.183` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 5916a3eb07ec9fab84491fe13c2c8367e57f095d59b3d0df165e77e9fdf5e342 (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0032, ADR 0034, ADR 0021
- Erro recorrente (30 dias): escopo em 3 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): ambiente em 2 · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E1.57, E1.58, E1.59, E1.60, E1.61, E1.63, E1.69, E1.70, E1.71, E1.72, E1.73, E1.74, E1.75, E1.76, E1.77, E1.78, E1.79, E1.80, E1.81, E1.82, E1.83, E1.84, E1.85, E1.86, E1.87, E1.88, E1.89, E1.90, E1.91, E1.92, E1.93, E1.94, E1.95 · outras delegações
- E1.96, E1.97, E1.98, E1.99, E1.100, E1.101, E1.102, E1.103, E1.104, E1.105, E1.106, E1.107, E1.108, E1.109, E1.110, E1.111, E1.112, E1.113, E1.114, E1.115, E1.116, E1.117, E1.118, E1.119, E1.120, E1.121, E1.122, E1.123, E1.124, E1.125, E1.126, E1.127, E1.128, E1.129, E1.130, E1.131, E1.132, E1.133, E1.134, E1.135 · outras delegações
- E1.136, E1.137, E1.138, E1.139, E1.140, E1.141, E1.142, E1.143, E1.144, E1.145, E1.146, E1.147, E1.148, E1.149, E1.150, E1.151, E1.152, E1.153, E1.154, E1.155, E1.156, E1.157, E1.158, E1.159, E1.160, E1.161, E1.162, E1.163, E1.164, E1.165, E1.166, E1.167, E1.168, E1.169, E1.170, E1.171, E1.172, E1.173, E1.174, E1.175 · outras delegações
- E1.176, E1.177, E1.178, E1.179, E1.180, E1.181, E1.182, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33 · outras delegações
- E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k534-test-pg/scripts/test-pg.sh` · existe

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
