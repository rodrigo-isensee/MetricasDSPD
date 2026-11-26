Agente destino: forge:node-backend
Pedido: 117-preferencias-exibidas
Tipo: codigo
Etapa: codigo   Cobre: E2.8

## Objetivo
Lote B2 do 117: C4 pela marcação.

## Entregar
- "E2.8 (node-backend): lote B2 do desenho 117, C4 pela marcação." (E2.8)
- (E2.8) Siga a linha B2 da seção 8 de docs/architecture/117-preferencias-exibidas.md (neste repositório MetricasDSPD) e o review do desenho docs/reviews/117-preferencias-exibidas.md (recomendados A13 a A17 que tocarem o B2). Decisões do dono no bloco Decisões do pedido. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/b2-117 (branch feature/117-b2-c4-marcacao, criada do B1 aprovado em 306c095ad (outro repositório)). Pacotes ficam em 0.8.0 (já estão). Oráculo: teste de C4 verde, com o valor das duas marcações (padrão e pior caso) impresso no relatório. Vitest dos pacotes tocados com --maxWorkers=1, só com 3 GB ou mais na coluna available do free -g; typecheck, docs:check e prettier dos arquivos tocados; não rode o pronto. Commit local, sem push.
- (E2.8) B3a e os lotes do front ficam para depois. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: packages/contratos/src/cartoes.ts, packages/contratos/src/cartoes.test.ts, packages/mock/src/orcamentoC4.test.ts

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.8` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até 0e2a8fd55b476bdb3d7faeb86360072097e301a9f7380be930ab907b0bd72eb4 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0008, ADR 0003
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b2-117/package.json · existe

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
