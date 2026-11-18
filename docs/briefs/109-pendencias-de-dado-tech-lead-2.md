Agente destino: forge:tech-lead
Pedido: 109-pendencias-de-dado
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.9

## Objetivo
Review do K-416 corrigido pela medida.

## Entregar
- "E1.9 (tech-lead): review do K-416 corrigido (diff sem commit na 092), em paralelo à medida local." (E1.9)
- (E1.9, E5) (E1) (E2) (E3) (E4) (E6) nada aqui. (E5) Grave docs/reviews/109-k416-alvo-toque-r2.md no repositório principal: revise o git diff ainda sem commit na worktree /home/rodrigoisensee/MetricasDSPD-092 (web/src/features/operacional/IndiceDeSecoes.tsx com índice sticky abaixo do cabeçalho e dos filtros, e o teste em indice.test.tsx) contra o CT-65 escuro de e2e/tests/apontamento-qa.spec.ts:719-798; e contra a medida em /home/rodrigoisensee/pedidos-assistente/fila296-ASSISTENTE-sonda-prova-k416.txt (parte fila295): diga se resolve o cabeçalho fixo cobrindo o índice, sem quebrar celular e tema claro, e o que o CI deve conferir. Git só leitura, sem pnpm, sem dangerouslyDisableSandbox. Classe T. Sem commit.
- arquivos: docs/reviews/

## Ler
- comece por `forge-check proximo 109-pendencias-de-dado` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/109-pendencias-de-dado.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 109-pendencias-de-dado até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/109-pendencias-de-dado.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.2"
- "E1.3"
- "E1.4"
- "E1.5"
- "E1.6"
- "E1.7"
- "E1.8"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/reviews/109-k416-alvo-toque-r2.md`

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
