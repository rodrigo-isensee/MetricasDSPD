Agente destino: forge:tech-lead
Pedido: 113-como-ler-para-leigos
Tipo: review
Branch: fix/113-o1-wip   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: review   Cobre: E4.3
Revisar-sha: ce224f155aa3b41de36a4157ba1d259767d51eee

## Objetivo
review do O1 com o WIP de hoje.

## Entregar
- "E4.3 (tech-lead): review do O1 com o WIP de hoje." (E4.3)
- (E4.3) (E4) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-o1 (branch fix/113-o1-wip) (outro repositório: o front, head cb10bae0 (outro repositório)). URGENTE, homolog às 16h. Review do K-587 no head cb10bae0 (outro repositório): CartaoO1.tsx mostra no número grande o WIP de hoje (hoje.total); sem limite (hoje.limite igual a 0) aparece sem limite definido no lugar de 0 de 0; Dias dentro do limite vira linha secundária só com limite; a frase de leitura muda junto; testes novos em diaria.test.tsx. Confira que nenhum cálculo mudou e se limite igual a 0 é mesmo o sinal de sem limite no contrato. Grave o parecer na worktree. Devolva em até 15 minutos. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/reviews/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E4.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até c18039e30ed485d75ba3b329da3b27767c6b7af809dd685c16cd873a53593fdd (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0039
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E4.1, E4.2, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E8.1, E9.1, E9.2, E10.1 · outras delegações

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
