Agente destino: forge:tech-lead
Pedido: 113-como-ler-para-leigos
Tipo: review
Branch: feature/113-textos-operacional   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: review   Cobre: E1.3
Revisar-sha: ce224f155aa3b41de36a4157ba1d259767d51eee

## Objetivo
review dos textos para leigos do Operacional.

## Entregar
- "E1.3 (tech-lead): review dos textos para leigos do Operacional." (E1.3)
- (E1.3) (E1) (E2) (E7) aqui. (E3) o dono valida na homolog. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-textos (branch feature/113-textos-operacional) (outro repositório: o front, head aca608e6 (outro repositório)). URGENTE, homolog às 16h. Review dos textos do K-586 e do K-590 no head aca608e6 (outro repositório): só texto em web/src/features/operacional/notas.ts, web/src/features/complementares/notas.ts e web/src/content/termos.ts, mais o teste do O14. Confira que nenhum cálculo, número, regra ou rótulo usado por teste mudou; que nenhuma frase fala de pessoa; que o O5 bate com packages/metricas/src/businessmap/o5.ts (mediana das razões por item e soma das horas de trabalho sobre a soma das horas do ciclo); e que os termos P50, P85 e P95 estão explicados. Grave o parecer na worktree. Devolva em até 15 minutos. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/reviews/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E1.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 33fb51734351c1fea6cc27f42d79251338a2a7c0e201566d7194caa3d98d3ebf (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0039
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E4.1, E4.2, E4.3, E4.4, E4.5, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E8.1, E9.1, E9.2, E10.1, E12.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-textos/web/src/content/termos.ts` · existe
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
