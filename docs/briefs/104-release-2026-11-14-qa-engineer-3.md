Agente destino: forge:qa-engineer
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: fix/104-perf-tipo   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E1.10

## Objetivo
Destravar a release 104: o portão da homolog falhou porque o teste de desempenho ainda clica uma opção de tipo (Incidente) que o K-295 tirou do fluxo de propósito. O teste se atualiza; a tela está certa.

## Entregar
- "E1.10 (qa-engineer): portão da homolog vermelho no PR 414 (perf.spec.ts:96, F3/F4/F5): o teste troca o filtro de tipo por Incidente, que o K-295 tirou das opções do fluxo; trocar por tipos que existem, na branch fix/104-perf-tipo." (E1.10)
- (E1.10, E1) Release até a main (E1). (E2) Nada aqui: pareceres são de outras etapas. (E3) Nada aqui: ações do dono. URGENTE, segura a release 104: o portão da homolog do PR 414 (develop para homolog, head 76f5ca25) ficou vermelho só no job perf (run 43592868002): e2e/perf/perf.spec.ts:96, teste F3 INP, F4 e F5 na troca de filtro do Operacional, estourou 600 s esperando o checkbox Incidente depois de abrir o filtro tipo (linha 120). Causa provável: o K-295 (PR 402) tirou Incidente das opções de tipo do fluxo, de propósito (dado real, ADR 0024; o mock agora imita a API), e o perf só roda no portão da homolog, não nos PRs. Worktree /home/rodrigoisensee/MetricasDSPD-052c, branch fix/104-perf-tipo (da develop 76f5ca25, só local). Troque as alternativas do teste (hoje Incidente e Melhoria) por dois tipos que o filtro do fluxo oferece no mock (tipos de TIPO_DA_CATEGORIA em packages/contratos/src/comum.ts, por exemplo Melhoria e Bug interno), sem mudar orçamento, número de medições nem o resto da medição. Procure em e2e/ outros specs que só rodam no portão da homolog ou na rodada noturna (perf, lighthouse, homolog) e ainda clicam a opção Incidente no filtro tipo do fluxo: corrija do mesmo jeito e liste. Rode uma vez só o teste corrigido do perf com o Playwright do e2e contra o preview do mock (é o comando pesado da máquina: pgrep -a node antes e espere; nada de suíte inteira) e diga o resultado; se o ambiente não deixar rodar o perf, diga por quê e prove ao menos que o checkbox existe com um spec temporário rápido, apagado no fim. Banco local proibido. Commit de uma linha; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/104-perf-tipo). Não abra PR. Nada em /tmp.
- arquivos: e2e/

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até b4cf7e3315132fb527c922d454771063b4ef725c1cffab9535580c91bb4f86ab (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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
- "E1.11 (tech-l…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/104-perf-tipo` igual ao head local
- PQ-2 (cmd, do autor): `git grep -n Incidente -- e2e/perf` · espera: linhas=0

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
