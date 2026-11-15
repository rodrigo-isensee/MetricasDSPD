Agente destino: forge:tech-lead
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E3.213

## Objetivo
O dono sabe, por cartão, o que já é dado real no Operacional e na Sustentação e o que falta, e quem destrava cada item.

## Entregar
- "E3.213 (tech-lead): inventário para o dono de quanto falta no Operacional (Semanal, BusinessMap) e na Sustentação (Acelerato): por cartão, real hoje, o que falta e quem destrava, a partir da develop e do plano docs/analises/099-dado-real-operacional.md." (E3.213)
- (E3.213, E3) (E4) nada aqui: outras etapas. Só leitura, sem commit e sem PR. Pergunta do dono, literal: "quanto falta para acabar as metricas operacionais e acelerato". Na pasta /home/rodrigoisensee/Metricas/MetricasDSPD, sem fetch (o Jarvis já trouxe), leia da origin/develop (git show origin/develop:<caminho>): docs/analises/099-dado-real-operacional.md (plano de 11/11, os 20 cartões simulados com grupos A a D e P), packages/contratos/src/origem.ts (METRICAS_ORIGEM_REAL e MOTIVO_ORIGEM_MOCK) e o git log da develop desde 11/11 (cartões K-2xx e K-3xx do 099, 097, 087, 075). Monte uma tabela por cartão do Operacional e da Sustentação: real na develop hoje (sim ou não), o que falta (código, coleta, configuração do BusinessMap ou do Acelerato feita por pessoas, pergunta do dono ainda aberta, ação do dono na base real) e quem destrava (time, pessoas do WS1 ou WS4, dono). Conte quantos estão reais, quantos o time ainda pode fazer sozinho e quantos esperam pessoas ou o dono. Inclua as branches abertas que mexem nisso (K-336, K-337, K-215, K-335 que espera a consulta C5 do dono). Escreva em /home/rodrigoisensee/pedidos-assistente/inventario-operacional-acelerato.md, curto, em português simples para o dono. Arquivos temporários só no scratchpad da sessão.
- arquivos: nenhum no repositório

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até 4e5c53ceea3fb4895905acc0283d006e4359d0dacb39b0e4fabf17c778787978 (39 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0013, ADR 0026, ADR 0028, ADR 0020, ADR 0003
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E3.2 (securi…" · outra
- "E3.20 (node-b…" · outra
- "E3.21 (softwa…" · outra
- "E3.22 (qa-eng…" · outra
- "E3.23 (softwa…" · outra
- "E3.24 (devops…" · outra
- "E3.25 (node-b…" · outra
- "E3.26 (ux-des…" · outra
- "E3.27 (tech-l…" · outra
- "E3.28 (tech-l…" · outra
- "E3.29 (tech-l…" · outra
- "E3.109 (assist…" · outra
- "E3.200 (tech-l…" · outra
- "E3.201 (node-b…" · outra
- "E3.202 (tech-l…" · outra
- "E3.203 (qa-eng…" · outra
- "E3.204 (node-b…" · outra
- "E3.205 (qa-eng…" · outra
- "E3.206 (tech-l…" · outra
- "E3.207 (react-…" · outra
- "E3.208 (tech-l…" · outra
- "E3.209 (qa-eng…" · outra
- "E3.210 (node-b…" · outra
- "E3.211 (tech-l…" · outra
- "E3.212 (qa-eng…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/inventario-operacional-acelerato.md` · espera: rc=0
- PQ-2 (cmd): `forge-check kanban` · espera: rc=0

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
