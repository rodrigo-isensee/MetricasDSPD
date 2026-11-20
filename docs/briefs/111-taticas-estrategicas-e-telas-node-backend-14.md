Agente destino: forge:node-backend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: feature/111-te-l7   Base: develop   Base-sha: d6c1f11f849b66bddf90ae6bf6fa0122cb70362d
Etapa: codigo   Cobre: E1.26

## Objetivo
Lote L7 do plano: T13 conta o vínculo predecessor anterior à primeira coleta (Q-12).

## Entregar
- "E1.26 (node-backend): lote L7, T13 conta o vínculo predecessor anterior à primeira coleta (Q-12)." (E1.26)
- (E1.26, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-l7 (repositório do back, branch feature/111-te-l7, sobre o L4), implemente o L7 da seção L7 do plano aprovado (/home/rodrigoisensee/MetricasDSPD-wt/plano-taticas-estrategicas/docs/architecture/110-plano-taticas-estrategicas.md) com a decisão do dono Q-12 de 2026-11-20 10:31 (vínculo predecessor que já existia antes da primeira coleta conta como dependeu, contra a recomendação B e a D-T13): migração nova fato_vinculo com as colunas do desenho vigente (docs/architecture/features/metricas-tambem-disponiveis.md:277) mais anterior_a_coleta boolean not null; só predecessor; chave única de idempotência (card_id, card_relacionado_id, tipo_vinculo, criado_em); o projetor deriva do linked_cards que o staging já guarda reduzido (allow-list.ts:88-92), sem recoleta, e nunca grava dado de pessoa; GRANTs por nome, nunca por prefixo novo (escolha projeção ou imutável e registre a escolha na seção L7 do plano dentro da sua worktree e no relatório); leitura no repositorio.ts e entrega em servico.ts; VinculoPredecessor ganha anterior_a_coleta e situacaoDe deixa de pular esse vínculo; vínculo removido antes da primeira coleta é invisível e a nota do cartão diz isso; vínculo que aparece depois conta a partir do dia em que foi visto (R-4). Versão de critério criterio-2026-11-20-t13-vinculo-anterior-conta com afeta T13 (T2.6). Carga incremental: nunca sobrescrever histórico. Testes que caem sem a regra: vínculo anterior à coleta conta para entrega anterior; vínculo visto depois só conta dali em diante; reprojetar não duplica linha; removido e recriado vira linha nova. Rode typecheck, eslint, prettier nos tocados e, com --maxWorkers=2, os vitest de packages/metricas e o server sem pg; o pg (migração, GRANT e projetor) o assistente roda. Cobertura do packages/metricas em 100%. Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: server/src/, server/migrations/, server/tests/, packages/metricas/src/, packages/contratos/src/, docs/architecture/, docs/contratos/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.26` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.26 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15 · outras delegações
- E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd server && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-l7/packages/metricas/src/businessmap/t13.ts` · existe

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
