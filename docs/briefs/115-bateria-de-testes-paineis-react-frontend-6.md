Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.21

## Objetivo
K-661: mapa dia a dia com as células zero e marca do mês em andamento.

## Entregar
- "E2.21 (react-frontend): K-661, mapa dia a dia do Apontamento com as células zero da biblioteca e marca do mês em andamento." (E2.21)
- (E2.21) Parecer docs/qa/115-apontamento.md (neste repositório MetricasDSPD), A1 e A2: (A1) a biblioteca devolve uma célula por dia (0 s, faixa zero) e o front só pinta cinza neutro quando não há célula, então com dado real fim de semana e feriado saem tracejados com 0,0 e todo dia útil vazio mostra 0,0 (CartaoDiario.tsx:176 e :205); pinte fim de semana, feriado e dia sem apontamento como a especificação de UX do mapa manda (procure em docs/ux do front), tratando a célula de faixa zero igual à ausência, e mude o fixture (fixture.ts:223-238) para trazer as células zero como a biblioteca (diario.ts), para o teste provar a tela real; (A2) o mês em andamento perde a marca quando a última coleta é do mesmo dia do fim do período (capacidade.ts:82 no back, parcialAte nulo): se o conserto for do back, relate e não mexa; se o front puder marcar pelo que a API já manda, faça. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661 (branch fix/115-k661-mapa-diario, base develop do front a8f62b82 (outro repositório), já com o K-651 de 10 linhas). Só apresentação. NÃO rode o pnpm run pronto inteiro: vitest do apontamento com --maxWorkers=1, eslint e prettier. Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar (fora do sandbox). Sem commit.
- (E2.21) (E1) aqui, mapa diário. (E2) nada aqui. (E3) aqui, achados A1 e A2.
- arquivos: web/src/features/apontamento/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.21` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661/package.json · existe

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
