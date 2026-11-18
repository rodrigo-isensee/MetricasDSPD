Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: feature/098-b1-nomes-times   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: codigo   Cobre: E1.6

## Objetivo
Lote B1 do K-274: os times do BusinessMap com o nome real.

## Entregar
- "E1.6 (node-backend): lote B1 (migração com os nomes reais dos times) na worktree /home/rodrigoisensee/MetricasDSPD-052h, em paralelo à E1.5." (E1.6)
- (E1.6, E4) (E1) (E2) (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-052h (branch feature/098-b1-nomes-times), só com Edit/Write, implemente o lote B1 de docs/architecture/features/098-plano.md (repositório principal) com as decisões 7 a 9 do pedido 098 e os recomendados do docs/reviews/098-plano.md que tocam o B1: migração com os nomes reais por vigência de correção (T2.6), sem sobrescrever histórico; times 24 e 25 inativos e workflows 127 e 220 para os times 20 e 10; Falcon (Escritório de Projetos) e Falcon (Marketing e Vendas); ATO e EXA Books; validações que falham antes de gravar; down que desliga o gatilho; slug calculado fora do SQL. O número da migração: o próximo livre depois de 0042, que três branches do 105 já usam (diga qual escolheu). Testes do server para a migração e as validações. Nenhum nome de pessoa; não copie o arquivo de consultas do dono. Diga o comando exato que o assistente roda (teste do server e migração). Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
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
