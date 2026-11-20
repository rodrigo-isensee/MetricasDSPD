Agente destino: forge:node-backend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: feature/111-te-l4   Base: develop   Base-sha: d6c1f11f849b66bddf90ae6bf6fa0122cb70362d
Etapa: codigo   Cobre: E1.16

## Objetivo
Lote L4 do plano: T12 conta a volta do compromisso para qualquer coluna anterior (decisão Q-4).

## Entregar
- "E1.16 (node-backend): lote L4, T12 conta a volta do compromisso para qualquer coluna anterior (Q-4)." (E1.16)
- (E1.16, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-l4 (repositório do back, branch feature/111-te-l4, sobre o L1 a L3), implemente o L4 da seção L4 do plano aprovado (docs/architecture/110-plano-taticas-estrategicas.md, que está na worktree /home/rodrigoisensee/MetricasDSPD-wt/plano-taticas-estrategicas) seguindo a decisão do dono Q-4 de 2026-11-20 10:10: (a) MOTIVOS_IDA_E_VOLTA segue vazio, agora por decisão (o comentário de t12.ts:7-12 cita a Q-4 e deixa de ser pergunta aberta); (b) conta o card que sai de coluna de papel compromisso para qualquer coluna anterior ao compromisso do mesmo quadro (não de descarte e com ordem menor que a menor ordem de compromisso do quadro), não só a de backlog; a volta de coluna de trabalho para o backlog não conta; (c) card sem area_solicitante vai para Área não informada, contado à parte, nunca inferido. Registre a mudança de critério com data (T2.6) na versão criterio-2026-11-20-t12-retorno-antes-do-compromisso com afeta T12, como o projeto já faz nas outras. O T12 não entra no mapa real neste lote (só no L9). Testes que caem sem a regra: volta para coluna anterior que não é backlog conta; volta de trabalho para backlog não conta; descarte não conta; sem área cai em não informada. Abaixo de 20 itens não publica. Rode typecheck, eslint, prettier nos tocados e os vitest de packages/metricas e packages/contratos e o server sem pg; cobertura do packages/metricas em 100%. Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/metricas/src/businessmap/, packages/metricas/src/core/, packages/contratos/src/, docs/contratos/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.16` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.16 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7 · outras delegações
- E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd packages/metricas && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-l4/packages/metricas/src/businessmap/t12.ts` · existe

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
