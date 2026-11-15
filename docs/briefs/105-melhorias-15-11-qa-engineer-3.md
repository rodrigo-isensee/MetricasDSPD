Agente destino: forge:qa-engineer
Pedido: 105-melhorias-15-11
Tipo: qa
Branch: fix/105-k362-o12-link   Base: develop   Base-sha: be03b1b138224defd8c5d02b48093b5acb120797
Etapa: qa   Cobre: E3.3
Revisar-sha: b95bf1f9c758ed6c3f7c29f5ac851400fc9fd472

## Objetivo
O link Ver O12 com número real tem teste.

## Entregar
- "E3.3 (qa-engineer): QA do K-362." (E3.3)
- (E3.3, E3) (E1) (E2) (E4) (E5) (E6) nada aqui. K-362 em b95bf1f9 (CI verde): atencao.test.ts afirma id o12, codigo O12 e para #o12 do item do O12 com vencidos por causa interna, e lista vazia com 0. Só teste e CHANGELOG. Mutante: trocar para e codigo do O12 em atencao.ts (restaure por cópia). Parecer novo docs/qa/105-k362.md. git switch --detach origin/fix/105-k362-o12-link. Push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/105-k362-o12-link; recusado: git fetch e git merge --no-edit.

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
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/qa/105-k362.md` · espera: contém 'parecer:'
- PQ-2 (push): `git ls-remote origin refs/heads/fix/105-k362-o12-link` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
