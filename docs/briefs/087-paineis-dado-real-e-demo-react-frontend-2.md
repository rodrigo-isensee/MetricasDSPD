Agente destino: forge:react-frontend
Pedido: 087-paineis-dado-real-e-demo
Tipo: codigo
Branch: feature/087-k215-tela   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: codigo   Cobre: E3.15

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Entregar
- "E3.15 (react-frontend): K-215 tela: texto do recorte da Sustentação lido do campo recorte do contrato, com a lista longa pelo desenho validado pelo dono (docs/ux/087-k215-lista-longa.md); mock com o recorte; na feature/087-k215-tela, empilhada na feature/087-k215-recorte." (E3.15)
- (E3.15, E3) (E1), (E2), (E4), (E5) e (E7) nada aqui: outras etapas. K-215 tela na worktree /home/rodrigoisensee/MetricasDSPD-052b (HEAD destacado; reservada a esta etapa). Ela tem 2 arquivos sem rastreio do pedido 060 (docs/architecture/060-sem-mock.md e outro): não os toque nem commite. Ela tem também, sem rastreio, o desenho docs/ux/087-k215-lista-longa.md, validado pelo dono (opção a): o seu primeiro commit é só dele (docs(ux): lista longa do recorte do K-215, validada pelo dono). Fora do sandbox: git fetch; git switch --no-track -c feature/087-k215-tela origin/feature/087-k215-recorte; confira com git branch --show-current antes de cada commit. Implemente pelo desenho (CA-1 a CA-10): o texto que explica o recorte da Sustentação passa a vir do campo opcional recorte de OpcoesFiltroSustentacao (rota GET /api/v1/filtros/acelerato); nome da organização literal como no Acelerato e equipes com o nome inteiro (decisão do dono); até 3 organizações ou tipos e 4 equipes por extenso na frase, acima disso a contagem e um details nativo com a lista completa ("Ver as N equipes"); sem o campo, o texto atual fica como está. Mock da API com o recorte (sem dado de pessoa). Testes com e sem o campo, nas fronteiras 3/4 e 4/5, leitor de tela pelo DOM; mutantes das guardas (restaure copiando o original); cobertura web 100% na suíte web inteira. Até 2 suítes pesadas rodam ao mesmo tempo na máquina: espere só se já houver 2 (pgrep -f com o padrão de node vitest.mjs, bin/tsc ou eslint); vitest --maxWorkers=2. CHANGELOG em Adicionado. Commits pequenos. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k215-tela. Para o forge-check use o PATH normal. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: docs/ux/087-k215-lista-longa.md, web/src/, CHANGELOG.md

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até c2185ac676f7412ea50e2f442363a7aa40c229933348e920eaad7d01a80356b5 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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
- PQ-2 (cmd): `git -C /home/rodrigoisensee/MetricasDSPD-052b log --oneline -1 -- docs/ux/087-k215-lista-longa.md` · espera: rc=0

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
