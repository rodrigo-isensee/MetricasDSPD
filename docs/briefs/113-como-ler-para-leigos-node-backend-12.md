Agente destino: forge:node-backend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-amostra-pequena-l2   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E10.11

## Objetivo
K-592 L2, volta única do review e da segurança.

## Entregar
- "E10.11 (node-backend): K-592 L2, volta única do review e da segurança." (E10.11)
- (E10.11) (E10) aqui, só o lote L2, volta dos portões. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k592-l2 (branch feature/113-amostra-pequena-l2) (a partir do L1 b6a0eeb2, head c5d0bc1a). Volta única dos portões do L2 (pareceres nesta worktree: docs/reviews/113-k592-l2-biblioteca.md reprovado, docs/security/113-k592-l2.md reprovado, docs/qa/113-como-ler-para-leigos-k592-l2.md aprovado). (1) Segurança A1: a taxa compartilhada passou a dar percentual por pessoa no Apontamento abaixo de 20 apontamentos (qualidade.porPessoa[].completos e kpis.completos e qualidade.geral.completos com ?pessoa=), contra a cláusula o3 da exceção da aba no CLAUDE.md (percentual por pessoa só com 20 apontamentos ou mais), que segue valendo: crie taxaComPiso em packages/metricas/src/businessmap/apontamento/comum.ts ao lado de pctComPiso e use em qualidade.ts, com testes de n 1 e 19 por pessoa (só k de n, sem pct) e um teste da rota com ?pessoa= no server; desfaça a expectativa pct 0 com n 5 de apontamento.test.ts. (2) Review A1 a A4: aplique a regra nova (valor de 1 a 19 com status insuficiente) em server/tests/painel-real-f6.test.ts:256, api.sistemico-intensivo.test.ts:173, qa-f6-painel.test.ts:122, o25-real-a3.pg.test.ts:84 e o21-real-a1.pg.test.ts:78, sem afrouxar o que provam. Recomendados não entram. Rode os testes do server sem banco afetados, os de metricas e contratos e pnpm -r run typecheck (2 workers, carga abaixo de 4); os .pg ficam para o assistente rodar fora do sandbox (diga quais). Não commite. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/metricas/src/, server/src/, server/tests/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E10.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 8ca38a747d56bb5710268b295ec278b015db5eac47fa35f2a74a296641fc3c35 (15 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039, ADR 0020
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E8.8 · outras delegações
- E9.1, E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E10.6, E10.7, E10.8, E10.9, E10.10, E11.1, E12.1, E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E13.11, E13.12, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4 · outras delegações
- E15.5, E15.6, E15.7, E15.8, E16.1, E16.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k592-l2/packages/metricas/src/core/estatistica.ts` · existe
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
