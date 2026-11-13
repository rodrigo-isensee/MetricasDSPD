Agente destino: forge:react-frontend
Pedido: 097-resumo-filtro-time
Tipo: volta
Branch: fix/k303-vazio-apontamento   Base: develop   Base-sha: 0c9cf759fb162792e96baca06611cebc90d4f9c3
Etapa: codigo   Cobre: E4.18
Volta-de: docs/briefs/097-resumo-filtro-time-react-frontend-29.md sha256 d6e96b6a75fc7b48c360a752b3db54f02bba5539fd7e29ef328b5c537a5edd5d

## Objetivo
Retomar o lote do Apontamento do pedido 097 (K-303, K-302 e K-289) depois da queda da sessão: K-303 e K-302 já têm commit na branch local; falta conferir, completar e fazer o K-289, trazer a develop e enviar a branch.

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review do lote, arquivo 097-k303-vazio-apontamento.md da pasta de reviews, que existe só na branch (commit b19c832)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E1, E4.18, E5, E7).
- (review b19c832 A1) CT-08 ainda espera `em: Tipo, pessoa, Agrupar por.`; o K-289 tirou `pessoa` do aviso genérico e o check `e2e` reprova (S1). Esperar `em: Tipo, Agrupar por.` e afirmar `aviso-pessoa-retirada` visível. [e2e/tests/apontamento-qa.spec.ts:193]
- (sonda review b19c832 S1) grave no corpus da branch: `npx playwright test --project=chromium tests/apontamento-qa.spec.ts -g "CT-08"` em 66a11117 · espera: aviso `em: Tipo, pessoa, Agrupar por.`
- (E4.18) Worktree em disco /home/rodrigoisensee/MetricasDSPD-052c (head b19c8322). O arquivo docs/ux/097-revisao-k303-k289.md está na worktree sem commit, de propósito (o QA commita): não o inclua nos seus commits (git add só dos seus arquivos). Depois da correção do CT-08, procure com grep em e2e/tests todo texto de textos.ts que este lote mudou e rode os specs e2e que o contêm (só chromium, --workers=1). Um comando pesado por vez na máquina (antes: pgrep -a node | grep -E 'eslint|vitest|tsc|playwright'; espere se houver de outra worktree); vitest com --maxWorkers=2; nada em /tmp; mais de 10 minutos, pare e relate. Push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k303-vazio-apontamento, sem -u nem force, git fora do sandbox, host github.com.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review b19c832 A2) `capacidade.porPessoa.some(...)` repete o filtro de `pessoas`, duas linhas acima; `pessoas.length < capacidade.porPessoa.length` diz a mesma coisa sem repetir a regra. Não bloqueia. [web/src/features/apontamento/components/CartoesCapacidade.tsx:116] · entra: é uma linha, no mesmo arquivo do A1 da volta, com o teste que já cobre a nota
- (review b19c832 A3) 445 linhas de código e teste (numstat contra e5092e05), três cartões; o corpo do PR leva `teto: excedido, 445 linhas, três cartões do lote do Apontamento, 235 de teste por CA`. [web/src/features/apontamento/vazio-e-mapa.test.tsx:1] · não entra no código: é a linha do corpo do PR, que o Jarvis escreve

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

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 249482bbbfec064dfa5e218a8eca03facebc278c304cb37f3d77cdfb7952519b (20 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013
- aplicáveis a E4.18 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k303-vazio-apontamento` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 097-resumo-filtro-time --branch fix/k303-vazio-apontamento --base develop --base-sha 0c9cf759fb162792e96baca06611cebc90d4f9c3 --etapa codigo` · espera: rc=0
- PQ-3 (cmd, do autor): `forge-check entrega 097-resumo-filtro-time --branch fix/k303-vazio-apontamento --base develop --base-sha 0c9cf759fb162792e96baca06611cebc90d4f9c3 --etapa codigo --desde 0c9cf759fb162792e96baca06611cebc90d4f9c3` · espera: rc=0
- PQ-4 (cmd, do autor): `bin/forge-mutante --cobertura --base 0c9cf759fb162792e96baca06611cebc90d4f9c3` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
