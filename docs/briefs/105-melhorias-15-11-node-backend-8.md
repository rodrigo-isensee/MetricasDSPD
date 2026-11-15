Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: fix/099-recomendados-o8-o16-o21   Base: develop   Base-sha: 204924b28627505dc6de9fcd2ad906979112a11c
Etapa: codigo   Cobre: E1.7

## Objetivo
Recomendados prontos para PR.

## Entregar
- "E1.7 (node-backend): Recomendados trazem a develop (com o K-359) e o caso d2 do pg segue a regra por tipo." (E1.7)
- (E1.7, E1) (E2) (E3) (E4) (E5) (E6) nada aqui. git fetch; git switch --no-track -C rec-dev origin/fix/099-recomendados-o8-o16-o21; git merge --no-edit origin/develop: conflito só de texto em packages/metricas/src/businessmap/o8.ts (mantenha o comentário novo e a linha tipoComTamanho do K-359) e no CHANGELOG (os dois lados). Depois, A1 e A2 de docs/reviews/105-recomendados.md: o caso d2 de server/tests/painel-real-f6.pg.test.ts:134 passa a seguir a regra do K-359 (porTamanho por tipo, decidido pelos entregues da janela) e o comentário da linha 138 fica correto. Sem mudar regra de cálculo. Testes tocados e cobertura do contratos, --maxWorkers=2; sem banco. Push sem -u nem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/099-recomendados-o8-o16-o21. Sem PR.
- arquivos: CHANGELOG.md, packages/, server/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até dc12110884f23918ac263898f6f3645dd5b2d2e2409b4a39b470929e899d1295 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (n…" · outra
- "E1.5 (n…" · outra
- "E1.6 (n…" · outra
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/099-recomendados-o8-o16-o21` igual ao head local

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
