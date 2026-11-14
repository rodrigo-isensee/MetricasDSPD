Agente destino: forge:agile-coach
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.45

## Objetivo
O quadro mostra o estado real: nada já entregue aparece como a fazer.

## Entregar
- "E1.45 (agile-coach): alinhar o KANBAN.md com a develop: cartões já mesclados saem de Pronto para fazer, Em andamento e Entrada para Pronto; os velhos sem dono ativo ficam com recomendação; forge-check kanban verde." (E1.45)
- (E1.45, E1) (E2) e (E3) nada aqui: outras etapas. Na pasta /home/rodrigoisensee/Metricas/MetricasDSPD, edite só o KANBAN.md. Ele está defasado: em Pronto para fazer há cartões já mesclados na develop (pelo menos K-318 #394, K-319 #398, K-308 #389, K-303 #390, K-299 #395, K-297 #396, K-275); K-120 parece resolvido pelo E2E_PORTA em e2e/playwright.config.ts (confira). Compare `git log --oneline origin/develop -200` (só leitura, sem fetch) com as colunas Pronto para fazer, Em andamento, Code review e Entrada; mova para Pronto, com a hora de hoje e a obs "Na develop (#PR)", cada cartão cuja entrega está na develop. Os de Em andamento desde outubro (K-216, K-182, K-129, K-164, K-074, K-104): não mova; liste com sua recomendação no relatório. Não toque em QA, Aguardando sua validação nem Bloqueado. Edite uma linha por vez com Edit (o Jarvis também edita o arquivo; se a edição falhar, releia e refaça). Sem commit (o Jarvis commita). Rode forge-check kanban no fim.
- arquivos: KANBAN.md

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até 0aae8697626b344931d0aa802d53e609ae937c2afd092932e80c9e0786f4b75e (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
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
- "E1.7 (agile-…" · outra
- "E1.8 (devops…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (qa-eng…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (tech-l…" · outra
- "E1.13 (devops…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `forge-check kanban` · espera: rc=0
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
