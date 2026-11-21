Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k450-k455-painel   Base: develop   Base-sha: 633041726557815362a82f66d7aa47347b8bf565
Etapa: codigo   Cobre: E2.55

## Objetivo
K-450 e K-455 no front: os recomendados da F7b e da F13 no cabeçalho e no contexto do painel.

## Entregar
- "E2.55 (react-frontend): K-450 e K-455, recomendados da F7b e da F13 no painel." (E2.55)
- (E2.55, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k450 (repositório do front, branch fix/112-k450-k455-painel, a partir da develop do front 17b3aa28 (outro repositório)): primeiro confira se cada item ainda vale na develop; o que já estiver feito, relate e não refaça. K-450 (UX E2.652 A4 e A5 e QA E2.637 A1 do pedido 110): em web/src/components/ui/ContextoPainel.tsx perto da linha 187 o texto do botão de avisos repete a palavra calibração (tirar a repetição); perto da linha 159 a reserva de altura é menor que o botão real com duas fontes (reservar a altura certa, sem salto de layout); em web/src/components/ui/CartaoMetrica.tsx perto da linha 417, o corpo esmaecido ao atualizar dá color-contrast sério no axe (o texto precisa manter contraste 4,5:1 enquanto atualiza, por exemplo esmaecer sem baixar o contraste do texto). K-455 (review E2.691 A3, QA E2.692 A1 e UX E2.693): em web/src/components/ui/CabecalhoPainel.tsx perto da linha 136 o aviso role=status já nasce com texto e pode não ser anunciado (nascer vazio e receber o texto); perto da linha 148, ao Fechar o campo manual, o foco volta ao botão Compartilhar (WCAG 2.4.3); um segundo toque dentro dos 5 s reanuncia. Testes de cada item. Rode o vitest de src/components com 2 workers, typecheck, eslint, prettier e a cobertura do web com --maxWorkers=2 e --coverage.reportsDirectory num caminho seu (o lote exige 100%). Escreva o e2e de contraste se faltar, sem rodar. Sem o pronto. Commit seu na branch, sem push. Sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/components/ui/, e2e/tests/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.55` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 522fa55869e553555343f0f96a578ed3d7feb3041542c7b3abcec33ea37801ae (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E1.57, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32 · outras delegações
- E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k450/web/src/components/ui/CabecalhoPainel.tsx` · existe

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
