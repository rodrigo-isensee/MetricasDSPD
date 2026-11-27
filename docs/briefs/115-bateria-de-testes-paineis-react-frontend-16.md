Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.45

## Objetivo
Volta do lote do front de K-662 e textos do Tático.

## Entregar
- "E2.45 (react-frontend): volta do lote do front de K-662 e textos do Tático: cobertura de ramos 99,98% e três falhas de e2e fora da lista conhecida." (E2.45)
- (E2.45) (E2) O lote do assistente juntou a develop do front 0ac6217 (outro repositório) com fix/115-k662-o9-relogios em 3212f182 (outro repositório) e fix/115-k660-textos-tatico em 16c81b44 (outro repositório) e ficou vermelho: (1) pnpm run pronto do web: cobertura de ramos 99,98%, abaixo de 100%; (2) e2e com 1 worker, 3 falhas fora da lista conhecida: intensivo-filtros.spec.ts:367 IF-C-sustentacao-15 e -16 (page.reload com timeout de 30 s) e intensivo-sistemico.spec.ts:167 SIS-CONS-02 Leia junto, todos os links dos quatro painéis levam ao cartão certo (predicado não ficou verdadeiro em 90 s). Logs em /home/rodrigoisensee/pedidos-assistente/tat-front-2103 (só leitura). Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico (branch fix/115-k660-textos-tatico, com node_modules), junte a branch do K-662 numa branch local de diagnóstico, ache o ramo descoberto (relatório de cobertura) e escreva o teste na branch que o introduziu; para o SIS-CONS-02, diga se algum link Leia junto dos textos novos do Tático ou do O9 aponta a cartão que não existe ou não fica visível (defeito real, corrija na branch dona) ou se é carga (rode o teste sozinho); idem para os dois IF-C-sustentacao. Antes de cada vitest ou e2e confira uptime e só rode com o load1 abaixo de 9, com um laço que espera a carga baixar; --maxWorkers=1 e e2e com 1 worker. Commits locais nas branches donas, sem push; diga ao Jarvis os heads novos e o que o lote deve rodar. Apague a branch local de diagnóstico.
- (E2.45) Os demais lotes do front do 115 ficam fora. (E1) (E3) nada aqui.
- arquivos: web/src/features/tatico/, web/src/features/operacional/, web/src/lib/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.45` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações
- E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico/web/package.json · existe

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
