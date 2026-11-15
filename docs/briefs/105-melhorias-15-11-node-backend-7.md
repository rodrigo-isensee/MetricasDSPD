Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: feature/099-d2-motivos-sust   Base: develop   Base-sha: 204924b28627505dc6de9fcd2ad906979112a11c
Etapa: codigo   Cobre: E6.2

## Objetivo
S5, S6 e S7 da Sustentação com dado real.

## Entregar
- "E6.2 (node-backend): D2 com as respostas do dono às P1 a P3." (E6.2)
- (E6.2, E6) (E1) (E2) (E3) (E4) (E5) nada aqui. Retome o D2 (S5, S6, S7) que você parou na E6.1, com as decisões do dono gravadas neste pedido: P1 = B, os cinco fluxos seguem o PROC (os três de agosto, SSVO - INCIDENTE e DSPD SSVO MELHORIAS/PROJETOS); fora deles, sem dado real com nota de quantos ficaram fora. P2 = A, de-para só dos pares óbvios (caixa e vírgula); Solução Definitiva Validada, Encerrado com Contorno e Plano de Ação e Não é Problema viram outro. P3 = A, faixa própria Outro separada de Não informado no S5 e no S6; contrato muda sem convivência. Decisões técnicas do time, já tomadas: S5 Risco de estouro de SLA com n = 0 e nota (sem fonte); S7 não separa Não de campo vazio, com nota; versão de critério com afeta S3 e S7; lista de fluxos do PROC num arquivo versionado junto do domínio do D1b. Tudo pela biblioteca compartilhada; abaixo de 20 não publica; sem pessoa; Acelerato sem BusinessMap. S5, S6 e S7 em METRICAS_ORIGEM_REAL; contrato, docs/api/metricas.md, web se o contrato mudar a tela, testes unitários e pg, CHANGELOG. Regra nova não prevista: pare e relate.
- arquivos: CHANGELOG.md, packages/, server/, docs/api/, docs/architecture/fontes/, web/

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
