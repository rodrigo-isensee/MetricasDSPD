Agente destino: forge:react-frontend
Pedido: 097-resumo-filtro-time
Tipo: volta
Branch: fix/k323-filtros-web   Base: develop   Base-sha: 61286dac966797ba93e6cb8b80a89e81ad3cbeaa
Etapa: codigo   Cobre: E4.66
Volta-de: docs/briefs/097-resumo-filtro-time-react-frontend-38.md sha256 0e349e82114f0651b5f27534da67ad8d521a425b33662ce325b5e749a96b25f8

## Objetivo
Fechar os recomendados que o review, o QA e a UX deixaram no K-295 (filtros da web), agora que ele está na develop: lista vazia anunciada a quem usa leitor de tela e erro visível quando as opções do filtro não carregam.

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review K-323 na pasta docs/reviews da branch (parecer, lido de 89ab81f)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E3, E4, E4.66). B3 da UX (medir o anúncio com leitor de tela real) fica fora: vira cartão. Cobertura da web 100% (vitest com --maxWorkers=2; um comando pesado por vez: pgrep -a node antes). Commits pequenos; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k323-filtros-web). Não abra PR. Nada em /tmp.
- (sonda review 89ab81f S1) grave no corpus da branch: `FiltroMulti` variante `lista` com `vazio="Nenhum tipo disponível neste recorte."` e uma opção, depois `rerender` com `opcoes=[]` e o mesmo `vazio` · espera: `tipo-vazio` com o texto
- Worktree /home/rodrigoisensee/MetricasDSPD-052g, branch fix/k323-filtros-web (head 89ab81fc, com os pareceres de review e QA). Primeiro commit: a revisão de UX do K-323 foi gravada fora da branch, no checkout principal /home/rodrigoisensee/Metricas/MetricasDSPD (arquivo 097-revisao-k323.md na pasta docs/ux); copie-a para a mesma pasta na worktree e faça o commit dela sozinha (docs(ux): revisão de UX do K-323). Leia-a antes de corrigir.
- (UX B1, bloqueante) No popover da lista vazia ou com erro, onOpenAutoFocus faz preventDefault e foca o campo de busca, que não existe nesse estado: o foco fica no botão do filtro e quem usa teclado não alcança o Tentar de novo. Só impedir o foco padrão quando existe o campo de busca; teste de teclado (Tab e Enter) que alcança e aciona o Tentar de novo. [web/src/features/filtros/FiltroMulti.tsx:350]
- (UX M1, é o A4 do review) Durante a nova consulta o botão some com o foco nele: manter o botão com aria-disabled e o texto Tentando de novo..., trocar o texto do erro na segunda falha e devolver o foco ao botão; teste.
- (UX M2) O filtro Equipe só tem texto de vazio quando há erro e abre em branco ao carregar ou sem dado: usar o mesmo texto de vazio dos outros filtros (semOpcoes com equipes); teste.
- (UX B2) Na folha do celular há quatro Tentar de novo iguais: aria-label por filtro (Tentar de novo carregar equipes etc.).
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review 89ab81f A1) efeito só em `[vazio]`: lista que passa de com opções a sem opções com o mesmo `vazio` monta o `<p>` vazio (S1); sem gatilho hoje (staleTime Infinity, recarregar só no erro). Sugestão: dependência `[vazio, opcoes.length === 0]` e teste da S1. [web/src/features/filtros/FiltroMulti.tsx:93] · entra
- (review 89ab81f A2) `vazio as string` é escape de tipo sem comentário (praticas.md, seção 2); com `undefined` o DOM grava texto vazio por acaso da conversão. Sugestão: `vazio ?? ''`. [web/src/features/filtros/FiltroMulti.tsx:93] · entra
- (review 89ab81f A3) o teste diz "recebe o texto depois de montada", mas só confere o texto final, que passaria também com o texto como filho no JSX (o N1 que o K-295 tinha). Sugestão: um `MutationObserver` no `<p>` (ou conferir o `<p>` vazio no primeiro commit) para travar a ordem montar-e-depois-preencher. [web/src/features/filtros/filtros-componentes.test.tsx:711] · entra
- (review 89ab81f A4) Tentar de novo que falha outra vez não dá retorno: o texto do erro não muda e a região não anuncia nada; durante a nova consulta também não há indicação. Para a revisão de UX decidir se vale um "Tentando..." ou reanúncio. [web/src/features/filtros/FiltroMulti.tsx:168] · entra (é o M1 da UX)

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
- "E4.10 (node-b…" · outra
- "E4.11 (node-b…" · outra
- "E4.12 (react-…" · outra
- "E4.13 (tech-l…" · outra
- "E4.14 (tech-l…" · outra
- "E4.15 (qa-eng…" · outra
- "E4.16 (react-…" · outra
- "E4.17 (tech-l…" · outra
- "E4.18 (react-…" · outra
- "E4.19 (tech-l…" · outra
- "E4.20 (node-b…" · outra
- "E4.21 (tech-l…" · outra
- "E4.22 (qa-eng…" · outra
- "E4.23 (tech-l…" · outra
- "E4.24 (qa-eng…" · outra
- "E4.27 (tech-l…" · outra
- "E4.28 (qa-eng…" · outra
- "E4.29 (tech-l…" · outra
- "E4.30 (qa-eng…" · outra
- "E4.31 (ux-des…" · outra
- "E4.32 (tech-l…" · outra
- "E4.33 (tech-l…" · outra
- "E4.34 (react-…" · outra
- "E4.35 (react-…" · outra
- "E4.36 (react-…" · outra
- "E4.37 (tech-l…" · outra
- "E4.38 (ux-des…" · outra
- "E4.39 (qa-eng…" · outra
- "E4.40 (tech-l…" · outra
- "E4.41 (qa-eng…" · outra
- "E4.42 (tech-l…" · outra
- "E4.43 (qa-eng…" · outra
- "E4.44 (tech-l…" · outra
- "E4.45 (ux-des…" · outra
- "E4.46 (tech-l…" · outra
- "E4.47 (react-…" · outra
- "E4.48 (react-…" · outra
- "E4.49 (tech-l…" · outra
- "E4.50 (ux-des…" · outra
- "E4.51 (qa-eng…" · outra
- "E4.52 (tech-l…" · outra
- "E4.53 (ux-des…" · outra
- "E4.54 (qa-eng…" · outra
- "E4.55 (tech-l…" · outra
- "E4.56 (tech-l…" · outra
- "E4.57 (qa-eng…" · outra
- "E4.58 (qa-eng…" · outra
- "E4.59 (react-…" · outra
- "E4.60 (tech-l…" · outra
- "E4.61 (qa-eng…" · outra
- "E4.62 (node-b…" · outra
- "E4.63 (tech-l…" · outra
- "E4.64 (qa-eng…" · outra
- "E4.65 (node-b…" · outra
- "E4.67 (softwa…" · outra
- "E4.68 (node-b…" · outra
- "E4.69 (react-…" · outra
- "E4.70 (react-…" · outra
- "E4.71 (ux-des…" · outra
- "E4.72 (node-b…" · outra
- "E4.73 (tech-l…" · outra
- "E4.74 (qa-eng…" · outra
- "E4.75 (ux-des…" · outra
- "E4.76 (tech-l…" · outra
- "E4.77 (qa-eng…" · outra
- "E4.78 (ux-des…" · outra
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
- decisões: pedido 097-resumo-filtro-time até 4e910217c7d825efdec67d7508ec1cb88396b96883e8879fc042bb4ade944f7e (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.66 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k323-filtros-web` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter web exec vitest run --coverage --maxWorkers=2` · espera: rc=0
- PQ-3 (cmd, do autor): `pnpm --filter web exec vitest run src/features/filtros --maxWorkers=2` · espera: rc=0 (com o teste de teclado do B1)

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
