Agente destino: forge:devops-engineer
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: docs/104-roteiro-dono   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: codigo   Cobre: E1.13

## Objetivo
O dono decidiu que os dados reais ficam neste computador. O roteiro das ações depois da release 104 passa a ter só os comandos locais, para ele copiar e conferir passo a passo.

## Entregar
- "E1.13 (devops-engineer): roteiro do dono, volta 3 depois da decisão a (dados reais no computador local): só os comandos locais com o .env carregado, parada e volta da coleta local, K-216 do Apontamento local (variável no .env e migração 0034 antes da API); a parte da VM sai para o K-340." (E1.13)
- (E1.13, E3) Roteiro do dono, volta 3 (E3). (E2) Nada aqui. Decisão do dono de 14/11 12:43: os dados reais ficam NESTE computador (banco local, .env daqui), não na VM. Worktree /home/rodrigoisensee/MetricasDSPD-052h, branch docs/104-roteiro-dono (head a1fb5608, com o parecer do review que reprovou por A6, válido só para a VM). Reescreva docs/devops/104-roteiro-dono.md para o caminho local: tire o item 0-B e as linhas Na VM; os passos 1 a 7 ficam com os comandos locais com o .env carregado, na forma que o review já corrigiu na primeira rodada (comando entre parênteses com o .env carregado); a parada e a volta da coleta agendada passam a ser as desta máquina (descubra no repositório como a coleta local é agendada, por exemplo docs/devops/runbook-coleta-diaria.md ou o comando da demo; se não achar, escreva o passo como pergunta ao Jarvis e não invente); o K-216 vira o Apontamento local (variável do banco do Apontamento no .env, sem valor, e a migração 0034 antes de subir a API local, conferência pela aba Apontamento); a seção reservada do K-332 (bm:ref-sync dos setores, só quando o K-332 estiver na main) e as três mensagens prontas continuam. Diga no topo que a parte da VM fica no cartão K-340. Só documento: não rode nada na base real nem leia o .env. Commit só do roteiro; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-roteiro-dono). Não abra PR. Nada em /tmp.
- arquivos: docs/devops/104-roteiro-dono.md

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até 0d14b1de43d921b4ce81a9c9cb1c07ee174ada7b289b5d53d69cab6e8b5ce8c7 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-roteiro-dono` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
