Agente destino: forge:react-frontend
Pedido: 109-pendencias-de-dado
Tipo: codigo
Branch: fix/109-k416-alvo-toque   Base: develop   Base-sha: 790a136a6e73a75ee2d46a1e053b7e3f1384b435
Etapa: codigo   Cobre: E1.12

## Objetivo
Volta 2 do K-416: o índice fixo não pode cobrir alvos de outras seções.

## Entregar
- "E1.12 (react-frontend): volta 2 do K-416: o índice sticky cobre alvos da Sustentação no CI do #553 (COMP-01 em complementares.spec.ts:48 e espera-invisivel-nos-paineis.spec.ts:82, axe target-size partiallyObscured)." (E1.12)
- (E1.12, E5) (E1) (E2) (E3) (E4) (E6) nada aqui. (E5) Na worktree /home/rodrigoisensee/MetricasDSPD-092 (branch fix/109-k416-alvo-toque, head 9ebb7c6e), só com Edit/Write: o CI do #553 reprovou, de forma determinística, dois testes da Sustentação, onde o mesmo IndiceDeSecoes aparece (/home/rodrigoisensee/pedidos-assistente/fila326-ASSISTENTE-k416-ci.txt; log em ~/.metricas-k416/ci-553.log): COMP-01 (e2e/tests/complementares.spec.ts:48, botão Sobre a janela fixa em selos-EI-SUST) e e2e/tests/espera-invisivel-nos-paineis.spec.ts:82 (link ajuda#criterios em aviso-criterio), ambos axe target-size com alvo parcialmente coberto depois da rolagem. Ache a causa pelo código (índice sticky com top = cabeçalho + filtros cobrindo os alvos rolados, ou foco e rolagem do axe) e corrija sem perder o que o K-416 resolveu no Apontamento (CT-65 escuro). Diga a causa, o que mudou e o comando exato de medida para os 3 specs. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox. Sem commit.
- arquivos: web/src/, e2e/tests/

## Ler
- comece por `forge-check proximo 109-pendencias-de-dado` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/109-pendencias-de-dado.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 109-pendencias-de-dado até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/109-pendencias-de-dado.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.2"
- "E1.3"
- "E1.4"
- "E1.5"
- "E1.6"
- "E1.7"
- "E1.8"
- "E1.9"
- "E1.10"
- "E1.11"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e web/src/features/operacional/IndiceDeSecoes.tsx`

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
