Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: fix/113-o1-wip   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E4.2

## Objetivo
K-587, o número grande do O1 passa a ser o WIP de hoje.

## Entregar
- "E4.2 (react-frontend): K-587, o número grande do O1 passa a ser o WIP de hoje." (E4.2)
- (E4.2) (E4) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-o1 (branch fix/113-o1-wip) (outro repositório: o front, remoto gitlab-front, base gitlab-front/develop 3e31eed (outro repositório); links de node_modules para front-if-d5). Correção do dono (decisão 3a): no cartão Trabalho em progresso e limite (O1, web/src/features/operacional/components/CartaoO1.tsx), o número grande hoje é Dias dentro do limite (linhas 52 a 65) e aparece 0 de 0 quando o time não tem limite configurado, o que se lê como 0 itens. O número grande passa a ser o WIP de hoje (hoje.total, o mesmo da frase Hoje há N itens e das barras Fila e Execução); quando não houver limite, aparece sem limite definido no lugar de 0 de 0; Dias dentro do limite fica como informação secundária só quando há limite. Nenhum cálculo muda. Testes com o caso no nome (vitest com 2 workers; e2e do O1 com 1 worker), carga abaixo de 4. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/, e2e/tests/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E4.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 1b26566dd79f9403b04e477bd02b93548f97b2c92767293400f3d8c5f34c11ad (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E4.1, E5.1, E5.2, E5.3, E5.4, E8.1, E9.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-o1/web/src/features/operacional/components/CartaoO1.tsx` · existe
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
