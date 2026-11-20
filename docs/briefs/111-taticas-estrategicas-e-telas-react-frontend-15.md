Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/110-bl7-fichas   Base: develop   Base-sha: 1b3962fc72d5ae52abc02f78a5ae41c126e05996
Etapa: codigo   Cobre: E1.9

## Objetivo
L3: as telas do lote seguem o segmento único e os textos da UX.

## Entregar
- "E1.9 (react-frontend): L3, telas do lote com segmento único e os textos da UX." (E1.9)
- (E1.9, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-lotes (branch feature/110-te-lotes), aplique no web o review do L3 (docs/reviews/111-te-lotes-l1-l3.md, A2 a A4) com os textos da UX em docs/ux/111-te-l3-textos.md: tire o seletor Tipo de projeto do CartaoE1 (e o parâmetro de URL dele, ignorado sem erro em link antigo); tire a aba Tipo do CartaoEI quando segmentoPor for todos (a aba Prioridade da Sustentação fica); confira o CartaoE9 pelo mesmo critério; troque as notas e frases de leitura pelos textos da UX; ajuste estrategico.test.tsx e espera-invisivel.test.tsx ao contrato novo. Não toque em docs/contratos nem docs/api (outro agente). Rode de dentro de web/ o typecheck, o eslint e o prettier nos arquivos mudados e o vitest de src/features/estrategico, complementares e espera-invisivel com 2 workers. Sem commit (o assistente commita). Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.9` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.9 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm run typecheck` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-lotes/docs/ux/111-te-l3-textos.md` · existe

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
