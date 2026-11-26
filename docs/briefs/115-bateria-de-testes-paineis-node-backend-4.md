Agente destino: forge:node-backend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.18

## Objetivo
Hash do aceite de uso único do T4 e A5 do review.

## Entregar
- "E2.18 (node-backend): hash do aceite de uso único do T4 (B3) pelo ciclo da política e A5 do review no documento de aceite." (E2.18)
- (E2.18) O review aprovou o B3 e o aceite na v1 (docs/reviews/115-b3-t4-fila.md, seções Revalidação e Aceite na v1, na worktree /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4). Falta o hash da entrada de uso único: refaça o ciclo como o parecer descreve: volte docs/contratos/snapshots/resultados/T4.json ao da develop e2216dd4 (outro repositório), rode pnpm run docs:check e copie o hash de resultados/T4; confira que a única diferença é situacaoFila como campo novo obrigatório (se houver outra, pare e relate); grave a entrada em aceitas.json com o contrato e o motivo do §3 do documento docs/architecture/115-b3-t4-aceite.md, rode docs:fotografar, deixe aceitas.json em {"aceitas": []} e feche com docs:check rc 0. Escreva o hash no §3 do documento e corrija a linha 85 (A5: tirar a instrução de copiar do 84009b5c; fica só refazer o ciclo). O comando docs roda fora do sandbox se o store do pnpm exigir. NÃO rode o pnpm run pronto inteiro. Sem commit.
- (E2.18) (E1) aqui, contrato do T4. (E2) nada aqui. (E3) aqui, aceite.
- arquivos: docs/contratos/snapshots/, docs/architecture/115-b3-t4-aceite.md

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.18` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4/packages/contratos/src/schemas.ts · existe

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
