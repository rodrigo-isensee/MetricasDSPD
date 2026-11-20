Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: fix/111-k463-visao-geral-sem-dado   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E2.21

## Objetivo
Volta do K-463: o S1 sem dado real no cartão Sustentação e a faixa de atenção.

## Entregar
- "E2.21 (react-frontend): volta do K-463, S1 sem dado real no cartão Sustentação e a faixa de atenção." (E2.21)
- (E2.21, E2) (E1) nada aqui. (E3) nada aqui. (E4) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k463 (repositório do front, branch fix/111-k463-visao-geral-sem-dado, head 03f0421 (outro repositório)), corrija os dois bloqueantes numa volta só: (1) A1 do review (docs/reviews/111-k463-visao-geral-sem-dado.md): quando a API tira o S1 do cartão Sustentação (no back, chamado sem escala_p) ela manda só a parte S1 em semDadoReal, e o front não lê essa parte, então o S1 some sem aviso; mostre no cartão Sustentação o EstadoSemDadoReal do S1 com o motivo (código VG-S1, como o review sugere), sem número, com teste que cai sem a correção e que use o formato real da API (o nível ausente em niveis quando for o caso, recomendado A2 do review); (2) A1 da revisão de UX (docs/ux/111-k463-visao-geral-sem-dado-revisao.md): a FaixaAtencao (VisaoGeralPage.tsx perto da linha 350) diz Nada pede atenção agora mesmo com partes sem dado real; passe estado parcial quando houver parte sem dado real e sem-dado-real quando todos os níveis estiverem sem dado (o componente já trata esses estados), com teste. Os pareceres e a revisão chegam à worktree pelo assistente; se ainda não estiverem lá, use este texto. Rode o vitest de src/features/visao-geral e src/components com 2 workers, typecheck, eslint e prettier nos tocados. Commit seu na branch, sem push (o assistente envia). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/visao-geral/, web/src/components/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E2.21` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E2.21 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:15): Q-6 (E2): o campo 50 Objetivo Estratégico ganha as opções Manutenção, Obrigação legal e Sem objetivo estratégico além dos objetivos, como pede o briefing; a configuração no BusinessMap é do dono ou de quem administra o quadro → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:09): Q-14a (E2, L10): projeto com o campo 50 Objetivo Estratégico vazio vira não informado, fora do denominador e contado à parte, visível no painel; Sem objetivo estratégico é a opção explícita do campo → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E3.1 · outras delegações
- E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k463/web/src/features/visao-geral/VisaoGeralPage.tsx` · existe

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
