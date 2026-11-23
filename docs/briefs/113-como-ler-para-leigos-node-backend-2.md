Agente destino: forge:node-backend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-acelerato-incidente   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E15.3

## Objetivo
K-597 L1 e L2, Acelerato só com Incidente.

## Entregar
- "E15.3 (node-backend): K-597 L1 e L2, Acelerato só com Incidente." (E15.3)
- (E15.3) (E15) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E16) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k597-l1 (branch feature/113-acelerato-incidente) (base origin/develop ce224f15). Decisão 7a do dono: todo cálculo do Acelerato conta só a categoria Incidente. Siga o desenho /home/rodrigoisensee/MetricasDSPD-wt/k597-incidente/docs/architecture/113-acelerato-so-incidente.md, lotes L1 e L2, em dois commits nesta branch: L1, constante NATUREZA_CONTADA e o filtro dentro de selecionarAC (packages/metricas/src/acelerato/comum.ts), o O17 e o S8 sem o filtro próprio, o tipo natureza aceitando nulo (modelo.ts), testes T1 a T3 (paridade entre base mista e base só de incidentes em todas as métricas e o teste que proíbe filtro de natureza fora de comum.ts); L2, a entrada 113:acelerato-so-incidente em criterios-acelerato.ts com as 15 métricas e o T4. Cálculo só na biblioteca; Acelerato sem mistura com BusinessMap; sem dado de pessoa. Testes com 2 workers e carga abaixo de 4; mutantes numa cópia por git archive em mktemp -d. O back não sobe hoje. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/metricas/src/, packages/metricas/tests/, server/src/, server/tests/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E15.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 584901af1b9af6ca9795807147550af0e2e0ebee61eb3b4aad610a78e8a00b16 (7 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E8.1, E9.1, E9.2, E10.1, E12.1, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7 · outras delegações
- E13.8, E13.9, E13.10, E14.1, E14.2, E14.3, E15.1, E15.2, E16.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k597-l1/packages/metricas/src/acelerato/comum.ts` · existe
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
