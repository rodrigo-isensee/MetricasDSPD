Agente destino: forge:react-frontend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: fix/105-k362-o12-link   Base: develop   Base-sha: be03b1b138224defd8c5d02b48093b5acb120797
Etapa: codigo   Cobre: E3.1

## Objetivo
O link Ver O12 com número real tem teste.

## Entregar
- "E3.1 (react-frontend): K-362: teste do destino do item O12 da faixa de atenção." (E3.1)
- (E3.1, E3) (E1) (E2) (E4) (E5) (E6) nada aqui. Em web/src/features/operacional/atencao.test.ts (perto da linha 78 e 145), afirme codigo O12 e para #o12 do item do O12 quando há vencidos por causa interna; o mutante que troca para e codigo do O12 em atencao.ts tem de cair. Ajuste o comentário de e2e/tests/b12-fluxo.spec.ts B3-002 que diz que esse teste cobre o link. Só teste e comentário. Linha no CHANGELOG. Push sem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/105-k362-o12-link. Sem PR.
- arquivos: CHANGELOG.md, web/src/features/operacional/, e2e/tests/b12-fluxo.spec.ts

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até fed1b9ea7b9e4e4b8c4cc48dd66530ee7173acd9fe1495ffede6e1e42939cdd4 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (n…" · outra
- "E1.5 (n…" · outra
- "E1.6 (n…" · outra
- "E2.1 (j…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E6.1 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/105-k362-o12-link` igual ao head local

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
