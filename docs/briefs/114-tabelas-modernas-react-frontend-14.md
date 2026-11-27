Agente destino: forge:react-frontend
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E2.33

## Objetivo
L4b: deixar a branch pronta para entrar logo depois do lote do front que está rodando. Acordo da noite: o arquivo /tmp/lote-integrado-rodando traz pid e hora de fim; com ele presente e o pid vivo, teste LEVE pode (vitest de até 3 arquivos com --maxWorkers=1 e tsc de um pacote), teste PESADO não (pronto, test-pg, playwright, suíte de pasta inteira); pid morto conta como livre. Worktree do front: o remoto é gitlab-front (não origin). Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m; heredoc e programa nunca na mesma chamada (grave com Write). Scratchpad compartilhado: use uma subpasta própria com o número da etapa. Autor: eslint e prettier --check nos arquivos do diff com rc 0 antes do commit (os MRs do front não têm pipeline que pegue isso).

## Entregar
- "E2.33 (react-frontend): L4b junta as branches do lote do front com que conflitou no tatico.test.tsx e acerta os dois testes." (E2.33)
- (E2.33) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l4b (branch local feature/114-l4b-tatico-estrategico, head d4f80a3f (outro repositório)). No lote integrado do front, o e2e passou 293 de 293, mas o pronto caiu em web/src/features/tatico/tatico.test.tsx: T7 F1 procura a região Frentes abertas, da mais antiga, e K-676 T5 procura a lista Variação contra o semestre anterior; os dois nomes mudaram na L4b (legendas novas e T5 em tabela). O lote atual leva, sem a L4b, entre outros, as branches gitlab-front/fix/115-k660-textos-tatico (51b1c0df) e gitlab-front/fix/118-noite-pf1-testes-css (15874031). Entregar: (1) git merge dessas duas branches na L4b (fetch fora do sandbox); conflito de código: resolva mantendo o comportamento da L4b e o texto das outras; (2) os dois testes passam a procurar o que a tela da L4b mostra (nome acessível novo da região do T7; T5 como tabela), sem afrouxar o que provam; (3) vitest de tatico.test.tsx e dos testes de tabelas da L4b com --maxWorkers=1, eslint e prettier no diff; (4) commit fora do sandbox; a branch segue local (o assistente envia). node_modules: ligue por link do front-115-textos-tatico só se faltar e deixe no lugar. Relatório com Provas e Melhoria vista.
- (E2.33) Sem mudar decisão de produto. (E1) (E3) (E4) nada aqui.
- arquivos: web/src/features/tatico/

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.33` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até acc99490447caa361c37f9929e188bc0e2299ace08259186ab3a340190876258 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l4b/web/package.json · existe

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
