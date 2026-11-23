Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-o4-o7-tipos   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E5.1

## Objetivo
K-588 e K-589, O4 empilhado por tipo e O7 em um gráfico só.

## Entregar
- "E5.1 (react-frontend): K-588 e K-589, O4 empilhado por tipo e O7 em um gráfico só." (E5.1)
- (E5.1) (E5) e (E6) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E7) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-graficos (branch feature/113-o4-o7-tipos) (outro repositório: o front, remoto gitlab-front, base gitlab-front/develop 3e31eed (outro repositório); links de node_modules para front-if-d5). Duas correções do dono no Operacional, no mesmo agente e na mesma branch (área de gráficos por tipo). K-588: o O4 Vazão semanal (web/src/features/operacional/components/CartaoO4.tsx) abre com a caixa Empilhar por tipo já marcada (o usuário ainda desmarca); confira a legenda com os tipos, Ver como tabela e a linha da mediana. K-589: o O7 Entrada x saída por tipo vira um gráfico só, com os tipos em cores na mesma barra: por mês, entrada e saída lado a lado, cada uma empilhada por tipo (Bug, Item de trabalho, Incidente etc.), mesma cor por tipo nas duas barras, uma legenda; a tabela e a meta (saída maior ou igual à entrada por tipo no trimestre) seguem conferíveis. Reuse o componente de barras agrupadas e empilhadas que já existe, se houver. Nenhum cálculo muda. Testes com o caso no nome (vitest com 2 workers; e2e do O4 e do O7 com 1 worker), carga abaixo de 4. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/, e2e/tests/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E5.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 7beca96c97bce648d552738e97ae1e1327b9697ee61031ed3b3f13f48f21b650 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E4.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-graficos/web/src/features/operacional/components/CartaoO4.tsx` · existe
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
