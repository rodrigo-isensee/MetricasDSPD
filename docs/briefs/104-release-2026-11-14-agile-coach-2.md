Agente destino: forge:agile-coach
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.7

## Objetivo
O time aprende com os erros da release 104 e fecha o pedido com a retrospectiva gravada.

## Entregar
- "E1.7 (agile-coach): retrospectiva curta da release." (E1.7)
- (E1.7, E1) (E2) e (E3) nada aqui: outras etapas. Retrospectiva da release 104 (PR 417 mesclado na main às 15:21 de 14/11) na pasta /home/rodrigoisensee/Metricas/MetricasDSPD, no mesmo formato de docs/retrospectivas/2026-11-13-103-release-2026-11-13.md. Fontes: o ## Histórico de docs/pedidos/104-release-2026-11-14.md, forge-check retro, forge-placar e forge-check escape. Entram como dado e candidatas (sem regra nova escrita na linha; a decisão de manter ou reverter é do time pela R-DECISAO): as linhas ERRO-JARVIS e Melhoria vista de 14/11 nos pedidos 104, 097, 102, 087 e 075; em especial: PRs 411 e 412 mesclados cedo; perf do PR 414 vermelho duas vezes até o fix/104-perf-tipo; roteiro reprovado três vezes; worktrees dadas a dois agentes ao mesmo tempo (052f, 052h e 052c, 041b); branch criada na base errada pelo .git/config.lock antigo (K-143, K-338); K-334 empilhado na parte errada; arquivos fora da lista em briefs de volta; conferência de entrega que a ferramenta não grava depois dos portões (K-345); suíte pesada única quebrada com 10 agentes até a decisão a do dono (até 2); hook de conformidade recusando $? e chaves em comandos de leitura. Escreva docs/retrospectivas/2026-11-14-104-release-2026-11-14.md; a linha da retrospectiva no pedido é do Jarvis: diga no relatório o texto exato que a ferramenta pede. Não faça commit (o Jarvis commita o quadro e o pedido; o arquivo da retrospectiva vai no PR de documentos do Jarvis). Relatório curto com a linha resumo: do forge-placar copiada como está.
- arquivos: docs/retrospectivas/2026-11-14-104-release-2026-11-14.md

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até 398677f5ce9ddd9269908ce08df1e2d91363623c63a2994a11c88b856e1e4d66 (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024
- Erro recorrente deste destino (forge-check, 30 dias): base em 3 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): implementacao em 3 entregas · evita: rode a suíte inteira e cada prova antes do relatório (R-PROVA)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.8 (devops…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (qa-eng…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (tech-l…" · outra
- "E1.13 (devops…" · outra
- "E1.45 (agile-…" · outra
- "E1.50 (tech-l…" · outra
- "E1.55 (tech-l…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `test -s docs/retrospectivas/2026-11-14-104-release-2026-11-14.md` · espera: rc=0
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
