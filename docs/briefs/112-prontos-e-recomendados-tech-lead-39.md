Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k460-s12-sem-sistema   Base: develop   Base-sha: da6fc4b1f4238eb2477763c276526f99cb789fd7
Etapa: codigo   Cobre: E1.74

## Objetivo
K-460: decisão do tech-lead sobre a mudança incompatível de pattern no S12 e no O17.

## Entregar
- "E1.74 (tech-lead): K-460, aceite ou /api/v2 da mudança incompatível de pattern no S12 e no O17 (política de mudança §2 e §5)." (E1.74)
- (E1.74, E1) (E2) nada aqui. (E3) nada aqui. (E1) K-460 na worktree /home/rodrigoisensee/MetricasDSPD-wt/k460-s12-sistema (branch fix/112-k460-s12-sem-sistema, mudança ainda sem commit, leia com git diff dentro dela): o autor pôs regex /\S/ em porSistema[].sistema e reincidencia[].sistema do S12 e em porSistema[].sistema do O17 (packages/contratos/src/schemas.ts), mais campos opcionais semSistema no S12. O pnpm run docs:check, rodado dentro da worktree, falha com mudança INCOMPATÍVEL em resultados/S12 e resultados/O17 porque o pattern novo na resposta é incompatível pela tabela da docs/contratos/politica-de-mudanca.md (§2, linha do limite pattern). O desenho docs/architecture/112-k493-k460-contratos.md e o parecer do review E1.70 (na worktree /home/rodrigoisensee/MetricasDSPD-wt/k493-k460-desenho, só leitura) não previram isso. Pela §5, a escolha entre aceite em docs/contratos/snapshots/aceitas.json (fluxo da §2) e contrato novo /api/v2 é do software-architect com o tech-lead; o prazo de convivência só seria do usuário no caso do v2. Leia o web na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k490 ou no repositório do front, se precisar, para saber se algum consumidor depende de sistema vazio. Decida aceite ou /api/v2 do ponto de vista do code review e do gate. O arquivo é docs/reviews/112-k460-aceite-tech-lead.md no checkout principal /home/rodrigoisensee/Metricas/MetricasDSPD. Grave a sua decisão com Write num arquivo novo, com a justificativa e, se for aceite, o motivo pronto para a entrada (mínimo de 10 caracteres). Não edite schemas.ts, aceitas.json nem as fotografias; sem commit, sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env. Sem o pronto, sem pg e sem e2e.
- arquivos: docs/reviews/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.74` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 522fa55869e553555343f0f96a578ed3d7feb3041542c7b3abcec33ea37801ae (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E1.57, E1.58, E1.59, E1.60, E1.61, E1.63, E1.69, E1.70, E1.71, E1.72, E1.73, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22 · outras delegações
- E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62 · outras delegações
- E2.63, E2.64, E2.65, E2.66, E2.67 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k460-s12-sistema/packages/contratos/src/schemas.ts` · existe

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
