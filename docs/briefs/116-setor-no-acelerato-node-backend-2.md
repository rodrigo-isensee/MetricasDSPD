Agente destino: forge:node-backend
Pedido: 116-setor-no-acelerato
Tipo: codigo
Etapa: codigo   Cobre: E2.2

## Objetivo
Conteúdo de setor_equipe pela decisão do dono P-116-2.

## Entregar
- "E2.2 (node-backend): conteúdo de setor_equipe pela decisão do dono P-116-2." (E2.2)
- (E2.2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/b1-116 (branch feature/116-b1-setor-equipe), o B1 deixou a lista setor_equipe ausente do docs/architecture/fontes/acelerato-dominio.json. A decisão do dono P-116-2 (26/11 11:49, bloco Decisões) chegou: Sistemas Corporativos = equipes 7, 202, 9, 332, 194, 196, 342, 343; Escritório de Processos e Projetos = 145, 259, 261; Sistemas de Vendas e Operações = 165, 205, 229; sem setor (não entram na lista) = 8, 103, 129, 6, 318, 27. Grave a lista com esses 14 pares (código = chave da equipe, rótulo = nome do setor exatamente como na lista fechada SETORES_SUSTENTACAO), sem tocar no código do B1. Teste que confere os 14 pares, que as 6 sem setor não estão, e que recorte e vocabulário seguem iguais. Vitest de tests/dominio-acelerato com --maxWorkers=1 e docs:check; NÃO rode o pnpm run pronto inteiro. Sem commit.
- (E2.2) (E1) aqui, lista. (E2) aqui, conteúdo do dono. (E3) nada aqui.
- arquivos: docs/architecture/fontes/acelerato-dominio.json, server/tests/dominio-acelerato.test.ts

## Ler
- comece por `forge-check proximo 116-setor-no-acelerato --etapa E2.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/116-setor-no-acelerato.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 116-setor-no-acelerato até 5913fb967ba7804f0c3494a9badfc76db12fad471d0f9070e68de92be5341a39 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/116-setor-no-acelerato.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1 · outras delegações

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
