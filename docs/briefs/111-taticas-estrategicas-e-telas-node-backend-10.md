Agente destino: forge:node-backend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: feature/110-te-lotes   Base: develop   Base-sha: d6c1f11f849b66bddf90ae6bf6fa0122cb70362d
Etapa: codigo   Cobre: E1.17

## Objetivo
Lotes L1 a L3: o caso (d) do pg ainda cai e um ramo do web sem cobertura.

## Entregar
- "E1.17 (node-backend): lotes L1 a L3, caso (d) do pg de novo e um ramo do web sem cobertura." (E1.17)
- (E1.17, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-lotes (repositório do back, branch feature/110-te-lotes, head e6c1080f (outro repositório)), o lote integrado caiu de novo em: (1) server/tests/painel-real-f6.pg.test.ts caso (d): a correção da E1.15 (exigir corpo diferente do mock só quando o regex n de 1 a 9 casa no corpo do mock) não resolveu: T7 segue com o corpo da base real idêntico ao do mock (os dois começam com base n 0 e unidade frentes abertas); o log do pg está em /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/8d6fd14f-fc90-4151-b4fc-19ec09d74f34/scratchpad/111-e117-pg.log. Entenda por que os dois corpos são iguais (o mock e o real do teste leem o mesmo banco? o T7 sem frente aberta dá a mesma resposta nos dois modos?) e reescreva a asserção para o que o caso quer provar: na base real, a métrica do mapa responde sem estado e nunca o número do seed; a fora do mapa responde sem-dado-real. Para as do mapa, compare com um valor que só o seed teria, em vez de exigir corpo diferente; não afrouxe o portão do mapa. (2) web: a cobertura de ramos do pacote web caiu para 5921 de 5922: rode pnpm --filter @metricas-dspd/web run cobertura, ache o ramo (provavelmente no que o L3 mudou em web/src/features/complementares) e cubra com teste que prova o comportamento, sem istanbul ignore. Você não roda o pg; rode o typecheck do server e do web, eslint e prettier nos tocados e a cobertura do web. Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: server/tests/, web/src/features/complementares/, web/src/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.17` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.17 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5 · outras delegações
- E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd server && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-lotes/server/tests/painel-real-f6.pg.test.ts` · existe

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
