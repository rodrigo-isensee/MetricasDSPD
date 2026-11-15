Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: feature/099-d2-motivos-sust   Base: develop   Base-sha: 204924b28627505dc6de9fcd2ad906979112a11c
Etapa: codigo   Cobre: E6.1

## Objetivo
S5, S6 e S7 da Sustentação com dado real.

## Entregar
- "E6.1 (node-backend): D2: S5, S6 e S7 com dado real sobre os domínios do D1b." (E6.1)
- (E6.1, E6) (E1) (E2) (E3) (E4) (E5) nada aqui. Lote D2 do 099: S5 (motivos da escalação), S6 (motivos de encerramento) e S7 (reclassificação, AJUSTE_PRIORIDADE_COM_FONTE = true, versão de critério com afeta S3 e S7) com dado real, lendo os domínios cpe_* e etapa_fluxo do D1b pelo de-para; antes da vigência do fluxo do PROC o motivo fica sem dado real. Regras: /home/rodrigoisensee/pedidos-assistente/ordem-da-noite-099.md (linhas 82 a 84 e 105 a 106) e /home/rodrigoisensee/pedidos-assistente/decisoes-manha-099.md (itens 10 e 20 e as L15 a L20). Tudo pela biblioteca compartilhada; abaixo de 20 itens não publica; Acelerato nunca mistura com BusinessMap; nada de pessoa. Regra não decidida nesses textos: pare e liste as perguntas, sem decidir. S5, S6 e S7 entram em METRICAS_ORIGEM_REAL; contrato, docs/api/metricas.md, testes (unitários e pg) e CHANGELOG.
- arquivos: CHANGELOG.md, packages/, server/, docs/api/, web/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 0c8784bc13087743ae517788f17209652cb229011ffdd593580621e8c33b4e10 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (n…" · outra
- "E1.5 (n…" · outra
- "E2.1 (j…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-d2-motivos-sust` igual ao head local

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
