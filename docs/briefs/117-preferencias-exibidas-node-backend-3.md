Agente destino: forge:node-backend
Pedido: 117-preferencias-exibidas
Tipo: codigo
Etapa: codigo   Cobre: E2.5

## Objetivo
Volta única do B1 do 117: versão 0.8.0, changelog e testes da leitura.

## Entregar
- "E2.5 (node-backend): volta única do B1 do 117 (versão 0.8.0, changelog, testes do QA e do review)." (E2.5)
- (E2.5) Review docs/reviews/117-preferencias-exibidas-b1.md e QA docs/qa/117-preferencias-exibidas-b1.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/b1-117 (branch feature/117-b1-exibicao-contrato, head 57bafb58 (outro repositório)), os dois reprovados. Numa volta só: review A1 (bloqueante) a trava de versão (bash scripts/trava-versao-contratos.sh) reprova: suba contratos, metricas e mock para 0.8.0 (regra do time: depois da 0.7.0 publicada, todos os lotes que mexem nos pacotes ficam na 0.8.0; outros lotes também vão estar em 0.8.0, mesmo valor) e grave o fragmento em changelog.d; QA A1 (percepcao na leitura no painel certo), A2 (lugar desconhecido com asserção do lugar inteiro e que o resultado passa no marcacaoExibicaoSchema), A3 (leitura com revisao -1, 1.5 e string vira MARCACAO_PADRAO), A4 (painel só com entradas inválidas some); review A3 (paineis ausente e bloco sem lugar não lançam) e A2 (MARCACAO_PADRAO congelada ou cópia na leitura). Rode a trava de versão no fim e cole a saída. Vitest de packages/contratos com --maxWorkers=1, eslint e typecheck; NÃO rode o pnpm run pronto inteiro. Commit local (fix(contratos)), sem push.
- (E2.5) (E1) aqui, contrato. (E2) nada aqui.
- arquivos: packages/contratos/, packages/metricas/package.json, packages/mock/package.json, changelog.d/

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até ac19607c0429f27cb608e2f63503798fac0ad0b494c8a4522cf7d074294d0176 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0008, ADR 0003
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3, E2.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b1-117/package.json · existe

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
