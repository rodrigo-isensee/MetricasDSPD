Agente destino: forge:qa-engineer
Pedido: 105-melhorias-15-11
Tipo: qa
Branch: fix/099-recomendados-o8-o16-o21   Base: develop   Base-sha: 204924b28627505dc6de9fcd2ad906979112a11c
Etapa: qa   Cobre: E1.3
Revisar-sha: af433a562577a0ff181b79ee283dc0fbdbf6e671

## Objetivo
Recomendados do O8, O16 e O21 testados.

## Entregar
- "E1.3 (qa-engineer): QA da E1.1, no mesmo head." (E1.3)
- (E1.3, E1) (E2) (E3) (E4) (E5) nada aqui. Branch fix/099-recomendados-o8-o16-o21 (af433a56): K-348 (O21: textos de origem.ts e docs/api, suposição do seed comentada no pg), K-352 (O16: laços do pg não vazios, guarda do seed nos casos a2, b e c) e K-353 (O8: superRefine em resultadoO8, porTamanho nulo exige motivoPorTamanho; d2 e d3 no pg; comentário story). Ponto central: o K-359 (PR 450, ainda não na develop) faz cada tipo de demanda sem tamanho ter porTamanho nulo SEM motivo próprio quando outro tipo publica; confira se o superRefine novo vale por tipo ou só na raiz, e se ele quebraria o K-359. Se quebrar, é achado bloqueante. Mutantes: tirar o superRefine; esvaziar um laço do pg. Parecer novo docs/qa/105-recomendados.md. git switch --detach origin/fix/099-recomendados-o8-o16-o21. Push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/099-recomendados-o8-o16-o21; recusado: git fetch e git merge --no-edit.

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 0c8784bc13087743ae517788f17209652cb229011ffdd593580621e8c33b4e10 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (n…" · outra
- "E1.2 (t…" · outra
- "E2.1 (j…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/qa/105-recomendados.md` · espera: contém 'resultado:'
- PQ-2 (push): `git ls-remote origin refs/heads/fix/099-recomendados-o8-o16-o21` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
