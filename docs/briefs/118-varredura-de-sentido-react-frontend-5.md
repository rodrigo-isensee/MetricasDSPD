Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E5.20

## Objetivo
Volta única do K-684: rótulo com casa decimal, sem recalcular faixa.

## Entregar
- "E5.20 (react-frontend): volta única do K-684 pelo review E5.17: tirar faixaDoValor; o rótulo do percentil ganha uma casa decimal quando o arredondado cairia em outra faixa (decisão do time)." (E5.20)
- (E5.20) (E5) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k684 (branch fix/118-k684-histograma-o3, head 82bd8b6 (outro repositório)), leia o review docs/reviews/118-k684.md, o QA docs/qa/118-k684.md (na worktree) e a UX docs/ux/revisoes/118-k684.md (neste repositório MetricasDSPD). O review mostrou que o servidor é coerente (indiceFaixa trunca para contar e para posicionar: 9-11 vai de 9 a menos de 12), e que o diff quebra a cauda da faixa 12-14 e recalcula faixa no front. DECISÃO DO TIME (Histórico do pedido): opção 1 do review, só apresentação, nenhum número muda: tire faixaDoValor e volte a marca e a cauda à faixa do servidor; o rótulo do percentil (P50, P85 e P95) mostra uma casa decimal quando o valor arredondado para inteiro cairia em outra faixa (por exemplo, 11,6 dias úteis na faixa 9-11), reaproveitando o formatador do rótulo (fmtDiasUteis com uma casa). Testes: 11,6 mostra 11,6 e fica em 9-11 com a cauda em 12-14 intacta; 11,4 mostra 11; 12 exato; faixa aberta da cauda; P50 e P85 na mesma faixa. Prove que o teste do 11,6 falha na base. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; pnpm run typecheck, eslint e prettier dos tocados. Prepare as dependências da worktree antes (pnpm install --offline --frozen-lockfile; sem links para outra worktree). Commit local, sem push.
- (E5.20) Nada além da volta. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/features/operacional/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.20` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 431f5b62d17676836c98b86ce28c0dfcfee95e128feb2dca3ea2c2b0817cb519 (8 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k684/web/package.json · existe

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
