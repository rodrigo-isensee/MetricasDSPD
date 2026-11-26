Agente destino: forge:node-backend
Pedido: 116-setor-no-acelerato
Tipo: codigo
Etapa: codigo   Cobre: E2.1

## Objetivo
Lote B1 do pedido 116: lista setor_equipe, formato e validação.

## Entregar
- "E2.1 (node-backend): lote B1 do desenho 116: lista setor_equipe no acelerato-dominio.json, formato e validação." (E2.1)
- (E2.1) Siga a seção B1 de docs/architecture/116-setor-no-acelerato.md (neste repositório MetricasDSPD): lista setor_equipe no docs/architecture/fontes/acelerato-dominio.json (código = chave da equipe, rótulo = nome do setor), validação em server/src/modulos/referencia/dominio-acelerato.ts (CAMPOS_DOMINIO, CAMPOS_DE_CHAVE, validação cruzada), gravada pelo ac:ref-sync, fora dos hashes que travam a coleta. Decisões do dono no bloco Decisões: P-116-1 = 4a (os 6 setores do BusinessMap só como nomes, lista fechada do lado do Acelerato, sem ler o BusinessMap) e P-116-3 = 5a. A P-116-2 (setor de cada equipe) ainda não veio: a lista entra vazia, com o formato pronto; o conteúdo vem num commit só de dados depois. BusinessMap e Acelerato nunca se misturam. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/b1-116 (branch feature/116-b1-setor-equipe, base develop do back ec5090c5 (outro repositório)). NÃO rode o pnpm run pronto inteiro: vitest dos pacotes tocados com --maxWorkers=1, typecheck, docs:check e prettier; o .pg roda pelo assistente. Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar (fora do sandbox). Sem commit.
- (E2.1) (E1) aqui, lista. (E2) aqui, origem do dado. (E3) nada aqui.
- arquivos: server/src/modulos/referencia/, docs/architecture/fontes/acelerato-dominio.json, server/tests/

## Ler
- comece por `forge-check proximo 116-setor-no-acelerato --etapa E2.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/116-setor-no-acelerato.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 116-setor-no-acelerato até c9216b9fcbc1b0fa42ab6892d6cdaf35df97dc823a1e04f0798ef8b0e40b29da (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/116-setor-no-acelerato.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b1-116/package.json · existe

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
