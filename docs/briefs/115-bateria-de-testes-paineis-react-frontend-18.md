Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.56

## Objetivo
K-672: no mapa dia a dia, dia útil vazio e fim de semana se distinguem por algo além de cor e borda. Acordo da noite: o arquivo /tmp/lote-integrado-rodando traz pid e hora de fim; com ele presente e o pid vivo, teste LEVE pode (vitest de até 3 arquivos com --maxWorkers=1 e tsc de um pacote), teste PESADO não (pronto, test-pg, playwright, suíte de pasta inteira); pid morto conta como livre. Worktree do front: o remoto é gitlab-front (não origin). Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m; heredoc e programa nunca na mesma chamada (grave com Write). Scratchpad compartilhado: use uma subpasta própria com o número da etapa. Autor: eslint e prettier --check nos arquivos do diff com rc 0 antes do commit (os MRs do front não têm pipeline que pegue isso).

## Entregar
- "E2.56 (react-frontend): K-672, o mapa dia a dia distingue dia útil vazio de fim de semana além do tom e da borda." (E2.56)
- (E2.56) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k672 (branch fix/115-k672-mapa-dia sobre a develop do front 0ac6217 (outro repositório)); node_modules já ligado pelo Jarvis: não crie nem remova links. Recomendado A2 da UX no K-661: o dia útil sem apontamento e o fim de semana só se distinguem por tom e borda, o que falha para daltônico e em impressão. Entregar: (1) no mapa dia a dia do Apontamento (CartaoDiario.tsx e vizinhos), um sinal não só de cor: rótulo para leitor de tela já existe? confira; e um marcador visível (por exemplo um traço ou um texto curto no dia de fim de semana ou feriado), seguindo o design system em docs/ux; (2) teste que distingue os dois casos sem depender de cor e que falha na base; (3) eslint e prettier nos arquivos do diff. Teste leve (até 3 arquivos, --maxWorkers=1). Commit fora do sandbox e push para gitlab-front com o nome explícito. Relatório com Provas e Melhoria vista.
- (E2.56) Só o mapa dia a dia. (E1) (E3) nada aqui.
- arquivos: web/src/features/apontamento/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.56` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 81ad09b0ff1c1f3066e4890ea932c764680cb52d64bd9adfe7c8a7f5d448ac65 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações
- E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k672/web/package.json · existe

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
