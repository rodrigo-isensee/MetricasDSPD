Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.33

## Objetivo
Grupo FD: textos do Tático e do Estratégico.

## Entregar
- "E6.33 (react-frontend): grupo FD, textos do Tático e do Estratégico: K-729 (P-S2-1), K-697, K-698, K-703, K-675 e K-736." (E6.33)
- (E6.33) (E5) Ordem do dono coloque para fazer e plano em /home/rodrigoisensee/pedidos-assistente/plano-correcoes-118-jarvis.md (grupo FD). Decisão do dono P-S2-1 = 1a (bloco Decisões): escopo crescido conta como hoje (6 de 17); a frase passa a dizer 6 de 17 projetos com frentes adicionadas depois do início, e o T9 usa o mesmo critério e a mesma palavra; só texto e Como ler. Leia a seção S2 do arquivo de triagem 118 em docs/qa (N19, N20), a avaliação da simulação docs/agile/118-simulacao-avaliacao.md (rótulos de projetos abertos) e o KANBAN.md. ANTES de cada texto, confira no bloco Decisões dos pedidos 113, 115 e 118 se há decisão do dono sobre aquele cartão (o Jarvis errou num brief anterior por não citar uma; texto que contradiz decisão volta). Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-fd (branch fix/118-fd-tatico-estrategico, base develop do front (outro repositório)), em série, um commit por cartão: K-729 escopo crescido na Visão geral e no T9; K-697 Como ler do SLE do T2 bate com o cartão; K-698 âncora #mais-metricas abre a seção; K-703 a frase dos 10 maiores do T7 não conta Sem projeto (o back do K-695 já não conta como projeto); K-675 o catálogo do Tático não diz no acumulado do trimestre (decisão 7a); K-736 rótulos de projetos abertos iguais entre os cartões do Estratégico. Só texto e apresentação, nenhum número calculado no front. Teste por cartão. node_modules próprio; pnpm exec vitest das pastas tocadas com --maxWorkers=1 (3 GB ou mais livres); pnpm run typecheck, eslint e prettier --check no diff inteiro contra a develop. Apague cópias isoladas. Commits locais, sem push.
- (E6.33) O K-674 (dispersão do T7 por título) depende do back e fica para depois. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/features/tatico/, web/src/features/estrategico/, web/src/features/visao-geral/, web/src/content/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.33` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13, E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19 · outras delegações
- E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-fd/web/package.json · existe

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
