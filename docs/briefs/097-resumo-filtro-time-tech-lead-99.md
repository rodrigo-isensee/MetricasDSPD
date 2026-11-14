Agente destino: forge:tech-lead
Pedido: 097-resumo-filtro-time
Tipo: review
Branch: fix/k326-provar-sem-pessoa   Base: develop   Base-sha: b544000dd65bf6df1f1c840602c29743e69138e8
Etapa: review   Cobre: E4.63
Revisar-sha: da195dd821abc68d357b1fd95e184fd4b235da12

## Objetivo
K-326: guarda de lista vazia em provarSemPessoa (server/tests/pg/colunas-pessoa.ts) e teste unitário com pool falso (+29 linhas, só testes).

## Entregar
- "E4.63 (tech-…" (E4.63)
- (E4.63) Review de da195dd8 contra b544000d. O autor apontou que colunasDePessoa (colunas-pessoa.ts:11) já lança com lista vazia, então a guarda nova depois do filtro só dispara se essa função mudar: decida se a guarda fica (defesa em profundidade, com teste que a alcance de fato) ou sai, e se o teste de lista vazia prova a guarda nova ou só a antiga. Parecer em docs/reviews/097-k326.md. Worktree /home/rodrigoisensee/MetricasDSPD-056d (head da195dd8). Parecer novo, commit só dele, push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k326-provar-sem-pessoa); o outro portão roda em paralelo na mesma worktree: antes do push, git pull --no-rebase se o remoto andou. Sem banco local nem docker (regra do dono de 12/11). Não abra PR nem mescle. Um pesado por vez (pgrep -a node), nada em /tmp.

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 249482bbbfec064dfa5e218a8eca03facebc278c304cb37f3d77cdfb7952519b (20 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.63 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (ux-des…" · outra
- "E1.2 (softwa…" · outra
- "E1.3 (ux-des…" · outra
- "E1.4 (node-b…" · outra
- "E1.5 (tech-l…" · outra
- "E1.6 (react-…" · outra
- "E1.7 (softwa…" · outra
- "E1.8 (react-…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (securi…" · outra
- "E2.3 (react-…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (tech-l…" · outra
- "E3.3 (qa-eng…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (ux-des…" · outra
- "E3.6 (react-…" · outra
- "E3.7 (react-…" · outra
- "E4.1 (node-b…" · outra
- "E4.2 (node-b…" · outra
- "E4.3 (node-b…" · outra
- "E4.4 (node-b…" · outra
- "E4.5 (node-b…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (react-…" · outra
- "E4.8 (react-…" · outra
- "E4.9 (node-b…" · outra
- "E4.10 (node-…" · outra
- "E4.11 (node-…" · outra
- "E4.12 (react…" · outra
- "E4.13 (tech-…" · outra
- "E4.14 (tech-…" · outra
- "E4.15 (qa-en…" · outra
- "E4.16 (react…" · outra
- "E4.17 (tech-…" · outra
- "E4.18 (react…" · outra
- "E4.19 (tech-…" · outra
- "E4.20 (node-…" · outra
- "E4.21 (tech-…" · outra
- "E4.22 (qa-en…" · outra
- "E4.23 (tech-…" · outra
- "E4.24 (qa-en…" · outra
- "E4.27 (tech-…" · outra
- "E4.28 (qa-en…" · outra
- "E4.29 (tech-…" · outra
- "E4.30 (qa-en…" · outra
- "E4.31 (ux-de…" · outra
- "E4.32 (tech-…" · outra
- "E4.33 (tech-…" · outra
- "E4.34 (react…" · outra
- "E4.35 (react…" · outra
- "E4.36 (react…" · outra
- "E4.37 (tech-…" · outra
- "E4.38 (ux-de…" · outra
- "E4.39 (qa-en…" · outra
- "E4.40 (tech-…" · outra
- "E4.41 (qa-en…" · outra
- "E4.42 (tech-…" · outra
- "E4.43 (qa-en…" · outra
- "E4.44 (tech-…" · outra
- "E4.45 (ux-de…" · outra
- "E4.46 (tech-…" · outra
- "E4.47 (react…" · outra
- "E4.48 (react…" · outra
- "E4.49 (tech-…" · outra
- "E4.50 (ux-de…" · outra
- "E4.51 (qa-en…" · outra
- "E4.52 (tech-…" · outra
- "E4.53 (ux-de…" · outra
- "E4.54 (qa-en…" · outra
- "E4.55 (tech-…" · outra
- "E4.56 (tech-…" · outra
- "E4.57 (qa-en…" · outra
- "E4.58 (qa-en…" · outra
- "E4.59 (react…" · outra
- "E4.60 (tech-…" · outra
- "E4.61 (qa-en…" · outra
- "E4.62 (node-…" · outra
- "E4.64 (qa-en…" · outra
- "E5.1 (react-…" · outra
- "E5.2 (react-…" · outra
- "E5.3 (react-…" · outra
- "E5.4 (ux-des…" · outra
- "E6.1 (node-b…" · outra
- "E6.2 (tech-l…" · outra
- "E6.3 (qa-eng…" · outra
- "E6.4 (tech-l…" · outra
- "E6.5 (node-b…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E8.1 (ux-des…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k326-provar-sem-pessoa` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
