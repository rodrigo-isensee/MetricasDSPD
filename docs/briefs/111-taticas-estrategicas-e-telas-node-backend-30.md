Agente destino: forge:node-backend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: fix/111-k473-l7-recom   Base: develop   Base-sha: a1980919f48e9f76ccf80e5b2695d7e984da25e8
Etapa: codigo   Cobre: E1.62

## Objetivo
K-473: os recomendados do L7 que sobraram depois da revalidação.

## Entregar
- "E1.62 (node-backend): K-473, recomendados do L7 que sobraram." (E1.62)
- (E1.62, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k473-l7-recom (branch fix/111-k473-l7-recom, a partir de origin/develop a1980919f48e9f76ccf80e5b2695d7e984da25e8, com o L7): os recomendados do L7 que ainda valem (leia o parecer de review docs/reviews/111-te-l7.md na develop: A2, A3, A5, A6 e o A8; o A1, o A4 e o A7 já fecharam): teste da guarda do COALESCE de removido_em (server/src/modulos/businessmap/projetor.ts perto da linha 357, mutante vivo); o índice ix_fato_vinculo_card redundante (se for redundante mesmo, tire numa migração nova com o SQL de implantação gerado pelo db:sql, que é do assistente: só escreva a migração e diga; se houver dúvida, relate e não tire); a nota do cartão T13 sobre a Q-12 no web do back (notas.ts perto da linha 321); o DELETE do coletor em fato_vinculo sem uso (GRANT ou código: diga qual e tire o que não é usado, com o parecer de segurança do L7 em docs/security/111-te-l7.md como referência); e o A8: o teste do T13 no mapa real diz que entrega os vínculos mas o dublê devolve lista vazia (faça o dublê devolver um vínculo e o teste afirmar o efeito no T13). Para cada item, confira antes se ainda vale; o que não valer, relate. Rode o vitest do server e de packages/metricas com 2 workers, typecheck e eslint; sem pg e sem e2e. Não faça git add nem commit; liste os arquivos. Sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: server/src/modulos/businessmap/, server/migrations/, server/tests/, web/src/features/complementares/notas.ts, server/src/plataforma/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.62` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 2fb838b1fa597b0d088a5503ee99ab3c8d65cca27b640a2fe5206c3f3d04ea0f (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E1.62 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.43, E1.44, E1.45, E1.46, E1.47, E1.48, E1.49, E1.50, E1.51, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29 · outras delegações
- E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29, E4.30, E4.31, E4.32, E4.33, E4.34, E4.35 · outras delegações
- E4.36, E4.37, E4.38, E4.39, E4.40, E4.41, E4.42, E4.43, E4.44, E4.45, E4.46, E4.47, E4.48, E4.49, E4.50, E4.51, E4.52, E4.53, E4.54, E4.55, E4.56, E4.57, E4.58, E4.59, E4.60, E4.61, E4.62, E4.63, E4.64, E4.65, E4.66, E4.67, E4.68, E4.69, E4.70 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k473-l7-recom/server/src/modulos/businessmap/projetor.ts` · existe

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
