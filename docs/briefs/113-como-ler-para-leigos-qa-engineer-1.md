Agente destino: forge:qa-engineer
Pedido: 113-como-ler-para-leigos
Tipo: qa
Branch: feature/113-o4-o7-tipos   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: qa   Cobre: E5.3
Revisar-sha: ce224f155aa3b41de36a4157ba1d259767d51eee

## Objetivo
QA do O4 empilhado e do O7 em um gráfico.

## Entregar
- "E5.3 (qa-engineer): QA do O4 empilhado e do O7 em um gráfico." (E5.3)
- (E5.3) (E5) e (E6) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-graficos (branch feature/113-o4-o7-tipos) (outro repositório: o front, head 442e20cb (outro repositório), base gitlab-front/develop). QA do K-588 e do K-589: rode o vitest de ramos.test.tsx e semanal.test.tsx (2 workers) e o e2e OP-13 e OP-14 de b12-fluxo.spec.ts (1 worker, -g pelo título), carga abaixo de 4; confira a 375 e a 1280 px que o O4 abre empilhado e desmarca, e que o O7 mostra um gráfico só com uma legenda e a tabela com entrada e saída por mês; um mutante que volta o O4 desmarcado e outro que volta o O7 por tipo, numa cópia por git archive em mktemp -d. Grave o parecer na worktree. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/qa/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E5.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 1b26566dd79f9403b04e477bd02b93548f97b2c92767293400f3d8c5f34c11ad (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E4.1, E5.1, E5.2, E8.1, E9.1 · outras delegações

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
