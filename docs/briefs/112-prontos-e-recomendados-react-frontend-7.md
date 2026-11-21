Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k466-visao-geral-recom   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: codigo   Cobre: E2.34

## Objetivo
K-466, volta única dos portões: teste da fonte do nível Sustentação sem dado real na exportação e os recomendados baratos de QA e review.

## Entregar
- "E2.34 (react-frontend): volta única do K-466 (QA A1 e A2, review A1)." (E2.34)
- (E2.34, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k466 (repositório do front, branch fix/112-k466-visao-geral-recom, head f89e037b (outro repositório)), volta única com o que os portões pediram (review E2.31 em docs/reviews/112-k466-visao-geral-recomendados.md, QA E2.32 em docs/qa/112-k466.md e UX E2.33 em docs/ux/112-k466-visao-geral-recomendados-revisao.md, todos na worktree): (1) QA A1, bloqueante: em web/src/features/exportar/modelo.test.ts perto da linha 325, inclua o nível sustentacao em semDadoReal e afirme que o bloco dele sai com fonte Acelerato (FONTE_DO_NIVEL em modelo.ts:466); o mutante M8 do QA (sustentacao trocado para BusinessMap) tem de cair; (2) QA A2: em web/src/features/visao-geral/textos.ts perto da linha 39, FRASE_DO_MOTIVO[motivo] ?? motivo devolve função para constructor e toString; use Object.hasOwn ou Map, com teste (bug em docs/qa/bugs/k466-1-frase-do-motivo-prototipo.md); (3) review A1: em web/src/features/visao-geral/ramos.test.tsx perto da linha 240, os testes de FL2 e SUST isolados passam a usar o formato real, com a parte ausente de esperaInvisivel. Os recomendados da UX ficam para o K-480. Os pareceres na worktree não são seus: não os edite nem os commite. Rode o vitest de src/features/visao-geral, src/features/exportar e src/components com 2 workers, typecheck, eslint e prettier; se rodar a cobertura, use --coverage.reportsDirectory num caminho seu. Sem o pronto e sem e2e. Commit seu na branch só dos seus arquivos, sem push. Sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/exportar/, web/src/features/visao-geral/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.34` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6 · outras delegações
- E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k466/web/src/features/visao-geral/textos.ts` · existe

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
