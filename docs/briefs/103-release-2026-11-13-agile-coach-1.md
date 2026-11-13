Agente destino: forge:agile-coach
Pedido: 103-release-2026-11-13
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Cobre: E1.7

## Objetivo
Retrospectiva curta da release 103 (develop para homolog para main em 13/11, PRs 361 a 381), que chegou à main pelo PR 385 (merge commit na main, CI da main verde) depois de a sessão do Jarvis cair às 19:46 com o WSL saturado.

## Entregar
- "E1.7 (agile-…" (E1.7)
- (E1.7) Retrospectiva do pedido 103 pelo Histórico dele e pela linha do tempo do GitHub (PRs 378 a 385): o que atrasou (merges pela conta do dono durante os portões criaram branches fantasma; hook do gh pr create lento; pronto que caiu por pressão de memória; queda da sessão com worktrees em /tmp), o que funcionou (assistente do app abrindo e mesclando com --match-head-commit; regra 27a). Use forge-check retro e forge-placar como a skill manda; dado e candidatas a melhoria, sem regra nova na linha. Grave a retrospectiva onde a ferramenta pede, no repositório principal /home/rodrigoisensee/Metricas/MetricasDSPD (branch docs/jarvis-2026-10-23, que NÃO se envia: commit local só, sem push). Devolva a linha resumo: do forge-placar literal. Nada em /tmp; leve na máquina.
- (E2) (E3) Nada aqui.

## Ler
- comece por `forge-check proximo 103-release-2026-11-13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/103-release-2026-11-13.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 103-release-2026-11-13 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/103-release-2026-11-13.md; valem todas, leia-as nas fontes)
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
- "E1.8 (tech-l…" · outra
- "E1.9 (securi…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/jarvis-2026-10-23` igual ao head local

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
