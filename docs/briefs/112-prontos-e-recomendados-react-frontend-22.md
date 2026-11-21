Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k514-marcador-acessivel   Base: develop   Base-sha: 02f2c258920e50ae9e5855cee355d3cd97863408
Etapa: codigo   Cobre: E1.125

## Objetivo
K-514: no front, o anúncio nomeia o botão da tela, o foco tem destino depois de Mostrar nesta visita e o Mostrar métricas da seção tem alvo de 44 px.

## Entregar
- "E1.125 (react-frontend): K-514 no front, anúncio que nomeia o botão, foco depois de Mostrar nesta visita e alvo de 44 px no Mostrar métricas da seção." (E1.125)
- (E1.125, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree do front /home/rodrigoisensee/MetricasDSPD-wt/front-k514 (branch fix/112-k514-marcador-acessivel, base ca18f58d (outro repositório), install feito), implemente a parte K-510 da especificação docs/ux/112-k508-k510.md (leia em /home/rodrigoisensee/MetricasDSPD-wt/k508-k510-ux, só leitura, com os pareceres docs/reviews/112-k508-k510.md e docs/qa/112-k508-k510.md da mesma worktree): CA-6 a CA-9 (o anúncio em web/src/features/preferencias/ProvedorPainelPreferencias.tsx nomeia o botão que está na tela: Use Mostrar métricas da seção para voltar quando a seção some; com marcador, o texto atual); CA-10 a CA-13 (destino do foco depois de Mostrar nesta visita em NumeroChave, AvisosCriterioOcultas e SecaoPainel; o dt do NumeroChave precisa de seletor próprio, A2 do review); CA-14 e CA-15 (Mostrar métricas da seção em SecaoPainel com as classes [@media(any-pointer:coarse)]:min-h-11 e min-w-11; o CA-15 fica declarado só classe se não houver e2e, A2 do QA); CA-16 (teste das classes e do foco no Mostrar do NumeroChave). A parte K-508 (Visão geral) não é desta etapa. Para cada teste, o mutante que ele mata, rodado numa cópia ou restaurado com git show HEAD:caminho. Rode o vitest das pastas tocadas com 2 workers, typecheck e eslint; o e2e só dos specs de preferências uma vez com o playwright direto na porta 4398 com E2E_SEM_ALT=1; sem cobertura completa e sem pg. Commit na branch (as worktrees do front deixam), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/preferencias/, web/src/features/operacional/resumo/, web/src/components/ui/, e2e/tests/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.125` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 522fa55869e553555343f0f96a578ed3d7feb3041542c7b3abcec33ea37801ae (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0032, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E1.57, E1.58, E1.59, E1.60, E1.61, E1.63, E1.69, E1.70, E1.71, E1.72, E1.73, E1.74, E1.75, E1.76, E1.77, E1.78, E1.79, E1.80, E1.81, E1.82, E1.83, E1.84, E1.85, E1.86, E1.87, E1.88, E1.89, E1.90, E1.91, E1.92, E1.93, E1.94, E1.95 · outras delegações
- E1.96, E1.97, E1.98, E1.99, E1.100, E1.101, E1.102, E1.103, E1.104, E1.105, E1.106, E1.107, E1.108, E1.109, E1.110, E1.111, E1.112, E1.113, E1.114, E1.115, E1.116, E1.117, E1.118, E1.119, E1.120, E1.121, E1.122, E1.123, E1.124, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11 · outras delegações
- E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51 · outras delegações
- E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k514/web/src/features/preferencias/SecaoPainel.tsx` · existe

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
