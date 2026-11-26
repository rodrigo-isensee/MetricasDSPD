Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.2

## Objetivo
K-662: O9 com os relógios certos nos textos e front na versão dos pacotes da API.

## Entregar
- "E2.2 (react-frontend): K-662: O9 com os relógios certos nos textos (decisão 32a) e front na versão dos pacotes que a API usa." (E2.2)
- (E2.2) Parecer docs/qa/115-operacional.md D1 e D10 (neste repositório MetricasDSPD). No O9, rótulos, frase, selo e nota dizem que o Ciclo conta do início do trabalho e a Equipe do compromisso; a API 0.6.0 (decisão 32a do pedido 113) calcula Equipe pela saída do backlog e Ciclo pelo compromisso. Ajuste os textos do O9 ao cálculo real, em linguagem para leigo, e leve o front a usar metricas e mock na mesma versão publicada que a API usa (hoje presos em 0.5.0; confira a versão publicada no registro pelo package.json do back, sem inventar), corrigindo o que a troca quebrar nos testes do O9. Se a troca de versão quebrar outros painéis além do O9, pare e relate a lista, sem consertar. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-k662 (branch fix/115-k662-o9-relogios, base develop do front 039a6ac2 (outro repositório)). Vitest só dos arquivos tocados e do operacional, com 1 worker; typecheck e prettier dos arquivos; NÃO rode o pnpm run pronto inteiro (o assistente roda no lote). Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar. Sem commit.
- (E2.2) (E1) aqui, cálculo e versão. (E2) aqui, texto do O9. (E3) nada aqui.
- arquivos: web/src/features/operacional/, web/package.json, pnpm-lock.yaml

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1 · outras delegações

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
