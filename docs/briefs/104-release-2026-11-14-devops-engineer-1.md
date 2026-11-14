Agente destino: forge:devops-engineer
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: docs/104-roteiro-dono   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: codigo   Cobre: E1.8

## Objetivo
O dono roda as ações na base real logo depois da release 104 chegar à main. Ele não é técnico: precisa de um roteiro de uma página, com comandos para copiar e o que conferir em cada passo, e das mensagens prontas para quem cuida do BusinessMap e da governança.

## Entregar
- "E1.8 (devops-engineer): K-333, roteiro único das ações do dono depois da release (7 passos da base real, bm:ref-sync do K-332 se entrar, K-216 do Apontamento na VM), com comandos para copiar e o que conferir depois de cada um, e as três mensagens prontas a terceiros (K-212, K-214); só documento, em docs/devops, na branch docs/104-roteiro-dono." (E1.8)
- (E1.8, E3) K-333 (E3). (E2) Nada aqui: pareceres da release são de outras etapas. Só documento, nada executado: o time NÃO roda nenhum comando na base real (é do dono, depois do merge na main). Worktree /home/rodrigoisensee/MetricasDSPD-052h, branch docs/104-roteiro-dono (da develop, só local). Grave docs/devops/104-roteiro-dono.md, escrito para quem não é técnico, com: (1) antes de começar: como parar a coleta agendada e conferir que parou; (2) os 7 passos da seção "Ações do dono na base real depois da release 104" do CHANGELOG da branch docs/104-release (leia de lá: git show origin/docs/104-release:CHANGELOG.md), cada um com o comando para copiar, o tempo esperado, o que a saída deve mostrar e o que conferir depois (contagens, tela), e o que fazer se der erro (parar e mandar a mensagem ao Jarvis; quais passos podem ser repetidos); o ac:ref-sync só num dia diferente do último; (3) o K-216, Apontamento na VM, depois dos 7 passos: PG_APONTAMENTO_URL no .env (sem valor no documento) e a migração 0034 antes de subir a API; leia o roteiro existente do K-216 em docs/devops e o pedido 076; (4) espaço para o bm:ref-sync do dicionário de setores (K-332), marcado como "só quando o K-332 estiver na main"; (5) voltar a coleta e conferir a Sustentação; (6) três mensagens prontas para o dono encaminhar: a quem administra o BusinessMap (cadastrar as listas de sistema, objetivo e área, K-212), à governança (definir a meta de prazo SLE, K-214) e a terceira para conferir com a coordenação a nota de horas sem comentário só se o K-330 já tiver rodado (senão diga que espera). Nenhuma credencial, e-mail ou nome de pessoa no documento. Commit só dele, push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-roteiro-dono). Nada pesado. Não abra PR.
- arquivos: docs/devops/104-roteiro-dono.md

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até b4cf7e3315132fb527c922d454771063b4ef725c1cffab9535580c91bb4f86ab (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-roteiro-dono` igual ao head local
- PQ-2 (arquivo): `test -e docs/devops/104-roteiro-dono.md`
- PQ-3 (cmd): `forge-check docs` · espera: rc=0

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
