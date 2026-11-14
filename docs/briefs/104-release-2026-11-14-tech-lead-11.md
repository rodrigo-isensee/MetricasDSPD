Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: fix/k276-o1-o2-ux   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E1.50

## Objetivo
Levar à develop, sem PR vermelho, tudo o que já tem os portões completos, agora que a release 104 saiu da develop.

## Entregar
- "E1.50 (tech-lead): fila de PRs pós-release 104 com a develop descongelada: forge-check pr em cada branch pronta, corpos atualizados e o arquivo /home/rodrigoisensee/pedidos-assistente/fila-pos-104-v2.txt para o assistente do app abrir; commit do parecer de UX do K-276." (E1.50)
- (E1.50, E1) (E2) e (E3) nada aqui: outras etapas. A develop foi descongelada (release 104 no PR 417 para a main; PR 416 já na develop). Monte a fila de PRs para o assistente do app abrir; você não abre PR nem faz merge. Trabalhe na worktree /home/rodrigoisensee/MetricasDSPD-052f (git fetch; git switch --detach origin/fix/k276-o1-o2-ux, fora do sandbox). Primeiro: o parecer de UX do K-276 está sem rastreio nessa worktree em docs/ux/075-revisao-k276.md (o papel de UX não tem shell): commit só dele (docs(ux): revisão do K-276 implementado, aprovada) e push sem -u nem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k276-o1-o2-ux. Depois, para cada branch abaixo, rode forge-check pr (PATH normal da sessão; leia a ajuda) contra a develop e anote o que falta: fix/k324-concentracao (K-324 A+B mais E4.72 num PR só; substitui o PR da fix/k324-recolher, que leva o parecer de QA no formato antigo), feature/097-k332-setores, feature/087-k330-d1-comment (precisava do delta da segurança), fix/k324c-cartao-recolher (conflito add/add de pareceres com o A+B), fix/k323-filtros-web, fix/k276-o1-o2-ux, fix/k143-compose, docs/k309-pre-push-proposto, docs/104-roteiro-dono, e as branches dos PRs já previstos do K-325, K-327 e do lote K-236/K-243 (corpos em /home/rodrigoisensee/pedidos-assistente/corpo-k325.md, corpo-k327.md, corpo-k236-k243.md; ache a branch pelo corpo ou por git branch -r). Atualize ou crie os corpos em /home/rodrigoisensee/pedidos-assistente/ (corpo-k324ab.md passa a cobrir a E4.72: decisão 1a do dono, critério 097:concentracao-sem-linha-sem-projeto, contrato com horasSemProjeto opcional; corpo-k276.md com a linha do teto do review; corpo-k143.md novo) e escreva /home/rodrigoisensee/pedidos-assistente/fila-pos-104-v2.txt: um gh pr create --repo rodrigo-isensee/MetricasDSPD --base develop --head <branch> --title ... --body-file ... por linha, na ordem de merge sem conflito (o roteiro do dono primeiro, porque o dono o usa depois da main; o C depois do A+B), a regra de merge (squash, travado no head, update-branch e CI verde de novo), e, por branch, o que ainda falta antes do merge (linha entrega conferida no Histórico do pedido é do Jarvis: liste pedido, branch e head que faltam). Não mexa nos pedidos nem no KANBAN.md. Nada em /tmp fora do scratchpad.
- arquivos: docs/ux/075-revisao-k276.md

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até 0aae8697626b344931d0aa802d53e609ae937c2afd092932e80c9e0786f4b75e (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra
- "E1.8 (devops…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (qa-eng…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (tech-l…" · outra
- "E1.13 (devops…" · outra
- "E1.45 (agile-…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k276-o1-o2-ux` igual ao head local
- PQ-2 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/fila-pos-104-v2.txt` · espera: rc=0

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
