Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: fix/111-l3-e2e   Base: develop   Base-sha: 5962b579e557bc8e062dcc82788ebb4623322b67
Etapa: codigo   Cobre: E1.38

## Objetivo
Os 2 e2e que ficaram atrás do L1 a L3 (segmento único do E1 e do EI-FL3, decisão Q-5).

## Entregar
- "E1.38 (react-frontend): os 2 e2e que ficaram atrás do L1 a L3 (EST-02 e SIS-CONS-03)." (E1.38)
- (E1.38, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/l3-e2e (repositório do back, branch fix/111-l3-e2e, a partir da develop 5962b579 com o L1 a L3), dois e2e esperam o comportamento de antes do L3: e2e/tests/b12-fluxo.spec.ts:435 EST-02 espera /0 de 20 projetos mínimos/ no E1 e a tela agora mostra 3 de 20 com todos os tipos de projeto juntos; e2e/tests/intensivo-sistemico.spec.ts:124 SIS-CONS-03 procura no EI-FL3 a aba Todos os projetos que a Visão geral citaria, e o EI-FL3 passou a segmento único sem abas (decisão do dono Q-5, docs/ux/111-te-l3-textos.md). Confira primeiro que é o teste que ficou para trás (e não a tela errada): a Visão geral não deve citar aba que não existe; se ela cita, o defeito é da tela e você corrige a tela. Ajuste cada teste para provar o que ele queria provar com o comportamento decidido, sem afrouxar (E1 abaixo de 20 oculta percentis e mostra a base; o resumo da Visão geral e o cartão de destino dizem o mesmo no mesmo segmento). Rode de dentro de e2e/, com 1 worker no chromium e porta própria (E2E_PORTA=4394, E2E_SEM_ALT=1), b12-fluxo e intensivo-sistemico inteiros. Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: e2e/tests/, web/src/features/visao-geral/, web/src/features/espera-invisivel/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.38` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 2fb838b1fa597b0d088a5503ee99ab3c8d65cca27b640a2fe5206c3f3d04ea0f (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E1.38 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E2.1, E2.2, E2.3 · outras delegações
- E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14 · outras delegações
- E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29, E4.30, E4.31, E4.32, E4.33 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/l3-e2e/e2e/tests/b12-fluxo.spec.ts` · existe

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
