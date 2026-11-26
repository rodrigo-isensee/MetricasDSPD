Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E5.13

## Objetivo
Volta única do K-680: testes de foco e ajustes pequenos.

## Entregar
- "E5.13 (react-frontend): volta única do K-680 pelo QA E5.9 (testes do último e do meio chip, mobile e teclado), review E5.8 e UX E5.10." (E5.13)
- (E5.13) (E5) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k680 (branch fix/118-k680-datas-acessiveis, head 641e622 (outro repositório)), leia os pareceres na própria worktree: docs/qa/118-k680.md, docs/reviews/118-k680.md e, neste repositório MetricasDSPD, docs/ux/revisoes/118-k680.md. O código de produção está correto; volta só de testes e ajustes pequenos: QA A1 (bloqueante) testes de remover o último chip (foco no anterior; hoje o mutante sem ?? chips[i-1] sobrevive) e o do meio; QA A2 (bloqueante) teste do mobile (botão Filtros recebe o foco quando não sobra chip) e do teclado no filtro de período; review A2 o título do teste da linha 22 passa a bater com o que testa; recomendados baratos: UX A2 anúncio da remoção numa região aria-live, UX A3 tirar o aria-label redundante e manter só htmlFor e id, review A3 o recuo de foco sem depender de seletores frágeis da barra (se der em poucas linhas). Prove que o teste do último chip falha sem o ?? chips[i-1]. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; pnpm run typecheck, eslint e prettier dos tocados. Commit local, sem push.
- (E5.13) Nada além da volta. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/features/filtros/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k680/web/package.json · existe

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
