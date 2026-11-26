Agente destino: forge:node-backend
Pedido: 117-preferencias-exibidas
Tipo: codigo
Etapa: codigo   Cobre: E2.2

## Objetivo
Volta do B1 do 117: lint que barrou o envio.

## Entregar
- "E2.2 (node-backend): volta do B1 do 117: lint que barrou o envio (no-unnecessary-condition em exibicao.ts:28)." (E2.2)
- (E2.2) O assistente commitou o B1 (c24c1427 (outro repositório)) na worktree /home/rodrigoisensee/MetricasDSPD-wt/b1-117 (branch feature/117-b1-exibicao-contrato), mas o pre-push recusou: packages/contratos/src/exibicao.ts:28 colunas 36 e 41, @typescript-eslint/no-unnecessary-condition (lado esquerdo do ?? nunca é null ou undefined). Corrija sem mudar o comportamento nem afrouxar a regra (sem eslint-disable), rode o eslint em packages/contratos inteiro para pegar outros casos, vitest de packages/contratos com --maxWorkers=1 e typecheck. Commit local por cima (fix(contratos)), sem push.
- (E2.2) (E1) aqui, contrato. (E2) nada aqui.
- arquivos: packages/contratos/src/exibicao.ts

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até ac19607c0429f27cb608e2f63503798fac0ad0b494c8a4522cf7d074294d0176 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0008, ADR 0003
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1 · outras delegações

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
