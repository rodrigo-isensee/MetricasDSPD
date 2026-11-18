Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: feature/098-b1-nomes-times   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: codigo   Cobre: E1.8

## Objetivo
Volta 1 do lote B1 do K-274 pelas falhas medidas.

## Entregar
- "E1.8 (node-backend): volta 1 do B1 com as 3 falhas da medida (fila306-ASSISTENTE): texto do RAISE com slug, colisão de vigência no T-B1.5 e contagem de grants em referencia-times.pg.test.ts:172." (E1.8)
- (E1.8, E4) (E1) (E2) (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-052h (sem commit; seu diff está lá), só com Edit/Write, corrija as 3 falhas de /home/rodrigoisensee/pedidos-assistente/fila306-ASSISTENTE-b1-resultado.txt (logs em ~/.metricas-k274/b1): (b) a mensagem do RAISE da 0043 cita slug e casa o teste que proíbe slug no SQL: reescreva a mensagem sem a palavra, sem afrouxar o teste; (c) T-B1.5 em nomes-times.pg.test.ts:174 colide na chave de ref_time porque a vigência posterior usa current_date, a mesma da correção: use data posterior; (d) referencia-times.pg.test.ts:172 espera 50 linhas e vem 97 (50 + 47 vigências novas): ajuste para o que o grant deve provar (vigentes com vigente_ate nulo, ou a contagem certa com o motivo). A falha sequenciais (falta a 0042 do T8) é esperada. Diga o que mudou e se os comandos de medida mudam. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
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
