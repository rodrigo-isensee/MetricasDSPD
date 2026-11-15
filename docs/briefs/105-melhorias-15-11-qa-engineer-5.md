Agente destino: forge:qa-engineer
Pedido: 105-melhorias-15-11
Tipo: qa
Branch: fix/105-k329-catalogo-contagem   Base: develop   Base-sha: be03b1b138224defd8c5d02b48093b5acb120797
Etapa: qa   Cobre: E3.6
Revisar-sha: 62d39db6db49b4cf71a303e1fca0a8393ea6ab67

## Objetivo
O Catálogo mostra o total certo de métricas.

## Entregar
- "E3.6 (qa-engineer): QA do K-329." (E3.6)
- (E3.6, E3) (E1) (E2) (E4) (E5) (E6) nada aqui. K-329 em 62d39db6: CatalogoPage.tsx diz 62 métricas no parágrafo (derivado dos códigos distintos) e o contador N de 65 linhas; catalogo.test.tsx deriva os totais. Confira o texto contra a decisão 30a do dono (pedido 099) e contra docs/ux, e se o leitor entende a diferença entre métricas e linhas. Mutante: fixar o 62 no texto e mudar o catálogo de teste. Parecer novo docs/qa/105-k329.md. git switch --detach origin/fix/105-k329-catalogo-contagem. Push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/105-k329-catalogo-contagem; recusado: git fetch e git merge --no-edit.

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até dc12110884f23918ac263898f6f3645dd5b2d2e2409b4a39b470929e899d1295 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (n…" · outra
- "E1.5 (n…" · outra
- "E1.6 (n…" · outra
- "E1.7 (n…" · outra
- "E1.8 (t…" · outra
- "E1.9 (q…" · outra
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E3.3 (q…" · outra
- "E3.4 (r…" · outra
- "E3.5 (t…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/qa/105-k329.md` · espera: contém 'parecer:'
- PQ-2 (push): `git ls-remote origin refs/heads/fix/105-k329-catalogo-contagem` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
