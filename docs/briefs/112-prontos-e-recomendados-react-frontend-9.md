Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k480-visao-geral-back   Base: develop   Base-sha: 33037c51219a86a8c1cea92128edfab6c0a5eb1b
Etapa: codigo   Cobre: E2.41

## Objetivo
K-480 no web do back: a Visão geral com segmento único sem o prefixo Todos os projetos e o ramo do FL3 no e2e SIS-CONS-03 rodando mesmo sem segmento citado.

## Entregar
- "E2.41 (react-frontend): K-480 no web do back, Visão geral com segmento único e o ramo do FL3 no SIS-CONS-03." (E2.41)
- (E2.41, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k480-back-visao-geral (web do back, branch fix/112-k480-visao-geral-back, a partir de origin/develop com o L6 e o K-482): os recomendados A1 e A2 do review E1.39 do pedido 111 (e2e do L3; parecer do review E1.39 na develop, procure por K-480 ou E1.39 em docs/reviews/): (A1) em web/src/features/visao-geral/VisaoGeralPage.tsx perto das linhas 201 e 210, com segmento único (segmentoPor todos, L3) o resumo do EI-FL3 ainda escreve o prefixo Todos os projetos: e o trecho no maior segmento; tire os dois quando houver um segmento só, sem mudar o caso de vários segmentos; (A2) no e2e SIS-CONS-03 (procure em e2e/tests/ e e2e/tests-api/), o ramo do FL3 só roda quando um segmento é citado; ele precisa rodar também sem segmento citado (o caso do L3); ajuste sem afrouxar o que o teste prova. Testes de unidade do resumo nos dois casos (um segmento e vários). Escreva o e2e mas não o rode (a fila do assistente usa a máquina). Rode o vitest de web/src/features/visao-geral com 2 workers, typecheck, eslint e prettier; sem o pronto e sem e2e. Não faça git add nem commit (o sandbox não deixa gravar o índice das worktrees do back); liste os arquivos. Sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/visao-geral/, e2e/tests/, e2e/tests-api/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.41` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38 · outras delegações
- E2.39, E2.40 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k480-back-visao-geral/web/src/features/visao-geral/VisaoGeralPage.tsx` · existe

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
