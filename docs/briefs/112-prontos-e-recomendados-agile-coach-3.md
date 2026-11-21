Agente destino: forge:agile-coach
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.89

## Objetivo
Retrospectiva parcial do trabalho feito sem o GitDev, para o time errar menos no próximo bloco.

## Entregar
- "E1.89 (agile-coach): retrospectiva parcial do bloco sem GitDev (21/11 09:28 em diante)." (E1.89)
- (E1.89, E1) (E2) nada aqui. (E3) nada aqui. (E1) Leia o Histórico do docs/pedidos/112-prontos-e-recomendados.md e do docs/pedidos/111-taticas-estrategicas-e-telas.md do checkout principal /home/rodrigoisensee/Metricas/MetricasDSPD (só leitura) desde 2026-11-21 09:28, quando o GitDev ficou fora, e a auditoria docs/kanban/112-auditoria-entrada.md. Escreva com Write a retrospectiva parcial em docs/retros/112-parcial-21-11-sem-gitdev.md, no formato da docs/retros/112-parcial-21-11-manha.md: o que andou (itens prontos na máquina sem envio), as linhas ERRO-JARVIS do bloco (cartões antigos já entregues K-475, K-291 e K-439; brief sem conferir que a base tinha o código ou a dependência, K-465 e K-446; brief que pede comando ao arquiteto, que não tem shell; brief que atribuiu texto ao documento errado no K-505), a taxa por brief e no máximo 5 lições acionáveis, cada uma com dono e onde vale (projeto ou sugestão à fábrica pelo caminho de contribuição, sem editar nada da fábrica). Inclua as métricas de fluxo que der para medir com o que está no pedido e no quadro (itens prontos sem envio e há quanto tempo). Não edite o KANBAN.md nem os pedidos. Sem commit, sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/retros/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.89` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 522fa55869e553555343f0f96a578ed3d7feb3041542c7b3abcec33ea37801ae (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0032, ADR 0034
- Erro recorrente (30 dias): base em 3 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): implementacao em 3 · evita: rode a suíte inteira e cada prova antes do relatório (R-PROVA)
- Erro recorrente (30 dias): escopo em 3 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E1.57, E1.58, E1.59, E1.60, E1.61, E1.63, E1.69, E1.70, E1.71, E1.72, E1.73, E1.74, E1.75, E1.76, E1.77, E1.78, E1.79, E1.80, E1.81, E1.82, E1.83, E1.84, E1.85, E1.86, E1.87, E1.88, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7 · outras delegações
- E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47 · outras delegações
- E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/Metricas/MetricasDSPD/docs/retros/112-parcial-21-11-manha.md` · existe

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
