Agente destino: forge:react-frontend
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E2.36

## Objetivo
Tabelas L1 a L4a: cobertura de branches 100% nos componentes de tabela. Acordo da noite: o arquivo /tmp/lote-integrado-rodando traz pid e hora de fim; com ele presente e o pid vivo, teste LEVE pode (vitest de até 3 arquivos com --maxWorkers=1 e tsc de um pacote), teste PESADO não (pronto, test-pg, playwright, suíte de pasta inteira); pid morto conta como livre. Worktree do front: o remoto é gitlab-front (não origin). Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m; heredoc e programa nunca na mesma chamada (grave com Write). Scratchpad compartilhado: use uma subpasta própria com o número da etapa. Autor: eslint, prettier --check nos arquivos do diff e tsc -b do pacote (no front, tsc -b em web, que inclui os testes) com rc 0 antes do commit (os MRs do front não têm pipeline que pegue isso).

## Entregar
- "E2.36 (react-frontend): tabelas L1 a L4a, cobertura de branches de 100% em BarraCelula, TabelaDados e ordenacao." (E2.36)
- (E2.36) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, head e5e5356a (outro repositório), no gitlab-front). O pronto do lote integrado do front caiu na cobertura de branches (99,74%, limite 100%); desta branch: web/src/components/ui/BarraCelula.tsx linha 14, TabelaDados.tsx linhas 150, 257 e 274, ordenacao.ts linhas 37 e 59. Entregar testes que cubram esses ramos. Sem istanbul ignore e sem afrouxar o limite: o teste exercita o ramo de verdade (se o ramo for inalcançável, tire o ramo e explique). Rode a cobertura só do arquivo (vitest --coverage com --coverage.include no arquivo e os testes que o usam, --maxWorkers=1) e mostre 100% de branches nele; eslint, prettier e tsc -b em web. node_modules: ligue por link do front-115-textos-tatico só se faltar e deixe no lugar. Commit fora do sandbox e push para gitlab-front com o nome explícito. Relatório com Provas e Melhoria vista.
- (E2.36) Só a cobertura. (E1) (E3) (E4) nada aqui.
- arquivos: web/src/components/ui/

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.36` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até acc99490447caa361c37f9929e188bc0e2299ace08259186ab3a340190876258 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/web/package.json · existe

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
