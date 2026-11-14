Agente destino: forge:react-frontend
Pedido: 075-bloqueios-reais
Tipo: codigo
Branch: fix/k276-o1-o2-ux   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E3.7

## Objetivo
Fechar as ressalvas baixas da revisão de UX do O1 e do O2 no Operacional (bloqueios): leitura mais clara do gráfico e da tabela, inclusive para quem usa leitor de tela.

## Entregar
- "E3.7 (react-frontend): K-276, achados 2 a 6 da revisão de UX do lote 9a (docs/ux/075-revisao-l9a.md): decisão do O1 também pela série, anel do O2 sem esconder o triângulo do P95, legenda do anel só com bloqueados, apoio do O2 em text-sm, coluna Bloqueado com texto para leitor de tela; na branch fix/k276-o1-o2-ux. Achados 1 e 7 esperam o dono." (E3.7)
- (E3.7, E3) K-276 (E3). (E2) e (E4) nada aqui: outras etapas. Achados 2 a 6 da revisão de UX do lote 9a (docs/ux/075-revisao-l9a.md, seção Achados), na worktree /home/rodrigoisensee/MetricasDSPD-052f, branch fix/k276-o1-o2-ux (da develop atual, só local). Achado 2: o O1 não decide "sem bloqueio" só por hoje.bloqueados; se uma coluna vier com bloqueados nulo, a barra avisa (CartaoO1.tsx). Achado 3: no O2, item bloqueado e acima do P95 mantém o triângulo do P95 e ganha o anel por cima, sem uma forma esconder a outra (CartaoO2.tsx). Achado 4: a legenda "anel: bloqueado" só aparece quando há item bloqueado. Achado 5: o texto de apoio do O2 vai de text-xs para text-sm text-texto-2, como os outros apoios. Achado 6: o travessão da coluna Bloqueado ganha texto para leitor de tela (sr-only "não bloqueado" ou texto visível "não"). Fora: achado 1 (texto "sem dado real" do O1 quando bloqueados é nulo) e achado 7 (série de bloqueados no O1) esperam decisão do dono. Só web/: sem contrato, mock, migração nem CHANGELOG, a menos que o texto de ajuda mude para quem usa (então uma linha em Corrigido). Testes de cada achado, mutantes mortos (restaure copiando o original), cobertura da web 100% (vitest com --maxWorkers=2; antes, confira FORA do sandbox com ps -eo pid,etime,cmd se há outro comando pesado). Commits pequenos; git fora do sandbox; push sem -u nem force, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k276-o1-o2-ux). Não abra PR. Nada em /tmp fora do scratchpad.
- arquivos: web/src/features/, CHANGELOG.md

## Ler
- comece por `forge-check proximo 075-bloqueios-reais` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/075-bloqueios-reais.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 075-bloqueios-reais até c166a8738a8bd344c2b9d3c3d78fffc1ddf47073e303a80503f9145ee45b4171 (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/075-bloqueios-reais.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0022, ADR 0029, ADR 0004
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (softwa…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (dono…" · outra
- "E1.4 (node-b…" · outra
- "E1.5 (react-…" · outra
- "E1.6 (tech-l…" · outra
- "E1.7 (securi…" · outra
- "E1.8 (qa-eng…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (ux-des…" · outra
- "E3.1 (softwa…" · outra
- "E3.2 (ux-des…" · outra
- "E3.3 (tech-l…" · outra
- "E3.4 (securi…" · outra
- "E3.5 (softwa…" · outra
- "E3.6 (ux-des…" · outra
- "E5.1 (devops…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k276-o1-o2-ux` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter web exec vitest run --coverage --maxWorkers=2` · espera: rc=0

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
