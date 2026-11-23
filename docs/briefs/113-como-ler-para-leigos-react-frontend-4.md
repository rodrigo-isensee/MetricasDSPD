Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-o4-o7-tipos   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E5.5

## Objetivo
volta única do O4 e O7 (review A1 e UX O7-1).

## Entregar
- "E5.5 (react-frontend): volta única do O4 e O7 (review A1 e UX O7-1)." (E5.5)
- (E5.5) (E5) e (E6) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-graficos (branch feature/113-o4-o7-tipos) (outro repositório: o front, head 442e20cb (outro repositório)). URGENTE, homolog às 16h. Volta única do review E5.2 (reprovado) e da UX E5.4 (pareceres em docs/reviews/113-o4-o7-tipos.md e docs/ux/113-o4-o7-revisao.md na worktree; não os altere). Review A1: semanal.test.tsx:111 só confere os rótulos ago/2026 entrada e saída, sem valor; confira na tabela de Ver como tabela o número de saída de um tipo num mês em que difere da entrada (o mutante que desenha a entrada no lugar da saída tem de cair). UX O7-1: o eixo do O7 tem rótulos longos (jun/2026 entrada) que o gráfico pula; use rótulos curtos E e S em cada barra e o mês uma vez (ou o mês só na barra de entrada), sem mexer no componente Barras de outros gráficos se der. Rode semanal.test.tsx e ramos.test.tsx (2 workers) e o OP-14 (1 worker). Devolva em até 20 minutos. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/, e2e/tests/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E5.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 1b26566dd79f9403b04e477bd02b93548f97b2c92767293400f3d8c5f34c11ad (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E4.1, E4.2, E5.1, E5.2, E5.3, E5.4, E8.1, E9.1, E9.2, E10.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-graficos/web/src/features/operacional/components/CartaoO7.tsx` · existe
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
