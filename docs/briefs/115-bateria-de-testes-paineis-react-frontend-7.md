Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.23

## Objetivo
K-662: ajustar os testes que a troca para metricas e mock 0.6.0 quebrou.

## Entregar
- "E2.23 (react-frontend): K-662, testes quebrados pela troca de metricas e mock para 0.6.0 (calibração e sustentação)." (E2.23)
- (E2.23) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-k662 (branch fix/115-k662-o9-relogios), o assistente subiu @metricas-dspd/metricas e mock de 0.5.0 para 0.6.0 (web/package.json e lockfile, sem commit; seus textos do O9 também sem commit). O vitest de web/src/features com --maxWorkers=1 deu 4 falhas em 2 arquivos: src/features/coleta/calibracao.test.tsx:167 e src/features/sustentacao/sustentacao.test.tsx:217, :243 e :289 (log em /home/rodrigoisensee/pedidos-assistente/k662-vitest-1149/vitest.log). Descubra a causa de cada uma (mudança de dado ou de regra da 0.6.0: amostra pequena com valor e aviso, decisão 4a, ou campo novo) e ajuste o teste ao comportamento novo correto, sem afrouxar o que ele prova; se a falha mostrar um defeito de tela (o front mostrando algo errado com a 0.6.0), conserte a tela e diga. Não mude o web/package.json nem o lockfile. Rode o vitest de web/src/features inteiro com --maxWorkers=1 no fim; NÃO rode o pnpm run pronto inteiro. Sem commit.
- (E2.23) (E1) aqui, versão. (E2) aqui, O9. (E3) nada aqui.
- arquivos: web/src/features/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.23` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-k662/package.json · existe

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
