Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/110-adr34-publicacao   Base: develop   Base-sha: 8bd7f7e81ec711b7b342e37a41ccea72a1af3737
Etapa: codigo   Cobre: E2.13

## Objetivo
F10a: trazer a develop e o cabeçalho a 200% sem rolagem horizontal.

## Entregar
- "E2.13 (react-frontend): F10a, trazer a develop e o cabeçalho a 200% em 375 px sem rolagem horizontal." (E2.13)
- (E2.13, E2) (E1) nada aqui. (E3) nada aqui. (E4) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-f10 (branch feature/mob-shell-celular do front; o selo é só carimbo): (1) traga a develop do front (gitlab-front/develop, a ponta atual) por merge, sem rebase nem force; a F9c entrou na develop e dá conflito com a F10a: mantenha o que a F10a acrescentou e o que a develop trouxe. (2) O e2e cabecalho-fonte-200 (SNO-001, cabeçalho com fonte a 200% em 375 px, sem rolagem horizontal em /, /tatico e /operacional) já cai na develop sozinha (4 falhas) e no lote da F10a (8). Ache a causa no cabeçalho e corrija no código da F10a, que é dona do cabeçalho no celular, sem afrouxar o teste. Logs em /home/rodrigoisensee/f1014-f10a/. Rode de dentro de web/ o typecheck, o eslint e o prettier nos arquivos mudados e o vitest de src/app com 2 workers; de dentro de e2e/, com 1 worker no chromium, cabecalho-fonte-200, mob-shell-celular, shell e responsivo. Commit do merge e da correção na branch, sem push. Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/app/, web/src/styles/, e2e/tests/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E2.13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até c81db0c3be3b8c6e880d95a8026bf1a70f73f037d7c5b06deb461af03af49b9c (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E2.13 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:15): Q-6 (E2): o campo 50 Objetivo Estratégico ganha as opções Manutenção, Obrigação legal e Sem objetivo estratégico além dos objetivos, como pede o briefing; a configuração no BusinessMap é do dono ou de quem administra o quadro → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:09): Q-14a (E2, L10): projeto com o campo 50 Objetivo Estratégico vazio vira não informado, fora do denominador e contado à parte, visível no painel; Sem objetivo estratégico é a opção explícita do campo → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm run typecheck` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-f10/web/src/app/NavegacaoGlobal.tsx` · existe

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
