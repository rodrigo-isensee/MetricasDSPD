Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.46

## Objetivo
Volta única do F3 (K-659).

## Entregar
- "E2.46 (react-frontend): volta única do F3 (K-659) pelo review E2.42, QA E2.43 e UX E2.44." (E2.46)
- (E2.46) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-f3-t2 (branch fix/115-f3-mapa-calor-t2, head 6cf4c47 (outro repositório), com o parecer do QA commitado). Leia o review docs/reviews/115-f3-k659.md e o QA docs/qa/115-f3-k659.md (na worktree; o review está sem commit: leve-o no seu commit) e a UX docs/ux/revisoes/115-f3-k659.md (neste repositório MetricasDSPD). Decisão do dono P-115-1 = 1b confirmada às 21:19 (a Fila aparece separada, com a frase antes de o relógio começar). Volta única: review A1 (bloqueante) e QA A1, teste que confere que, com a opção, só a coluna Fila tem a divisória e só ela tem a frase (os mutantes sem divisória, divisória em todas e frase em todas têm de morrer; rode-os antes de entregar); QA A2 teste do ?? 0 com etapa ausente na API; UX A1 a A3 no comoLer do T2 em notas.ts: dizer em frase simples que a Fila entra no mapa mas não faz parte do prazo combinado e traduzir relógio como prazo, mantendo a frase do dono no mapa. Tetos do desenho: 50 linhas de produção e 80 de teste (diga se o teste passar e por quê). A worktree não tem node_modules: use um link temporário para o node_modules de /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico (mesmo lockfile) e remova no fim. Antes de cada vitest espere num laço o load1 abaixo de 9; --maxWorkers=1; typecheck, eslint e prettier --check no diff contra 0ac6217 (outro repositório). Commit local, sem push.
- (E2.46) Os demais lotes do front do 115 ficam fora. (E1) (E3) nada aqui.
- arquivos: web/src/features/tatico/, web/src/components/charts/MapaCalor.tsx

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.46` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 81ad09b0ff1c1f3066e4890ea932c764680cb52d64bd9adfe7c8a7f5d448ac65 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações
- E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-f3-t2/web/package.json · existe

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
