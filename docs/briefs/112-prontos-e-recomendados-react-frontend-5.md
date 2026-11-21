Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k466-visao-geral-recom   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: codigo   Cobre: E2.27

## Objetivo
K-466: recomendados do K-463 e o motivo do S1 em linguagem de quem usa o painel.

## Entregar
- "E2.27 (react-frontend): K-466, recomendados do K-463 e o motivo do S1 em linguagem do usuário." (E2.27)
- (E2.27, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k466 (repositório do front, branch fix/112-k466-visao-geral-recom, a partir da develop fa17a6a6 (outro repositório) com o K-463), faça os recomendados do K-463: (1) o bloco do S1 sem dado real no cartão Sustentação de web/src/features/visao-geral/VisaoGeralPage.tsx usa o nome do indicador (o texto que o front já tem para o S1, com o TermoDica) em vez do código S1 e fica dentro da lista dos indicadores, como item; (2) o motivo do S1 sem escala de prioridade chega da API com o texto técnico da constante MOTIVO_ESCALA_NAO_PROJETADA (cita escala_p e um comando); traduza por um mapa motivo para frase no front, com a frase A escala de prioridade (P1 a P5) dos chamados ainda não foi calculada na base (a mesma que o web do back usa em web/src/features/visao-geral/textos.ts:133 do repositório do back), mantendo o texto do servidor quando o motivo não estiver no mapa; (3) a exportação (web/src/features/exportar/modelo.ts perto da linha 470, blocosVisaoGeral) passa a respeitar semDadoReal: parte sem dado real sai com o aviso e o motivo, nunca com número; (4) testes de FL2 e SUST isolados em semDadoReal e do estado sem-dado-real da faixa de atenção (o teste distingue parcial de sem-dado-real); (5) o texto do link duplicado que o review apontou. Escreva também um e2e que injete semDadoReal na Visão geral (375 e 1280 px, sem rolagem horizontal, axe), mas não o rode: a fila do assistente usa a máquina; o QA roda. Rode o vitest de src/features/visao-geral, src/features/exportar e src/components com 2 workers, typecheck, eslint e prettier, e a cobertura do web (o lote exige 100%). Commit seu na branch, sem push. Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/visao-geral/, web/src/features/exportar/, web/src/components/, e2e/tests/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.27` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22 · outras delegações
- E2.23, E2.24, E2.25, E2.26 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k466/web/src/features/visao-geral/VisaoGeralPage.tsx` · existe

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
