Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-l2-pem-acelerato   Base: develop   Base-sha: ab7c0dae47bd6f6628020af9e5a38cadb7448875
Etapa: codigo   Cobre: E2.16

## Objetivo
Volta do lote 2: a documentação acompanha o código do certificado.

## Entregar
- "E2.16 (software-architect): volta do lote 2 pelo A1 bloqueante do review (ADR 0023 §3 com nota datada: exatamente uma fonte do certificado, FILE ou PEM) e o A3 (plano 110 e docs de devops 105, 061 e runbook alinhados ao _CERT_PEM em memória) e o A1 da segurança." (E2.16)
- (E2.16, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l2, só com Edit, cumpra o A1 bloqueante de docs/reviews/110-l2-pem-acelerato.md e o A1 de docs/security/110-l2-pem-acelerato.md (ambos na worktree): uma nota datada (2026-11-18, pedido 110) no §3 de docs/architecture/adr/0023-acelerato-pela-tabela-mysql.md dizendo que o certificado vem de exatamente uma fonte, ACELERATO_MYSQL_TLS_CERT_FILE (arquivo, desenvolvimento local) ou ACELERATO_MYSQL_TLS_CERT_PEM (conteúdo, produção), com a impressão SHA-256 como autoridade, sem reescrever o resto da ADR. E o A3 do review: alinhar ao _CERT_PEM em memória as menções ao certificado nos docs de devops que o review cita (105, 061 e o runbook da coleta) com uma nota curta. Não toque no código. Diga os arquivos e linhas mudados. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até fc511f006ce69d37a9823fe85c575cc838506e46468e8ba2c1184e44fd3f19a5 (8 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/architecture/adr/0023-acelerato-pela-tabela-mysql.md`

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
