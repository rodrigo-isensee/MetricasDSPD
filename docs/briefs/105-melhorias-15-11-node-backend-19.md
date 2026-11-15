Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: feature/105-o15-fase-deteccao   Base: develop   Base-sha: 274fe1bc23233eb21220d433a3e1e506edbd27fb
Etapa: codigo   Cobre: E7.5

## Objetivo
O15 com dado real pela fase em que o bug foi encontrado.

## Entregar
- "E7.5 (node-backend): O15 com dado real pela coluna do card da demanda na abertura do bug, com a tabela aprovada pelo dono." (E7.5)
- (E7.5, E7) (E1) (E2) (E3) (E4) (E5) (E6) nada aqui. Decisões do dono gravadas neste pedido: a fase de detecção do bug é a coluna em que estava o card da demanda (pai do bug, vínculo parent e child) quando o bug foi criado; só os bugs com pai na base entram, com nota de quantos ficaram fora; tabela coluna para fase aprovada como está em docs/analises/105-o15-o18-o24.md da branch docs/105-analise-o15-o18-o24 (traga esse arquivo para a sua branch), com D-1 a D-9 e P-1 a P-3; mínimo de 20 por fase, e abaixo disso só o total. A tabela vira seção versionada no domínio do BusinessMap (como a análise propõe: ref_dominio fase_deteccao_coluna), projetada em dim_card.fase_deteccao sem sobrescrever histórico; o O15 entra em METRICAS_ORIGEM_REAL. Tudo pela biblioteca compartilhada; sem pessoa. Domínio, contrato, docs/api, testes unitários e pg, CHANGELOG, versão de critério. Regra não prevista: pare e relate. Testes tocados e tsc, --maxWorkers=2; sem banco local. Push sem -u nem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/105-o15-fase-deteccao. Sem PR.
- arquivos: CHANGELOG.md, packages/, server/, docs/, web/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até ce436cf19ea39f8e518e4289dad63ed9bb26e298580ef37588100663c060851f (12 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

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
- "E3.18 (t…" · outra
- "E3.19 (q…" · outra
- "E3.20 (u…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E5.6 (n…" · outra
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
- "E7.4 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/105-o15-fase-deteccao` igual ao head local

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
