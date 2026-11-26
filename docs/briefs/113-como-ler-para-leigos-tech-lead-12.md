Agente destino: forge:tech-lead
Pedido: 113-como-ler-para-leigos
Tipo: review
Branch: feature/113-acelerato-incidente   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: review   Cobre: E15.4
Revisar-sha: b9174a6930d768f95c0fd858a3027fe64a356e31

## Objetivo
review do K-597 L1 e L2, Acelerato só com Incidente.

## Entregar
- "E15.4 (tech-lead): review do K-597 L1 e L2, Acelerato só com Incidente." (E15.4)
- (E15.4) (E15) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E16) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k597-l1 (branch feature/113-acelerato-incidente) (base origin/develop ce224f15, head b9174a69). Review do K-597 (decisão 7a do dono: todo cálculo do Acelerato conta só Incidente), commits 5c420f82 (L1) e b9174a69 (L2), contra o desenho /home/rodrigoisensee/MetricasDSPD-wt/k597-incidente/docs/architecture/113-acelerato-so-incidente.md. Confira: filtro único NATUREZA_CONTADA dentro de selecionarAC (comum.ts), sem filtro de natureza em outro arquivo (O17 e S8 sem o próprio); natureza nula fica fora; teste de paridade base mista x só incidentes em todas as métricas; marca 113:acelerato-so-incidente em criterios-acelerato.ts com as métricas afetadas (T2.6); cálculo só na biblioteca; sem mistura com BusinessMap; sem dado de pessoa. Os 2 arquivos do server foram commitados sem prettier (a base já estava fora do padrão): aponte se o format:check da CI barra. Classe N. O back não sobe hoje. Grave o parecer na worktree. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/reviews/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E15.4` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até e17a02eb7ab1f7a9a69a345ee59ebcc8d328b8b7f24d6b94c760e72b434d9a1f (13 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E8.1, E8.2, E9.1, E9.2, E10.1, E12.1, E13.1, E13.2, E13.3, E13.4, E13.5 · outras delegações
- E13.6, E13.7, E13.8, E13.9, E13.10, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E16.1 · outras delegações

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
