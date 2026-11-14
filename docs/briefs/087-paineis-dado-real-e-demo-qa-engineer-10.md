Agente destino: forge:qa-engineer
Pedido: 087-paineis-dado-real-e-demo
Tipo: qa
Branch: feature/087-k215-tela   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: qa   Cobre: E3.25
Revisar-sha: d47167f11f37f9c12df723d2183481c267dbf7b7

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Entregar
- "E3.25 (qa-engineer): delta do QA do K-215 tela depois da volta (d47167f1)." (E3.25)
- (E3.25, E3) (E1), (E2), (E4), (E5) e (E7) nada aqui: outras etapas. Delta do QA do K-215 tela na worktree /home/rodrigoisensee/MetricasDSPD-052g (limpa; reservada a esta etapa), branch feature/087-k215-tela (head d47167f1: a volta trouxe por merge os pareceres de review e QA e a base formatada, corrigiu os tipos de recorte.test.tsx, R1 seta própria no summary com list-none e span aria-hidden, R2 onToggle lendo currentTarget.open; CI do head verde, run 43634236900). O e2e de Enter, Espaço e 375 px não foi feito: o mock do preview não gera lista longa (precisa de mais de 4 equipes em web/src/data/mock/nucleoMock.ts); diga se isso bloqueia ou vira cartão. Antes, fora do sandbox: git fetch; git switch --detach origin/feature/087-k215-tela. Leia forge-check parecer delta docs/qa/087-k215-tela.md; prove A1 e A2 resolvidos e os testes novos de R1 e R2 (mutantes, restaure copiando o original); revalide (bloco ## Achados vazio se não sobrar achado; commit só dele). Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k215-tela; se recusado porque outro portão enviou antes, git fetch e git merge --no-edit, sem rebase. Para o forge-check e o gh use o PATH normal da sessão. Rode localmente só os arquivos tocados; banco local proibido. Só aprove com o CI do head concluído e verde. Não abra PR. Arquivos temporários só no scratchpad da sessão.

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até c2185ac676f7412ea50e2f442363a7aa40c229933348e920eaad7d01a80356b5 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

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

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
