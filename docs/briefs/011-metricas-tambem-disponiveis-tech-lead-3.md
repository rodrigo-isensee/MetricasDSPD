Agente destino: forge:tech-lead
Pedido: 011-metricas-tambem-disponiveis
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E3.9

## Objetivo
O coletor nunca deixa dado de pessoa vazar por log, erro ou campo fora da lista permitida.

## Entregar
- "E3.9 (tech-lead): corpo e comando dos PRs do K-086 e do K-089 para o assistente do app. - E1.2/" (E3.9)
- (E3.9) Só leitura e arquivos fora do repositório; sem commit e sem abrir PR. Dois PRs com portões completos, pedido 011-metricas-tambem-disponiveis: K-086 (fix/k086-erro-sem-payload; review, QA e segurança aprovados, CI verde) e K-089 (fix/k089-allowlist-proibidos; só testes; o review está em andamento: se ainda não tiver parecer, escreva o corpo e marque que falta o review). Para cada um, rode forge-check pr 011-metricas-tambem-disponiveis --ref origin/<branch> --base origin/develop e git merge-tree contra a origin/develop atual e contra as branches dos PRs abertos (gh pr list). Escreva /home/rodrigoisensee/pedidos-assistente/corpo-k086.md e corpo-k089.md no padrão dos outros corpos da pasta (o que muda, provas, portões, regra 27a e 2a do dono se o forge-check pr só acusar a conferência; o K-347 fica como cartão próprio) e as linhas gh pr create --repo rodrigo-isensee/MetricasDSPD --base develop --head <branch> ... em /home/rodrigoisensee/pedidos-assistente/k086-k089-abrir-pr.txt, com head de 40 caracteres, a ordem e o que falta antes do merge. Arquivos temporários só no scratchpad da sessão.
- arquivos: nenhum no repositório

## Ler
- comece por `forge-check proximo 011-metricas-tambem-disponiveis` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/011-metricas-tambem-disponiveis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 011-metricas-tambem-disponiveis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/011-metricas-tambem-disponiveis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E3.1 (forge:…" · outra
- "E3.2 (forge:…" · outra
- "E3.3 (node-b…" · outra
- "E3.4 (qa-eng…" · outra
- "E3.5 (tech-l…" · outra
- "E3.6 (qa-eng…" · outra
- "E3.7 (securi…" · outra
- "E3.8 (tech-l…" · outra
- "E9.2 (dono…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/k086-k089-abrir-pr.txt` · espera: rc=0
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
