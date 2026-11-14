Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.63

## Objetivo
A rodada de restauração da CI espera o banco pronto de verdade antes de migrar.

## Entregar
- "E1.63 (tech-lead): corpo e comando do PR do K-343 (fix/k343-restauracao-pg, portões completos)." (E1.63)
- (E1.63, E1) (E2), (E3) e (E4) nada aqui: outras etapas. Só leitura e arquivos fora do repositório; sem commit e sem abrir PR. A fix/k343-restauracao-pg (pedido 102-forge-0460; workflow restauracao.yml espera o banco por TCP, mesma correção do K-143) tem review, QA, segurança e devops aprovados. Rode forge-check pr 102-forge-0460 --ref origin/fix/k343-restauracao-pg --base origin/develop, git merge-tree contra a origin/develop e contra as branches dos PRs abertos 418 a 428 (lista em /home/rodrigoisensee/pedidos-assistente/fila-pos-104-v2.txt; atenção ao CHANGELOG com o 421, K-143) e veja o CI do head (gh run list --branch fix/k343-restauracao-pg). Escreva /home/rodrigoisensee/pedidos-assistente/corpo-k343.md no padrão dos outros corpos (o que muda, provas, portões, ## Sem teste do workflow com a prova do próximo disparo manual que o QA descreveu, regra 27a e 2a do dono se o forge-check pr só acusar a conferência; o review recomendou um disparo manual do workflow depois do merge) e /home/rodrigoisensee/pedidos-assistente/k343-abrir-pr.txt com a linha gh pr create --repo rodrigo-isensee/MetricasDSPD --base develop --head fix/k343-restauracao-pg ..., o head de 40 caracteres, a posição na fila e o que falta antes do merge. Arquivos temporários só no scratchpad da sessão.
- arquivos: nenhum no repositório

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até ba8d976777e69130f05ee0db33acc6aaff747be13a7411000314855036cd06e0 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assist…" · outra
- "E1.2 (tech-l…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (tech-l…" · outra
- "E1.5 (agile-…" · outra
- "E1.6 (tech-l…" · outra
- "E1.7 (node-b…" · outra
- "E1.8 (tech-l…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (devops…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (qa-eng…" · outra
- "E1.13 (tech-l…" · outra
- "E1.14 (tech-l…" · outra
- "E1.15 (devops…" · outra
- "E1.16 (tech-l…" · outra
- "E1.17 (qa-eng…" · outra
- "E1.18 (securi…" · outra
- "E1.19 (tech-l…" · outra
- "E1.20 (devops…" · outra
- "E1.21 (tech-l…" · outra
- "E1.22 (securi…" · outra
- "E1.23 (qa-eng…" · outra
- "E1.24 (devops…" · outra
- "E1.25 (tech-l…" · outra
- "E1.26 (securi…" · outra
- "E1.27 (qa-eng…" · outra
- "E1.28 (node-b…" · outra
- "E1.29 (tech-l…" · outra
- "E1.30 (qa-eng…" · outra
- "E1.31 (node-b…" · outra
- "E1.32 (tech-l…" · outra
- "E1.33 (agile-…" · outra
- "E1.34 (devops…" · outra
- "E1.35 (devops…" · outra
- "E1.36 (node-b…" · outra
- "E1.37 (devops…" · outra
- "E1.38 (devops…" · outra
- "E1.39 (node-b…" · outra
- "E1.40 (tech-l…" · outra
- "E1.41 (securi…" · outra
- "E1.42 (tech-l…" · outra
- "E1.43 (securi…" · outra
- "E1.44 (devops…" · outra
- "E1.45 (devops…" · outra
- "E1.46 (devops…" · outra
- "E1.47 (tech-l…" · outra
- "E1.48 (securi…" · outra
- "E1.49 (qa-eng…" · outra
- "E1.51 (devops…" · outra
- "E1.52 (tech-l…" · outra
- "E1.53 (securi…" · outra
- "E1.54 (qa-eng…" · outra
- "E1.56 (qa-eng…" · outra
- "E1.57 (node-b…" · outra
- "E1.58 (qa-eng…" · outra
- "E1.59 (devops…" · outra
- "E1.60 (tech-l…" · outra
- "E1.61 (securi…" · outra
- "E1.62 (tech-l…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/k343-abrir-pr.txt` · espera: rc=0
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
