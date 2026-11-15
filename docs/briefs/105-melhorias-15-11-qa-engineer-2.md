Agente destino: forge:qa-engineer
Pedido: 105-melhorias-15-11
Tipo: qa
Branch: feature/099-c3-o12-acordos   Base: develop   Base-sha: 188af693e34d50e223c30162f427e501c1ac7408
Etapa: qa   Cobre: E5.4
Revisar-sha: 759f310ca6569eaa0a9b91b62d316e54de7acfb8

## Objetivo
O12 pronto para merge.

## Entregar
- "E5.4 (qa-engineer): delta do QA do O12 depois do conserto do e2e (a021a14b)." (E5.4)
- (E5.4, E5) (E1) (E2) (E3) (E4) (E6) nada aqui. O12 em a021a14b: e2e/tests/b12-fluxo.spec.ts B3-002 passou a provar que a faixa mostra a lacuna do O12 e não tem o link Ver O12 quando vencidosCausaInterna é nulo (CA-O12-4); #o12 e a abertura da Semanal ficaram. Diga se o que o teste deixou de provar (link com número real) está coberto em outro teste. Parecer docs/qa/099-c3-o12.md com Edit, commit = a021a14b. git switch --detach origin/feature/099-c3-o12-acordos. Push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-c3-o12-acordos; recusado: git fetch e git merge --no-edit.

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 0c8784bc13087743ae517788f17209652cb229011ffdd593580621e8c33b4e10 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (n…" · outra
- "E1.5 (n…" · outra
- "E2.1 (j…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E6.1 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-c3-o12-acordos` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
