Agente destino: forge:react-frontend
Pedido: 097-resumo-filtro-time
Tipo: volta
Branch: fix/k287-ids-antigos-sust   Base: develop   Base-sha: e5092e05d1c63bdc75d4308683a8f4e73b4a3931
Etapa: codigo   Cobre: E4.36
Volta-de: docs/briefs/097-resumo-filtro-time-react-frontend-33.md sha256 b7a75d4f76344b0534ab072ddc8588b00b24508520ca881b1ed91f0bc3aaf2af

## Objetivo
K-287: a Sustentação passa a usar só o slug das equipes; saem o apelido dos ids antigos (totvs, senior, fluig) e as constantes antigas, e o contrato exige slug.

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review do K-287, arquivo 097-k287-ids-antigos-sust.md da pasta de reviews da worktree (commit e093a50)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E4.36).
- (review e093a50 A1) o teste ainda espera que `['totvs']` dê 20 e `['senior']` dê 5 na `TENDENCIA_SUST`; com o apelido removido dá 0, e o job `testes` do CI fica vermelho (run 43538800107). Trocar por `sssc-totvs` e `sssc-senior`, e, se quiser manter a prova da remoção, afirmar que `['totvs']` dá 0. [packages/metricas/src/tendencia.test.ts:254]
- (review e093a50 A2) mesmo defeito no teste "097 L7a": `volume(['totvs'])` espera 20 e recebe 0; o nome do teste também afirma o apelido que saiu. Ajustar expectativa e nome. [packages/metricas/src/tendencia.test.ts:271]
- (E4.36) Worktree /home/rodrigoisensee/MetricasDSPD-052h (branch fix/k287-ids-antigos-sust, head e093a508). Primeiro git fetch origin e git merge origin/develop (merge, sem rebase; a develop já tem o K-317, o conserto dos documentos e o L10a). Antes do push rode o pacote packages/metricas INTEIRO com --maxWorkers=2 (não só alguns arquivos), os testes de contratos, lint-alterados (agora cobre o server), typecheck-alterados e a cobertura da web com --maxWorkers=2, um por vez. Push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k287-ids-antigos-sust); o forge-check roda no shell normal. Um pesado por vez na máquina (pgrep -a node), nada em /tmp.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review e093a50 A3) o caso "filtros estreitos" da Sustentação usa `equipe: ['fluig']`, que agora seleciona zero chamados; o teste segue verde, mas deixou de exercitar o recorte estreito com dado. Trocar por `sssc-fluig`. [web/src/data/mock/MockFonteMetricas.test.ts:40] · entra: troque fluig pelo slug real da Sustentação, para o teste voltar a provar o recorte
- (review e093a50 A4) o `S8` "sem-referencia" usa `equipe: ['fluig']`; passa agora pelo recorte vazio, não pelo motivo original (4 semanas da SSSC FLUIG). Trocar por `sssc-fluig` e conferir que a expectativa se mantém. [packages/metricas/src/complementares.test.ts:271] · entra: troque fluig pelo slug real da Sustentação, para o teste voltar a provar o recorte

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E1.2 …" · outra
- "E1.3 …" · outra
- "E1.4 …" · outra
- "E1.5 …" · outra
- "E1.6 …" · outra
- "E1.7 …" · outra
- "E1.8 …" · outra
- "E2.1 …" · outra
- "E2.2 …" · outra
- "E2.3 …" · outra
- "E3.1 …" · outra
- "E3.2 …" · outra
- "E3.3 …" · outra
- "E3.4 …" · outra
- "E3.5 …" · outra
- "E3.6 …" · outra
- "E3.7 …" · outra
- "E4.1 …" · outra
- "E4.2 …" · outra
- "E4.3 …" · outra
- "E4.4 …" · outra
- "E4.5 …" · outra
- "E4.6 …" · outra
- "E4.7 …" · outra
- "E4.8 …" · outra
- "E4.9 …" · outra
- "E4.10 …" · outra
- "E4.11 …" · outra
- "E4.12 …" · outra
- "E4.13 …" · outra
- "E4.14 …" · outra
- "E4.15 …" · outra
- "E4.16 …" · outra
- "E4.17 …" · outra
- "E4.18 …" · outra
- "E4.19 …" · outra
- "E4.20 …" · outra
- "E4.21 …" · outra
- "E4.22 …" · outra
- "E4.23 …" · outra
- "E4.24 …" · outra
- "E4.27 …" · outra
- "E4.28 …" · outra
- "E4.29 …" · outra
- "E4.30 …" · outra
- "E4.31 …" · outra
- "E4.32 …" · outra
- "E4.33 …" · outra
- "E4.34 …" · outra
- "E4.35 …" · outra
- "E4.37 …" · outra
- "E4.38 …" · outra
- "E4.39 …" · outra
- "E4.40 …" · outra
- "E4.41 …" · outra
- "E4.42 …" · outra
- "E4.43 …" · outra
- "E5.1 …" · outra
- "E5.2 …" · outra
- "E5.3 …" · outra
- "E5.4 …" · outra
- "E6.1 …" · outra
- "E6.2 …" · outra
- "E6.3 …" · outra
- "E6.4 …" · outra
- "E6.5 …" · outra
- "E7.1 …" · outra
- "E7.2 …" · outra
- "E8.1 …" · outra

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 249482bbbfec064dfa5e218a8eca03facebc278c304cb37f3d77cdfb7952519b (20 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.36 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k287-ids-antigos-sust` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 097-resumo-filtro-time --branch fix/k287-ids-antigos-sust --base develop --base-sha e5092e05d1c63bdc75d4308683a8f4e73b4a3931 --etapa codigo` · espera: rc=0
- PQ-3 (cmd, do autor): `forge-check entrega 097-resumo-filtro-time --branch fix/k287-ids-antigos-sust --base develop --base-sha e5092e05d1c63bdc75d4308683a8f4e73b4a3931 --etapa codigo --desde e5092e05d1c63bdc75d4308683a8f4e73b4a3931` · espera: rc=0
- PQ-4 (cmd, do autor): `bin/forge-mutante --cobertura --base e5092e05d1c63bdc75d4308683a8f4e73b4a3931` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
