Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: feature/098-b1-nomes-times   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: codigo   Cobre: E1.12

## Objetivo
Volta 2 do lote B1 do K-274 com os achados dos três portões.

## Entregar
- "E1.12 (node-backend): volta 2 do B1 com os achados dos três portões numa volta única: QA A1 a A6, review A2 a A4, segurança A1 e A2." (E1.12)
- (E1.12, E4) (E1) (E2) (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-052h (sobre 856804d2), só com Edit/Write, cumpra os achados dos pareceres gravados ali, sem commit: docs/qa/098-b1-nomes-times.md (bloqueantes A1 gatilho do T-B1.5 com UPDATE de vigente_de nas duas tabelas, A2 down com vigência posterior inclusive ref_time_workflow de outra origem e prova de não tocar em nada; recomendados A3 a A6, inclusive ddl() com lista inválida e os mutantes listados), docs/reviews/098-b1-nomes-times.md (A2 validação de slug que não dependa de mudança futura do slug.ts, A3 asserção exata em referencia-times.pg.test.ts:82, A4 com o QA) e docs/security/098-b1-nomes-times.md (A1 aspas na linha 48, A2 recusar $ nos nomes). A falha sequenciais (0042 do T8) segue esperada. Diga o que mudou por achado e o comando de medida (o QA sugere forge-testes --vermelho acb62951 com árvore limpa). Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: server/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até f9f63d3b5ab218c4cb387dbab64d361763bc04bb7a210423a0b7708776113c8e (11 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.2"
- "E1.3"
- "E1.4"
- "E1.5"
- "E1.6"
- "E1.7"
- "E1.8"
- "E1.9"
- "E1.10"
- "E1.11"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e server/package.json`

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
