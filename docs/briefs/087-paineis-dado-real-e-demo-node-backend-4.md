Agente destino: forge:node-backend
Pedido: 087-paineis-dado-real-e-demo
Tipo: volta
Branch: feature/087-k330-d1-comment   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E7.1
Volta-de: docs/briefs/087-paineis-dado-real-e-demo-node-backend-3.md sha256 52452818fa1f9e5bf096570405955a0f9a1f60ea72f49ee87ac9e8adfcdc87f9

## Objetivo
Decisão 4a do dono: antes de ler os 40% de horas "não classificadas" do Apontamento como retrato, confirmar na fonte se o BusinessMap entrega o comentário dos lançamentos. O time faz um comando que só lê e só conta; o dono roda com a chave dele.

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review K-330 na pasta docs/reviews da branch (parecer, lido de 8dff4c3)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E7, E7.1).
- (review 8dff4c3 A3) import direto do arquivo do módulo; o eslint barra (ADR 0013 §9). Importe `executarD1` de `../modulos/businessmap/index.js`, como as outras entradas. [server/src/entradas/d1-comentario-businessmap.ts:3]
- Worktree /home/rodrigoisensee/MetricasDSPD-052b, branch feature/087-k330-d1-comment (head 8dff4c37, com os pareceres de review e segurança: git pull --no-rebase antes). Arquivos que esta volta pode tocar: server/src/entradas/d1-comentario-businessmap.ts, server/src/modulos/businessmap/index.ts, server/src/modulos/businessmap/apontamento/d1-comentario.ts, server/src/modulos/businessmap/apontamento/index.ts e server/tests/d1-comentario.test.ts. A1: a saída passa a separar semChave (chave comment ausente ou nula) de comentarioVazio (chave presente e vazia ou só espaços), além de comComentario e total; atualize o teste. A worktree tem rascunhos antigos do 060 sem rastreio, que fazem o pre-push pular o lint: rode você mesmo o eslint e o tsc do server antes do push e prove no relatório. Cobertura do server 100% (vitest com --maxWorkers=2; pgrep -a node antes). Não rode o comando contra a API real nem leia o .env. Commits pequenos; git fora do sandbox; push sem -u nem force, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k330-d1-comment). Não abra PR. Nada em /tmp.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review 8dff4c3 A1) `semComentario` junta chave `comment` ausente com vazia ou nula; a decisão fala em "com e sem a chave". Uma contagem `semChave` tiraria a ambiguidade do caso `comComentario` = 0. [server/src/modulos/businessmap/apontamento/d1-comentario.ts:28] · entra
- (review 8dff4c3 A2) sobrevive o mutante sem `Number.isInteger(id)`: nenhum teste usa `card_id` fracionário (efeito: saída `consulta`). Um caso com `card_id: 10.5` o fecha. [server/src/modulos/businessmap/apontamento/d1-comentario.ts:23] · entra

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
- "E7.2 (securi…" · outra
- "E7.3 (tech-l…" · outra
- "E7.4 (qa-eng…" · outra

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até be10df0bf5c2c93c635e2a1ce28ff3ca65247e70d68ec2bb5a730fb8f49e4065 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k330-d1-comment` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter @metricas-dspd/server exec vitest run --coverage --maxWorkers=2` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
