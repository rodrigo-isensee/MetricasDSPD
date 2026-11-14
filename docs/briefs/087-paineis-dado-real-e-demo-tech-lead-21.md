Agente destino: forge:tech-lead
Pedido: 087-paineis-dado-real-e-demo
Tipo: codigo
Branch: feature/087-k215-tela   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: codigo   Cobre: E3.27

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Entregar
- "E3.27 (tech-lead): commit da revisão de UX delta do K-215 tela e corpo e comando do PR da tela (feature/087-k215-tela, empilhada na feature/087-k215-recorte)." (E3.27)
- (E3.27, E3) (E1), (E2), (E4), (E5) e (E7) nada aqui: outras etapas. Na worktree /home/rodrigoisensee/MetricasDSPD-052b (reservada a esta etapa; não toque nos 3 arquivos sem rastreio do pedido 060). Fora do sandbox: git fetch; confira com git branch --show-current que está na feature/087-k215-tela e git merge --no-edit origin/feature/087-k215-tela (traz os pareceres de review e QA). O parecer delta da UX está sem rastreio em docs/ux/087-revisao-k215-tela-delta.md (o papel de UX não tem shell): commit só dele (docs(ux): delta da revisão do K-215 tela, aprovado) e push sem -u nem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k215-tela. Depois, para o PR da tela (review, QA e UX aprovados no código d47167f1, CI verde): rode forge-check pr 087-paineis-dado-real-e-demo --ref origin/feature/087-k215-tela --base origin/develop e git merge-tree contra a origin/develop atual e contra os PRs abertos (gh pr list). O PR da tela entra depois do PR do K-215 servidor (feature/087-k215-recorte, ainda não aberto; ele entra depois do 425, K-332, por conflito em docs/api/metricas.md). Escreva /home/rodrigoisensee/pedidos-assistente/corpo-k215-tela.md no padrão dos outros corpos (o que muda, provas, portões, teto excedido de 427 linhas com o motivo que o review deu, o e2e de teclado e 375 px como cartão à parte, regra 27a e 2a do dono se o forge-check pr só acusar a conferência) e /home/rodrigoisensee/pedidos-assistente/k215-tela-abrir-pr.txt com a linha gh pr create --repo rodrigo-isensee/MetricasDSPD --base develop --head feature/087-k215-tela ..., o head de 40 caracteres, a ordem e o que falta antes do merge. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: docs/ux/087-revisao-k215-tela-delta.md

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até c2185ac676f7412ea50e2f442363a7aa40c229933348e920eaad7d01a80356b5 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (react-…" · outra
- "E2.3 (node-b…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (node-b…" · outra
- "E3.3 (softwa…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (qa-eng…" · outra
- "E3.6 (tech-l…" · outra
- "E3.7 (softwa…" · outra
- "E3.8 (node-b…" · outra
- "E3.9 (tech-l…" · outra
- "E3.10 (qa-eng…" · outra
- "E3.11 (node-b…" · outra
- "E3.12 (ux-des…" · outra
- "E3.13 (tech-l…" · outra
- "E3.14 (qa-eng…" · outra
- "E3.15 (react-…" · outra
- "E3.16 (tech-l…" · outra
- "E3.17 (node-b…" · outra
- "E3.18 (tech-l…" · outra
- "E3.19 (qa-eng…" · outra
- "E3.20 (tech-l…" · outra
- "E3.21 (qa-eng…" · outra
- "E3.22 (ux-des…" · outra
- "E3.23 (react-…" · outra
- "E3.24 (tech-l…" · outra
- "E3.25 (qa-eng…" · outra
- "E3.26 (ux-des…" · outra
- "E4.1 (devops…" · outra
- "E4.2 (tech-l…" · outra
- "E4.3 (qa-eng…" · outra
- "E4.4 (securi…" · outra
- "E4.5 (tech-l…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (tech-l…" · outra
- "E4.8 (qa-eng…" · outra
- "E4.9 (securi…" · outra
- "E4.10 (devops…" · outra
- "E4.11 (tech-l…" · outra
- "E4.12 (tech-l…" · outra
- "E5.1 (tech-l…" · outra
- "E6.1 (dono…" · outra
- "E6.2 (agile-…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E7.3 (tech-l…" · outra
- "E7.4 (qa-eng…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k215-tela` igual ao head local
- PQ-2 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/k215-tela-abrir-pr.txt` · espera: rc=0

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
