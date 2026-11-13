Agente destino: forge:node-backend
Pedido: 097-resumo-filtro-time
Tipo: volta
Branch: feature/097-l10a-setor-dicionario   Base: develop   Base-sha: 84001e7a1f4b47223b7f356440ad3310480310d0
Etapa: codigo   Cobre: E4.20
Volta-de: docs/briefs/097-resumo-filtro-time-node-backend-29.md sha256 d67da6d2c09125665f912b0a1ce03de03c1a219a5776f725d19e42c514c0ec49

## Objetivo
Retomar a volta do L10a do pedido 097 (filtro Setor, dicionário de setores): o CI do head estava vermelho no format:check e a branch tem conflito com a develop; a sessão anterior caiu antes do push. Deixar a branch em dia com a develop e verde.

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review do L10a, arquivo 097-l10a-setor-dicionario.md da pasta de reviews, que existe só na branch (commit d247a62)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E1, E4.20, E5, E7).
- (review d247a62 A4) importa `../referencia/setor.js` direto (ADR 0013 §9); o lint do CI recusa e o CI fica vermelho. Autor: exportar pelo `referencia/index.ts` e importar de `../referencia/index.js`, sem ciclo; `pnpm run pronto` verde no PQ. [server/src/modulos/businessmap/dominio-businessmap.ts:8]
- (E4.20) Worktree em disco /home/rodrigoisensee/MetricasDSPD-052h (head d247a62c). Atenção: o bash scripts/lint-alterados.sh desta branch ainda ignora server/ (K-317, ainda não na develop): rode o lint do server de verdade com pnpm run lint. Um comando pesado por vez na máquina (antes: pgrep -a node | grep -E 'eslint|vitest|tsc|playwright'; espere se houver de outra worktree); vitest com --maxWorkers=2; nada em /tmp; mais de 10 minutos, pare e relate. Push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/097-l10a-setor-dicionario, sem -u nem force, git fora do sandbox, host github.com.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review d247a62 A3) FiltrosFluxo.setor e FiltroFluxoChave 'setor' saíram do L10a. O brief do L10b deve listá-los, para o contrato da entrada não se perder. Dono: Jarvis, no brief. [docs/analises/097-plano-e5-e7.md:100] · não entra nesta volta: é instrução para o brief do L10b, que o Jarvis escreve; nada a fazer no código agora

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
- aplicáveis a E4.20 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/097-l10a-setor-dicionario` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 097-resumo-filtro-time --branch feature/097-l10a-setor-dicionario --base develop --base-sha 84001e7a1f4b47223b7f356440ad3310480310d0 --etapa codigo` · espera: rc=0
- PQ-3 (cmd, do autor): `forge-check entrega 097-resumo-filtro-time --branch feature/097-l10a-setor-dicionario --base develop --base-sha 84001e7a1f4b47223b7f356440ad3310480310d0 --etapa codigo --desde 977d1484196e59f0a587269b027f2862ef9cd036` · espera: rc=0
- PQ-4 (cmd, do autor): `bin/forge-mutante --cobertura --base 84001e7a1f4b47223b7f356440ad3310480310d0` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
