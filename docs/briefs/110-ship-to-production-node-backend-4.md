Agente destino: forge:node-backend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-l3-pacotes   Base: develop   Base-sha: ab7c0dae47bd6f6628020af9e5a38cadb7448875
Etapa: codigo   Cobre: E2.8

## Objetivo
Passo 2 da divisão: biblioteca empacotada e a web consumindo os pacotes.

## Entregar
- "E2.8 (node-backend): passo 2 da divisão (docs/architecture/110-divisao-repositorios.md e ADR 0034): empacotar contratos, metricas e mock em JS e .d.ts, versão única, e provar no monorepo que a web funciona consumindo os pacotes empacotados (pnpm pack, sem registry), com o mesmo número de testes e o mesmo hash da base mock." (E2.8)
- (E2.8, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l3, siga o passo 2 de docs/architecture/110-divisao-repositorios.md e a ADR 0034 (docs/architecture/adr/0034-biblioteca-publicada-no-gitdev.md), ambos no repositório principal: empacotar packages/contratos, packages/metricas e packages/mock em JS ESM e .d.ts (dist, exports com types antes de import, files dist, versão única nos três), com o openapi.json dentro de contratos, sem mudar o comportamento nem a API pública; e escrever o roteiro de prova que o assistente roda, com os comandos exatos: build dos três, pnpm pack, instalar os .tgz na web no lugar do workspace numa cópia descartável, node -e import de cada entrada, e a contagem de testes da web e o hash da base mock iguais aos de antes. Escolha a ferramenta de build mais simples que funcione (tsc com emit ou tsup) e justifique. Diga o que fica pendente para o registry do GitDev. Edit e Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: packages/, web/, docs/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até fc511f006ce69d37a9823fe85c575cc838506e46468e8ba2c1184e44fd3f19a5 (8 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.9"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e packages/metricas/package.json`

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
