Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k477-k481-toque-cobertura   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: codigo   Cobre: E2.28

## Objetivo
K-477 e K-481: altura do botão com toque medida no e2e, classes sem efeito retiradas e a cobertura do web listando o arquivo descoberto.

## Entregar
- "E2.28 (react-frontend): K-477 e K-481, altura do botão com toque no e2e e a cobertura do web listando o arquivo descoberto." (E2.28)
- (E2.28, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k477 (repositório do front, branch fix/112-k477-k481-toque-cobertura, a partir da develop fa17a6a6 (outro repositório)): (K-477) no e2e CT-17 meça, com toque (hasTouch), a altura do botão do aviso de registro incompleto (44 px só com ponteiro de toque, regra F9a); tire as classes [@media(any-pointer:coarse)]:min-h-11 e min-w-11 sem efeito do botão Mostrar em web/src/components/MarcadorOculto.tsx:43 (perto da linha) sem mudar o que a pessoa vê; (K-481) em web/vite.config.ts perto da linha 82 inclua o reporter text com skipFull na cobertura, ao lado do text-summary, para que o arquivo sem 100% apareça já na primeira rodada; o limite de 100% não muda. Escreva o e2e mas não o rode: a fila do assistente usa a máquina; o QA roda. Rode o vitest de src/components com 2 workers, a cobertura do web (o lote exige 100%, e confira que o reporter novo lista só arquivos abaixo de 100%), typecheck, eslint e prettier. Commit seu na branch, sem push. Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/components/MarcadorOculto.tsx, web/vite.config.ts, e2e/tests/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.28` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22 · outras delegações
- E2.23, E2.24, E2.25, E2.26, E2.27 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k477/web/vite.config.ts` · existe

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
