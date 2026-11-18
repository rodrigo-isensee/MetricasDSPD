Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.2

## Objetivo
Plano da divisão do monorepo em back-end e front-end no GitDev.

## Entregar
- "E2.2 (software-architect): plano da divisão do monorepo em dois projetos no GitDev (protheus/metricas-dspd para o back-end e protheus/metricas-dspd-frontend para o front-end): o que vai para cada lado, a biblioteca packages/metricas, o contrato da API, os testes e2e, a história do git e a ordem, sem mover nada." (E2.2)
- (E2.2, E2) (E1) nada aqui. (E2) O dono decidiu dois projetos no GitDev: protheus/metricas-dspd (back-end) e protheus/metricas-dspd-frontend (front-end). Grave docs/architecture/110-divisao-repositorios.md com: o que vai para cada lado (server, web, packages/metricas, e2e, tools, docs, docs/pedidos e quadro, configuração do Forge e .github); como fica a biblioteca compartilhada (pacote publicado no registry do GitDev, cópia versionada ou submódulo), lembrando a regra do CLAUDE.md de que todo cálculo passa pela biblioteca única; o contrato da API (OpenAPI) entre os dois; os testes e2e que sobem os dois; se a história do git é preservada (git filter-repo por pasta) e a ordem segura dos passos; riscos, custo e o que conflita com ADRs e com o docs/devops/110-plano.md; e as perguntas ao dono. Leia o plano docs/devops/110-plano.md e a estrutura da origin/develop. Write, sem mover nada, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até c7c2e741b3eb267538a06f68f6bb17998d15e78a4590dda25f1cfa40a91cab2a (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/architecture/110-divisao-repositorios.md`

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
