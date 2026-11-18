Agente destino: forge:node-backend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-apm   Base: develop   Base-sha: ab7c0dae47bd6f6628020af9e5a38cadb7448875
Etapa: codigo   Cobre: E2.24

## Objetivo
Lote 4: agente Elastic APM no server com a configuração obrigatória da segurança.

## Entregar
- "E2.24 (node-backend): lote 4, agente Elastic APM no server pela configuração obrigatória de docs/security/110-elastic-apm.md, na worktree ~/MetricasDSPD-wt/110-l5-apm." (E2.24)
- (E2.24, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l5-apm, implemente o agente elastic-apm-node no server seguindo à risca a configuração obrigatória e os achados A1 a A3 de docs/security/110-elastic-apm.md (repositório principal): módulo próprio de partida, carregado antes de qualquer import nas entradas (api, worker e jobs), que só carrega o pacote se ELASTIC_APM_SERVER_URL existir; opções fixas (captureBody off, captureHeaders false, centralConfig false, cloudProvider none, logLevel warn, verifyServerCert true); sanitizeFieldNames ampliado com *secret*; filtro de erro que apaga as propriedades do erro; filtro de span que tira SQL com literal; apagar as ELASTIC_APM_* que mudariam as opções; do ambiente só URL, token ou chave, nome do serviço, ambiente e CA. Testes unitários: sem URL o pacote não carrega; com URL as opções saem fixas; os filtros. A dependência entra pelo assistente (versão exata, linha 4.x): escreva o código importando o pacote normalmente e diga a versão a fixar. Acrescente as ELASTIC_APM_* ao .env.example não dá (proteção do terminal): proponha as linhas no relatório. Diga o comando de medida. Edit e Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: server/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até d378a1cb66d14fcaa05a59dedc5a15ace9388707735f97a7af99ad0feaeeeb3a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0033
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
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"
- "E2.19"
- "E2.20"
- "E2.21"
- "E2.22"
- "E2.23"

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
