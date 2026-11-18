Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-l1-env-e-docs   Base: develop   Base-sha: ab7c0dae47bd6f6628020af9e5a38cadb7448875
Etapa: codigo   Cobre: E2.5

## Objetivo
Lote 1 do plano 110: exemplos de configuração e notas de documentação.

## Entregar
- "E2.5 (devops-engineer): lote 1 do plano 110 na worktree ~/MetricasDSPD-wt/110-l1 (feature/110-l1-env-e-docs): variáveis faltantes dos .env.example propostas em docs/devops/110-env-exemplo-proposto.md (o assistente aplica) e notas nos docs da VM e da homologação." (E2.5)
- (E2.5, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l1, siga o Lote 1 e a dimensão Config e segredos de docs/devops/110-plano.md (repositório principal). A proteção do terminal impede ler ou editar qualquer .env*: leia os .env*.example só por git show HEAD:<caminho> e grave o conteúdo completo proposto de .env.example e server/.env.example (variáveis faltantes PORT, HOST, WORKER_*, DSPD_MODO_MOCK, DB_*, DSPD_BACKUP_*, com comentário curto e um bloco só desenvolvimento; nunca valor real de segredo) em docs/devops/110-env-exemplo-proposto.md, dentro da worktree, para o assistente aplicar. Acrescente uma nota curta no topo de docs/devops/105-implantacao-vm.md e de docs/engineering/fluxo-homologacao.md dizendo que o runtime de homologação e produção passa ao Kubernetes do DevOps da Unifique (ADR 0033, proposta) e que o documento fica como histórico. Edit e Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox. Sem commit.
- arquivos: docs/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 12ef4afeb2f78223eeba3dc7a2ae10401a81a15be22c92f9820c815acef58b66 (7 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.6"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/devops/110-plano.md`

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
