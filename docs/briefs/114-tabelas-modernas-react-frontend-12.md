Agente destino: forge:react-frontend
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E2.25

## Objetivo
L4a2 e L4b das tabelas. Acordo da noite: antes de cada teste pesado (vitest, pronto, test-pg, playwright, tsc do projeto) rode test -f /tmp/lote-integrado-rodando; se o arquivo existir, não rode: escreva código, doc ou revisão e espere ele sumir.

## Entregar
- "E2.25 (react-frontend): L4a2 e L4b das tabelas: o seletor substitui o Expandir nas tabelas com limite do Operacional (Bloqueados e O2) e nas do Tático e Estratégico, pela decisão do dono P-114-P1 = 1a." (E2.25)
- (E2.25) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l4b (branch feature/114-l4b-tatico-estrategico, empilhada sobre a branch das tabelas em 76757bf (outro repositório), sem node_modules: link temporário para o de /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico, removido no fim). Decisão do dono P-114-P1 = 1a: nas 7 tabelas que têm limite (5 linhas e Expandir), o seletor de linhas substitui o Expandir, com o padrão de 10 do CA-3; o RodapeExpandir segue só nas listas que não são tabela. O desenho docs/architecture/114-tabelas-modernas.md (neste repositório MetricasDSPD, tabela de lotes e seção P1) e o QA E2.22 (A1) listam as 7: Bloqueados, O2, T5, T7, Falhas recentes, Mudanças de critério e Motivos. Faça, um commit por lote: L4a2, Bloqueados e O2 do Operacional (tirar o limite, declarar ordenar, barra e ordemFixa como no L4a); L4b do desenho, Tático e Estratégico (CartaoT1, T4, T5, T7, complementares taticas e estrategicas). Tetos do desenho por lote. Ajuste os testes e e2e que dependem do Expandir nessas tabelas (expandir.test.tsx e specs grade-sem-vazios). L4c, L4d e L4e ficam para depois. Vitest com --maxWorkers=1; typecheck, eslint e prettier no diff; size do web. Commits locais, sem push.
- (E2.25) L4c, L4d e L4e ficam fora. (E1) (E3) (E4) nada aqui.
- arquivos: web/src/features/operacional/components/, web/src/features/tatico/components/, web/src/features/complementares/, web/src/components/ui/

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.25` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até acc99490447caa361c37f9929e188bc0e2299ace08259186ab3a340190876258 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24 · outras delegações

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
