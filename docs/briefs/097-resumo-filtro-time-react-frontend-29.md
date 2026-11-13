Agente destino: forge:react-frontend
Pedido: 097-resumo-filtro-time
Tipo: codigo
Branch: fix/k303-vazio-apontamento   Base: develop   Base-sha: 0c9cf759fb162792e96baca06611cebc90d4f9c3
Etapa: codigo   Cobre: E4.18

## Objetivo
Retomar o lote do Apontamento do pedido 097 (K-303, K-302 e K-289) depois da queda da sessão: K-303 e K-302 já têm commit na branch local; falta conferir, completar e fazer o K-289, trazer a develop e enviar a branch.

## Entregar
- "E4.18 (react…" (E4.18)
- (E4.18) RETOMADA: a sessão anterior caiu em 13/11 19:46 e a worktree em /tmp se perdeu. Ficaram salvos na branch fix/k303-vazio-apontamento (ainda NÃO no GitHub) dois commits: df849861 K-303 e 38728ce2 K-302; confira se cobrem os critérios (docs/ux/097-k303-vazio-e-mapa.md CA-1 a CA-12) e complete o que faltar. Falta o K-289 (ajustes do L3, docs/ux/097-revisao-l3.md; o texto do aviso de pessoa A1 segue a decisão 2a). Worktree em disco: /home/rodrigoisensee/MetricasDSPD-052c. Primeiro git fetch origin e git merge origin/develop (merge, sem rebase; a develop trouxe L8a e L9). Um commit por cartão, cada critério com teste (mutação nos que guardam regra). Nenhuma métrica individual nem ranking por pessoa. Antes do push: pnpm run format:check, bash scripts/lint-alterados.sh, bash scripts/typecheck-alterados.sh e a cobertura da web inteira com --maxWorkers=2 (Branches 100%), um por vez, e cite o resumo.
- Recursos (dono, 13/11, depois da queda do WSL por saturação): no máximo UM comando pesado por vez nesta worktree (lint, typecheck, cobertura, pronto); prefira bash scripts/lint-alterados.sh e bash scripts/typecheck-alterados.sh ao eslint do repositório; vitest sempre com --maxWorkers=2; nada em /tmp; se um comando passar de 10 minutos, pare (mate o processo) e relate em vez de insistir. Sem --no-verify nem force. Git e pnpm install fora do sandbox; push com o host github.com: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k303-vazio-apontamento, sem -u nem force, commit e push em chamadas separadas.
- (E1) (E5) (E7) Nada aqui.
- arquivos: web/src/, packages/metricas/, server/tests/, docs/ux/

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 249482bbbfec064dfa5e218a8eca03facebc278c304cb37f3d77cdfb7952519b (20 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013
- aplicáveis a E4.18 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (ux-des…" · outra
- "E1.2 (softwa…" · outra
- "E1.3 (ux-des…" · outra
- "E1.4 (node-b…" · outra
- "E1.5 (tech-l…" · outra
- "E1.6 (react-…" · outra
- "E1.7 (softwa…" · outra
- "E1.8 (react-…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (securi…" · outra
- "E2.3 (react-…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (tech-l…" · outra
- "E3.3 (qa-eng…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (ux-des…" · outra
- "E3.6 (react-…" · outra
- "E3.7 (react-…" · outra
- "E4.1 (node-b…" · outra
- "E4.2 (node-b…" · outra
- "E4.3 (node-b…" · outra
- "E4.4 (node-b…" · outra
- "E4.5 (node-b…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (react-…" · outra
- "E4.8 (react-…" · outra
- "E4.9 (node-b…" · outra
- "E4.10 (node-…" · outra
- "E4.11 (node-…" · outra
- "E4.12 (react…" · outra
- "E4.13 (tech-…" · outra
- "E4.14 (tech-…" · outra
- "E4.15 (qa-en…" · outra
- "E4.16 (react…" · outra
- "E4.17 (tech-…" · outra
- "E4.19 (tech-…" · outra
- "E4.20 (node-…" · outra
- "E4.21 (tech-…" · outra
- "E4.22 (qa-en…" · outra
- "E4.23 (tech-…" · outra
- "E4.24 (qa-en…" · outra
- "E5.1 (react-…" · outra
- "E5.2 (react-…" · outra
- "E5.3 (react-…" · outra
- "E5.4 (ux-des…" · outra
- "E6.1 (node-b…" · outra
- "E6.2 (tech-l…" · outra
- "E6.3 (qa-eng…" · outra
- "E6.4 (tech-l…" · outra
- "E6.5 (node-b…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E8.1 (ux-des…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k303-vazio-apontamento` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 097-resumo-filtro-time --branch fix/k303-vazio-apontamento --base develop --base-sha 0c9cf759fb162792e96baca06611cebc90d4f9c3 --etapa codigo` · espera: rc=0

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
