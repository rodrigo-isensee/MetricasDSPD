Agente destino: forge:node-backend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: feature/111-te-l7   Base: develop   Base-sha: d6c1f11f849b66bddf90ae6bf6fa0122cb70362d
Etapa: codigo   Cobre: E1.45

## Objetivo
L7 com a develop (que já tem L4, L5 e L6): resolver os conflitos do merge e pôr a data da versão de critério do T13 na data do merge.

## Entregar
- "E1.45 (node-backend): L7 com a develop, conflitos e a data da versão do T13 para 21/11." (E1.45)
- (E1.45, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-l7 (branch feature/111-te-l7, head c4d5fe7c, com o merge da develop atual (já com o L6) em andamento, deixado pelo assistente): resolva os conflitos de packages/metricas/src/core/criterios.ts e criterios.te-lotes.test.ts, server/migrations/checksums.json, server/src/modulos/metricas/mapa.ts, repositorio.ts e servico.ts, server/tests/migracoes.estatico.test.ts, migracoes.ts, painel-real-f6.pg.test.ts, painel-real-f6.test.ts e qa-f6-painel.test.ts e web/src/features/espera-invisivel/components/CartaoEI.tsx, mantendo o que a develop trouxe (L4, L5, L6, K-478, K-470) e somando o T13 do L7 (Q-12, decisão do dono de 20/11 10:31: vínculo predecessor anterior à primeira coleta conta como dependeu); a migração do L7 (0046_bm_fato_vinculo) vai depois das que a develop já tem: se o número colidir, renumere e regrave o checksums.json pelo procedimento do projeto. O conflito no parecer de review do L4 não é seu: o assistente fica com a versão da develop. O id da versão de critério do T13 leva a data do merge, 2026-11-21 (regra: a versão de critério carrega a data em que entra; foi o que se fez no E4 e no E6). Rode o vitest de packages/metricas e do server com 2 workers, typecheck, eslint e o vitest do web de src/features/espera-invisivel; sem o pronto, sem pg e sem e2e (a fila do assistente usa a máquina). Não faça git add nem commit (o sandbox não deixa gravar o índice das worktrees do back): deixe os arquivos resolvidos, sem marcas de conflito, e liste-os com o que escolheu em cada um; o assistente faz o add e o commit do merge. Sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/metricas/src/core/, server/migrations/, server/src/modulos/metricas/, server/tests/, web/src/features/espera-invisivel/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.45` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 2fb838b1fa597b0d088a5503ee99ab3c8d65cca27b640a2fe5206c3f3d04ea0f (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E1.45 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.43, E1.44, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2 · outras delegações
- E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29, E4.30, E4.31, E4.32, E4.33, E4.34, E4.35, E4.36, E4.37, E4.38, E4.39, E4.40, E4.41, E4.42 · outras delegações
- E4.43, E4.44, E4.45, E4.46, E4.47, E4.48, E4.49 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-l7/packages/metricas/src/core/criterios.ts` · existe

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
