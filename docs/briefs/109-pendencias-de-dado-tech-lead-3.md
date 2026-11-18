Agente destino: forge:tech-lead
Pedido: 109-pendencias-de-dado
Tipo: codigo
Branch: fix/109-k416-alvo-toque   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: codigo   Cobre: E1.11

## Objetivo
Delta do review do K-416 depois da volta 1.

## Entregar
- "E1.11 (tech-lead): delta do review do K-416 depois da volta 1 (dcc54314), parecer na própria branch." (E1.11)
- (E1.11, E5) (E1) (E2) (E3) (E4) (E6) nada aqui. (E5) Na worktree /home/rodrigoisensee/MetricasDSPD-092, revise só o delta entre 72691cd8 e dcc54314 (git diff, só leitura) contra os achados A1 a A3 de docs/reviews/109-k416-alvo-toque-r2.md do repositório principal e contra a medida em /home/rodrigoisensee/pedidos-assistente/fila302-ASSISTENTE-k416-volta1.txt (logs em ~/.metricas-k416/v3). Grave o parecer em docs/reviews/109-k416-alvo-toque-r3.md da própria worktree, com o commit dcc54314: aprovado ou o que falta. Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox. Classe T. Sem commit.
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
- "E1.9"
- "E1.10"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/reviews/109-k416-alvo-toque-r3.md`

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
