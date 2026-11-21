Agente destino: forge:agile-coach
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.39

## Objetivo
Retrospectiva parcial da manhã de 21/11 (pedidos 111 e 112): os erros do Jarvis e do fluxo desde as 03:45 e o que muda.

## Entregar
- "E2.39 (agile-coach): retrospectiva parcial da manhã de 21/11 (pedidos 111 e 112)." (E2.39)
- (E2.39, E2) (E1) nada aqui. (E3) nada aqui. (E2) Escreva a retrospectiva parcial em docs/retros/112-parcial-21-11-manha.md (novo), no formato da anterior docs/retros/111-parcial-21-11-madrugada.md, a partir do Histórico dos pedidos docs/pedidos/111-taticas-estrategicas-e-telas.md e docs/pedidos/112-prontos-e-recomendados.md (linhas de 2026-11-21 desde 03:45, sobretudo as ERRO-JARVIS e as reprovações): (1) K-479 feito no repositório errado (o brief não nomeou o repositório do incidente); (2) escopo de arquivos declarado em pastas que não batiam (K-468) e caminho errado de arquivo (K-477); (3) liberação de prettier aplicada ao server, fora do format:check (K-468); (4) a 0.5.0 levava L3 e O14 e o brief do K-469 não avisou; (5) o forge-check docs rodado no checkout do Jarvis, atrás da develop, dando rc 1 falso em quase todo relatório; (6) o lote do L6 repetido só com o pronto do server, e a develop ficou com o teste de paridade do web vermelho (pego no K-482); (7) o sandbox não deixa os agentes gravarem o índice das worktrees do back, e o assistente commita; (8) a carga da máquina com agentes rodando cobertura em paralelo derrubou o pronto do L6 por tempo; (9) o que funcionou: voltas únicas com os três portões, deltas curtos, decisões técnicas registradas sem perguntar ao dono. Para cada lição: o que aconteceu, a evidência (linha do histórico), a ação (no projeto, ou sugestão ao Forge pela skill contribuir-com-o-forge, sem editar o Forge) e quem faz. Métricas de fluxo da manhã com a skill kanban-metricas, só com o que o KANBAN.md e os históricos dão. Grave só esse arquivo; o Jarvis commita.
- arquivos: docs/retros/112-parcial-21-11-manha.md

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.39` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): base em 3 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): implementacao em 3 · evita: rode a suíte inteira e cada prova antes do relatório (R-PROVA)
- Erro recorrente (30 dias): escopo em 3 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/Metricas/MetricasDSPD/docs/retros/111-parcial-21-11-madrugada.md` · existe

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
