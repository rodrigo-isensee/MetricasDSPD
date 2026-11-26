Agente destino: forge:node-backend
Pedido: 117-preferencias-exibidas
Tipo: codigo
Etapa: codigo   Cobre: E2.1

## Objetivo
Lote B1 do pedido 117: contrato da marcação de exibição e lugarEfetivo.

## Entregar
- "E2.1 (node-backend): lote B1 do desenho 117: contrato da marcação de exibição e lugarEfetivo." (E2.1)
- (E2.1) Siga a linha B1 da tabela de lotes de docs/architecture/117-preferencias-exibidas.md (neste repositório MetricasDSPD; desenho aprovado pelo review E1.6 em docs/reviews/117-preferencias-exibidas.md): packages/contratos/src/exibicao.ts (novo), index.ts, exibicao.test.ts (novo) e a versão do pacote; casos: marcação vazia = catálogo (painel de hoje), id de outro painel, grupo percepcao e chave desconhecida recusados, retirado mapeado; lugarEfetivo único decide o lugar. Decisões do dono no bloco Decisões (P-117-1, P-117-4 = 4b, P-117-3 = a, P-117-2 = a, Percepção de valor fora). Versão dos contratos: a develop está em 0.7.0 (ainda não publicada); fique na 0.7.0. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/b1-117 (branch feature/117-b1-exibicao-contrato, base develop do back c41d51b9 (outro repositório)). Vitest de packages/contratos com --maxWorkers=1, typecheck, docs:check e prettier; NÃO rode o pnpm run pronto inteiro. Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar (fora do sandbox). Sem commit.
- (E2.1) (E1) aqui, contrato. (E2) nada aqui.
- arquivos: packages/contratos/src/, packages/contratos/package.json

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até ac19607c0429f27cb608e2f63503798fac0ad0b494c8a4522cf7d074294d0176 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0008, ADR 0003
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6 · outras delegações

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
