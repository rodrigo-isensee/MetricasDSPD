Agente destino: forge:tech-lead
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/110-gitdev-e-claude   Base: develop   Base-sha: 709e15e2fd93e5d2b107d87c2d82ce8b46bfc73a
Etapa: codigo   Cobre: E2.62

## Objetivo
Documentação e CLAUDE.md no GitDev, sem o GitHub.

## Entregar
- "E2.62 (tech-lead): lote B da normalização do GitDev (docs/devops/110-gitdev-normalizar.md): docs de engenharia sem GitHub (fluxo-homologacao, README, guia-do-desenvolvedor, praticas, operacao-banco, ci-metricas) e o CLAUDE.md com o fluxo no GitDev e o Acelerato pela tabela MySQL (ADR 0023, decisão do dono), na worktree ~/MetricasDSPD-wt/110-docs." (E2.62)
- (E2.62, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-docs (origin/develop do GitDev), só com Edit, aplique o lote B de docs/devops/110-gitdev-normalizar.md (repositório principal, seções 1 e 4): tire as referências ao GitHub (gh pr merge, ruleset, homolog-aprovada, Actions, Dependabot) de docs/engineering/fluxo-homologacao.md, README.md, docs/engineering/guia-do-desenvolvedor.mde docs/engineering/praticas.md (os de docs/devops/ ficam para o devops-engineer depois), trocando pelo fluxo no GitDev (MR, branches protegidas, pipeline do DevOps em devops/pipelines; os testes ainda não rodam no pipeline, por decisão do dono); e no CLAUDE.md: o fluxo de branches e a homologação no GitDev (sem o check homolog-aprovada do GitHub), e a regra do Acelerato alinhada à ADR 0023 (lido pela tabela MySQL com TLS fixado, só leitura, nada é escrito no Acelerato; a allow-list de campos de pessoa continua), sem tirar nenhuma regra inviolável. Use as decisões do dono do pedido 110 (P-110-9, P-110-16, P-110-18). Não mexa em .github/ nem em código. Liste cada mudança. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: CLAUDE.md, README.md, docs/engineering/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 7e1964758589e95fe8652700d9c0559597fd97871a4a43aa118bd1592a20aeb3 (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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
- "E2.24"
- "E2.25"
- "E2.26"
- "E2.27"
- "E2.28"
- "E2.29"
- "E2.30"
- "E2.31"
- "E2.32"
- "E2.33"
- "E2.34"
- "E2.35"
- "E2.36"
- "E2.37"
- "E2.38"
- "E2.39"
- "E2.40"
- "E2.41"
- "E2.42"
- "E2.43"
- "E2.44"
- "E2.45"
- "E2.46"
- "E2.47"
- "E2.48"
- "E2.49"
- "E2.50"
- "E2.51"
- "E2.52"
- "E2.53"
- "E2.54"
- "E2.55"
- "E2.56"
- "E2.57"
- "E2.58"
- "E2.59"
- "E2.60"
- "E2.61"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e CLAUDE.md`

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
