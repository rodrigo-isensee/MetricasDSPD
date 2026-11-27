Agente destino: forge:node-backend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.51

## Objetivo
Diagnóstico de 3 testes de T2.6 da pasta core.

## Entregar
- "E2.51 (node-backend): diagnóstico de 3 testes de T2.6 da pasta core do pacote metricas que falham no head do B1a com arquivos iguais aos da develop (A2 do QA E2.48)." (E2.51)
- (E2.51) (E2) O QA da revalidação do B1a (docs/qa/115-b1a-meses-parciais.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/b1a-115, achado A2) rodou a pasta packages/metricas/src/core inteira no head f8dca778b e 3 testes de T2.6 falharam: core.cobertura.test.ts:103, core.test.ts:233 e core.test.ts:244. Eles usam versões de critério datadas antes do marco zero 2026-11-19 e marcacoesNoPeriodo devolve vazio. marcacoesNoPeriodo, MARCO_ZERO_CRITERIO e core.test.ts são iguais aos da develop 5a8ff6b2f; o QA não rodou na develop. Diagnostique, sem mudar código de produção ainda: (1) os 3 testes falham na develop 5a8ff6b2f? Use uma worktree temporária da develop em /home/rodrigoisensee/MetricasDSPD-wt/ e apague no fim; (2) a causa (dependência da data de hoje, ordem dos testes, versão nova de critério de outra demanda como VERSAO_CRITERIO_T12_DADO_REAL, ou outra); (3) o conserto mínimo e em qual branch ele deve entrar (se a develop está vermelha, o lote integrado do back vai cair no pronto). Antes de cada vitest espere num laço o load1 abaixo de 9; --maxWorkers=1. Relatório curto com a causa provada; sem commit.
- (E2.51) Nada de produção. (E1) (E3) nada aqui.
- arquivos: packages/metricas/src/core/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.51` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 81ad09b0ff1c1f3066e4890ea932c764680cb52d64bd9adfe7c8a7f5d448ac65 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações
- E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b1a-115/package.json · existe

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
