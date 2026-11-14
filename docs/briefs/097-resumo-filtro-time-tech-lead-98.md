Agente destino: forge:tech-lead
Pedido: 097-resumo-filtro-time
Tipo: review
Branch: fix/k295-l6-web   Base: develop   Base-sha: 9e3a52a4f30d81ad2ceca89a2fcf75d6915819fb
Etapa: review   Cobre: E4.60
Revisar-sha: d1ea2991d49e9fb5d39140a8f1aba1ea9e88d971

## Objetivo
Delta da junção do K-295 com a develop: conflito só nos imports de web/src/features/filtros/codec.ts depois do K-287.

## Entregar
- "E4.60 (tech-…" (E4.60)
- (E4.60) Leia só o delta: forge-check parecer delta docs/reviews/097-k295.md e git show --remerge-diff d1ea2991. Confira que o K-287 da develop ficou intacto (sem idEquipeSustentacao nem apelido no lerLista) e que o K-295 entrou por cima (TIPO_POR_ID); rode os testes de web/src/features/filtros com --maxWorkers=2. Espere o CI do PR 402 (gh pr checks 402) e só aprove com ele verde. Worktree /home/rodrigoisensee/MetricasDSPD-052g (head d1ea2991). Parecer revalidado no mesmo arquivo, commit só dele, push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k295-l6-web); forge-check pelo caminho do plugin. O outro portão roda em paralelo na mesma worktree: antes do push, git pull --no-rebase se o remoto andou. Não mescle. Um pesado por vez (pgrep -a node), nada em /tmp.

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 249482bbbfec064dfa5e218a8eca03facebc278c304cb37f3d77cdfb7952519b (20 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.60 (copiadas literalmente):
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
- "E4.61 (qa-en…" · outra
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
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k295-l6-web` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
