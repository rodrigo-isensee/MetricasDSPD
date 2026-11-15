Agente destino: forge:node-backend
Pedido: 011-metricas-tambem-disponiveis
Tipo: codigo
Branch: fix/k347-log-5xx-sem-erro-cru   Base: develop   Base-sha: f30d9b6ad43542af1d3c27912e8f23273576d70b
Etapa: codigo   Cobre: E3.17

## Objetivo
Nenhuma rota da API grava em log valor de linha do banco num erro.

## Entregar
- "E3.17 (node-backend): K-347 (PR 433) traz a develop depois do merge do 430 (K-086), em que ele estava empilhado; o PR ficou DIRTY. - E1.2/" (E3.17)
- (E3.17) Na worktree /home/rodrigoisensee/MetricasDSPD-056d (limpa, em HEAD solto na ponta do K-347; reservada), branch fix/k347-log-5xx-sem-erro-cru. Todo comando git fora do sandbox (dentro dele o .git/config do repositório principal fica só leitura): git fetch; git switch --no-track -C k347-dev-e317 origin/fix/k347-log-5xx-sem-erro-cru (nome temporário único desta etapa); git merge --no-edit origin/develop. O PR 433 estava empilhado no 430 (K-086), que entrou na develop por squash: os commits do K-086 na base desta branch agora conflitam com a versão squash. Fique com a versão da develop para o que veio do K-086 e mantenha só a mudança do K-347 (server/src/plataforma/erros.ts, server/tests/erros-log-5xx.test.ts e a linha do CHANGELOG). Resolva os conflitos mantendo as duas mudanças, sem mudar regra de nenhuma; se a resolução pedir decidir comportamento, pare e relate. Rode os testes dos arquivos em conflito com vitest --maxWorkers=2 da pasta do pacote, tsc e eslint; banco local proibido. Push sem -u nem force, git fora do sandbox, numa chamada própria: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k347-log-5xx-sem-erro-cru. CI: uma consulta. Sem PR. Temporários só no scratchpad.
- arquivos: server/, CHANGELOG.md

## Ler
- comece por `forge-check proximo 011-metricas-tambem-disponiveis` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/011-metricas-tambem-disponiveis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 011-metricas-tambem-disponiveis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/011-metricas-tambem-disponiveis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E3.1 (forge:…" · outra
- "E3.2 (forge:…" · outra
- "E3.3 (node-b…" · outra
- "E3.4 (qa-eng…" · outra
- "E3.5 (tech-l…" · outra
- "E3.6 (qa-eng…" · outra
- "E3.7 (securi…" · outra
- "E3.8 (tech-l…" · outra
- "E3.9 (tech-l…" · outra
- "E3.10 (node-b…" · outra
- "E3.11 (node-b…" · outra
- "E3.12 (node-b…" · outra
- "E3.13 (node-b…" · outra
- "E3.14 (tech-l…" · outra
- "E3.15 (qa-eng…" · outra
- "E3.16 (securi…" · outra
- "E9.2 (dono…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k347-log-5xx-sem-erro-cru` igual ao head local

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
