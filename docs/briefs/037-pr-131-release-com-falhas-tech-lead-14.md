Agente destino: forge:tech-lead
Pedido: 037-pr-131-release-com-falhas
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.19

## Objetivo
O modo de demonstração não trava a tela quando o Worker do mock falha.

## Entregar
- "E2.19 (tech-lead): corpo e comando do PR do K-126 (fix/k126-worker-mock, review e QA aprovados no código da volta 2) e dos PRs do K-344 (fix/k344-recolhido-foco, portões completos) e do K-347 (fix/k347-log-5xx-sem-erro-cru, ainda sem portões: só o corpo marcado) para o assistente do app." (E2.19)
- (E2.19, E2) Só leitura e arquivos fora do repositório; sem commit e sem abrir PR. Três branches: fix/k126-worker-mock (pedido 037-pr-131-release-com-falhas; review e QA aprovados no último código com CI verde; depois só pareceres), fix/k344-recolhido-foco (pedido 097-resumo-filtro-time; review, QA e UX aprovados; o parecer de UX está sem rastreio em /home/rodrigoisensee/MetricasDSPD-052b/docs/ux/097-revisao-k344.md: diga se precisa de commit antes do PR e não o commite) e fix/k347-log-5xx-sem-erro-cru (pedido 011-metricas-tambem-disponiveis; empilhada na fix/k086-erro-sem-payload, ainda sem portões: escreva o corpo e marque que faltam review, QA e segurança). Para cada uma: forge-check pr <pedido> --ref origin/<branch> --base origin/develop; git merge-tree contra a origin/develop atual e contra os PRs abertos (gh pr list, uma consulta só); estado do CI do head com uma consulta gh run list --branch <branch> --limit 1 (sem laço). Escreva os corpos em /home/rodrigoisensee/pedidos-assistente/corpo-k126.md, corpo-k344.md e corpo-k347.md no padrão dos outros corpos da pasta (o que muda, provas, portões, regra 27a e 2a do dono se o forge-check pr só acusar a conferência, teto se passar de 150 linhas) e as linhas gh pr create --repo rodrigo-isensee/MetricasDSPD --base develop --head <branch> ... em /home/rodrigoisensee/pedidos-assistente/k126-k344-k347-abrir-pr.txt, com head de 40 caracteres, a ordem (o K-344 entra antes do K-334; o K-347 depois do K-086) e o que falta antes do merge. Arquivos temporários só no scratchpad da sessão.
- arquivos: nenhum no repositório

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (dono…" · outra
- "E1.2 (forge:…" · outra
- "E1.3 (forge:…" · outra
- "E1.4 (forge:…" · outra
- "E1.5 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.2b (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.3b (forge:…" · outra
- "E2.3c (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E2.4a (forge:…" · outra
- "E2.4b (forge:…" · outra
- "E2.5 (dono…" · outra
- "E2.5b (forge:…" · outra
- "E2.5c (forge:…" · outra
- "E2.6 (forge:…" · outra
- "E2.6b (forge:…" · outra
- "E2.7 (forge:…" · outra
- "E2.8 (forge:…" · outra
- "E2.9 (forge:…" · outra
- "E2.10 (react-…" · outra
- "E2.11 (tech-l…" · outra
- "E2.12 (qa-eng…" · outra
- "E2.13 (react-…" · outra
- "E2.14 (tech-l…" · outra
- "E2.15 (qa-eng…" · outra
- "E2.16 (react-…" · outra
- "E2.17 (tech-l…" · outra
- "E2.18 (qa-eng…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/k126-k344-k347-abrir-pr.txt` · espera: rc=0
- PQ-2 (cmd): `forge-check kanban` · espera: rc=0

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
