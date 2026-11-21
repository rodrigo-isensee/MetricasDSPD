Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: feature/ux-marcadores-ocultas   Base: develop   Base-sha: 8e93e1d8ee2b113698a00ed512eb3927ffd01dba
Etapa: codigo   Cobre: E2.26

## Objetivo
K-445 com a develop do front que já tem a F5: resolver os conflitos do merge.

## Entregar
- "E2.26 (react-frontend): K-445 com a develop do front que já tem a F5, conflitos do merge." (E2.26)
- (E2.26, E2) (E1) nada aqui. (E3) nada aqui. (E4) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-f2b (repositório do front, branch feature/ux-marcadores-ocultas, a K-445 já aprovada em review e QA, com marcadores para as métricas ocultas) o assistente deixou em andamento o merge da develop do front ab891ba3 (outro repositório), que trouxe a F5 por squash (a K-445 saiu da F5 antes do squash). Os 2 pareceres já foram resolvidos. Conflitos de código para você: web/src/components/ui/PreferenciasPainel.ts, web/src/features/percepcao/percepcao.test.tsx, web/src/features/preferencias/PreferenciasPage.tsx, ProvedorPainelPreferencias.tsx, ProvedorPreferencias.tsx, fonte.test.ts, preferencias.test.tsx e provedores.test.tsx. Resolva mantendo as duas intenções: o que a develop tem (F5 sem sugestão por papel, com a cobertura de 100% das guardas do provedor e os textos atuais) e o que a K-445 acrescenta (marcadores das ocultas, Restaurar padrão com marcadores). Rode o vitest de src/features/preferencias, src/features/percepcao e src/components com 2 workers, typecheck, eslint e prettier. Faça git add explícito dos 8 e conclua o merge com commit (o front aceita; se o sandbox recusar o índice, diga e o assistente conclui), sem push. Não rode e2e agora (a fila do assistente usa a máquina). Nunca o pronto, sem git stash, sem git merge --abort, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/preferencias/, web/src/features/percepcao/, web/src/components/ui/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E2.26` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 2fb838b1fa597b0d088a5503ee99ab3c8d65cca27b640a2fe5206c3f3d04ea0f (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E2.26 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:15): Q-6 (E2): o campo 50 Objetivo Estratégico ganha as opções Manutenção, Obrigação legal e Sem objetivo estratégico além dos objetivos, como pede o briefing; a configuração no BusinessMap é do dono ou de quem administra o quadro → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:09): Q-14a (E2, L10): projeto com o campo 50 Objetivo Estratégico vazio vira não informado, fora do denominador e contado à parte, visível no painel; Sem objetivo estratégico é a opção explícita do campo → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10 · outras delegações
- E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29, E4.30, E4.31, E4.32, E4.33 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-f2b/web/src/features/preferencias/ProvedorPreferencias.tsx` · existe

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
