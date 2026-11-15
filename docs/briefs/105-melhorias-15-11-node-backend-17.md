Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: feature/105-o18-vinculos   Base: develop   Base-sha: dcd1a3fbb2297e7da1a6228f44d73da13d0e6d82
Etapa: codigo   Cobre: E7.4

## Objetivo
O18 com dado real pelos vínculos do BusinessMap.

## Entregar
- "E7.4 (node-backend): O18: entregas com e sem bug pelos vínculos pai e filho e relacionado." (E7.4)
- (E7.4, E7) (E1) (E2) (E3) (E4) (E5) (E6) nada aqui. Decisão do dono gravada neste pedido (O18 = c): o bug é da entrega quando ligado a ela no BusinessMap por vínculo pai e filho ou relacionado (relative); vínculo de bug com bug não liga a uma entrega. A regra do briefing segue: bug vinculado até 30 dias da entrega (§4.2; confira no briefing e no o18.ts). Pela análise docs/analises/105-o15-o18-o24.md (branch docs/105-analise-o15-o18-o24): os vínculos já chegam ao staging (stg_card.payload.linked_cards); projete o vínculo bug para entrega numa tabela ou coluna (sem pessoa nem texto), carga incremental sem apagar histórico, e o O18 entra em METRICAS_ORIGEM_REAL com dado real. Domínio, contrato, docs/api, testes unitários e pg, CHANGELOG, versão de critério. Regra não prevista: pare e relate. Testes tocados e tsc, --maxWorkers=2; sem banco local. Push sem -u nem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/105-o18-vinculos. Sem PR.
- arquivos: CHANGELOG.md, packages/, server/, docs/, web/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 4bbc57942e337961026c37add84bfc0fa408c8393d9d4af847036de3dcf35797 (11 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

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
- "E1.10 (n…" · outra
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E3.3 (q…" · outra
- "E3.4 (r…" · outra
- "E3.5 (t…" · outra
- "E3.6 (q…" · outra
- "E3.7 (u…" · outra
- "E3.8 (t…" · outra
- "E3.9 (r…" · outra
- "E3.10 (r…" · outra
- "E3.11 (t…" · outra
- "E3.12 (q…" · outra
- "E3.13 (r…" · outra
- "E3.14 (t…" · outra
- "E3.15 (q…" · outra
- "E3.16 (u…" · outra
- "E3.17 (r…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra
- "E6.3 (t…" · outra
- "E6.4 (q…" · outra
- "E6.5 (n…" · outra
- "E6.6 (n…" · outra
- "E6.7 (u…" · outra
- "E6.8 (n…" · outra
- "E6.9 (t…" · outra
- "E6.10 (q…" · outra
- "E7.1 (n…" · outra
- "E7.2 (n…" · outra
- "E7.3 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/105-o18-vinculos` igual ao head local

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
