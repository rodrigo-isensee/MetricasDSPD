Agente destino: forge:agile-coach
Pedido: 102-forge-0460
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Cobre: E1.33

## Objetivo
Conciliar o quadro KANBAN.md com o estado real do GitHub e dos pedidos depois da noite de 13 para 14/11 (PRs 383 a 409).

## Entregar
- "E1.33 (agile…" (E1.33)
- (E1.33) No repositório principal /home/rodrigoisensee/Metricas/MetricasDSPD (branch docs/jarvis-2026-10-23, que NÃO se envia): leia gh pr list --state all para os PRs 383 a 409 e o fim do Histórico dos pedidos 097, 099 e 102. Mova para Pronto o que entrou na develop (com o PR), para Aguardando o que está aberto na fila de merge, atualize Em andamento (sem worktree em /tmp; as worktrees estão em ~/MetricasDSPD-052b a -052h, -056, -056d e ~/Metricas/MetricasDSPD-041 e -041b) e mantenha na Entrada os cartões novos K-318 a K-326. Use forge-check kanban e forge-check movimento como a skill manda. Edite só o KANBAN.md e o historico.md do quadro se a ferramenta pedir; commit local só desses arquivos, sem push. Leve, nada em /tmp.
- arquivos: KANBAN.md, docs/kanban/

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): base em 3 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): implementacao em 3 entregas · evita: rode a suíte inteira e cada prova antes do relatório (R-PROVA)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E1.2 …" · outra
- "E1.3 …" · outra
- "E1.4 …" · outra
- "E1.5 …" · outra
- "E1.6 …" · outra
- "E1.7 …" · outra
- "E1.8 …" · outra
- "E1.9 …" · outra
- "E1.10 …" · outra
- "E1.11 …" · outra
- "E1.12 …" · outra
- "E1.13 …" · outra
- "E1.14 …" · outra
- "E1.15 …" · outra
- "E1.16 …" · outra
- "E1.17 …" · outra
- "E1.18 …" · outra
- "E1.19 …" · outra
- "E1.20 …" · outra
- "E1.21 …" · outra
- "E1.22 …" · outra
- "E1.23 …" · outra
- "E1.24 …" · outra
- "E1.25 …" · outra
- "E1.26 …" · outra
- "E1.27 …" · outra
- "E1.28 …" · outra
- "E1.29 …" · outra
- "E1.30 …" · outra
- "E1.31 …" · outra
- "E1.32 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e KANBAN.md` · o quadro conciliado, com commit local (a branch não se envia)

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
