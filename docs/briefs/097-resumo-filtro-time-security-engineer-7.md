Agente destino: forge:security-engineer
Pedido: 097-resumo-filtro-time
Tipo: review
Branch: feature/097-k337-setor-apontamento   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: seguranca   Cobre: E4.102
Revisar-sha: 6fbd81c4c31b1272958e6d61014d009fcd9eec89

## Objetivo
O filtro Setor também recorta a aba Apontamento, sem expor dado de pessoa.

## Entregar
- "E4.102 (security-engineer): segurança do K-337 servidor (GRANT por coluna ao dspd_api_apontamento em dim_card.quadro_id e em ref_dominio), no mesmo head." (E4.102)
- (E4.102, E4) Segurança do K-337 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041b (limpa; há um stash antigo, não o recupere; reservada a esta etapa), branch feature/097-k337-setor-apontamento (head 6fbd81c4: 3 commits sobre a feature/097-k332-setores, que tem portões completos; meça só o diff de origin/feature/097-k332-setores até 6fbd81c4). O que muda: GRANT por coluna ao dspd_api_apontamento em server/src/plataforma/db/grants.ts, em dim_card.quadro_id e também em ref_dominio (campo, codigo, rotulo, ordem, vigente_ate), que o plano não previa (o autor reaproveitou o lerSetoresBM do L10a para a guarda de sobrenome ficar num lugar só); lerLinhas com COALESCE(c.quadro_id, p.quadro_id); setor em LinhaApontamento e no filtrar() da biblioteca, "Sem setor" para card fora do dicionário; setor na consulta (repetido dá 400) e opcoes.setores opcional na resposta; o setor também recorta os cards incompletos e o mapa diário (este último por analogia com a Equipe, sem decisão do dono: diga o que acha, a decisão vai ao dono); teste .pg só no CI. Plano: docs/analises/097-plano-e5-e7.md (L12, linhas 103 e 136). Antes, fora do sandbox: git fetch; git switch --detach origin/feature/097-k337-setor-apontamento. Gatilho: banco (GRANT por coluna) e LGPD (recorte de pessoas por setor no cartão de capacidade, plano linha 136). Confira que o papel da aba não ganha coluna de pessoa, que vigente_de e as demais colunas seguem negadas (o .pg prova no CI), que o GRANT em ref_dominio é o mínimo, e se o recorte por setor pode identificar pessoa em setor pequeno. Parecer em docs/security/097-k337.md (bloco ## Achados vazio se não houver achado); commit só dele. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/097-k337-setor-apontamento; se recusado porque outro portão enviou antes, git fetch e git merge --no-edit, sem rebase. Para o forge-check e o gh use o PATH normal da sessão. Até 2 suítes pesadas ao mesmo tempo na máquina: espere só se já houver 2 (pgrep -f no padrão de node vitest.mjs, bin/tsc ou eslint), ou use scripts/suite-unica.sh; vitest --maxWorkers=2. Banco local proibido. Não abra PR. Arquivos temporários só no scratchpad da sessão.

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 8fa88566da8935f51ab418c0a98c5a9b971f5a02b9e8ec0e5bc0a9940384c565 (27 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.102 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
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
- "E4.66 (react-…" · outra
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
- "E4.79 (node-b…" · outra
- "E4.80 (tech-l…" · outra
- "E4.81 (securi…" · outra
- "E4.82 (qa-eng…" · outra
- "E4.83 (tech-l…" · outra
- "E4.84 (tech-l…" · outra
- "E4.85 (node-b…" · outra
- "E4.86 (tech-l…" · outra
- "E4.87 (qa-eng…" · outra
- "E4.88 (react-…" · outra
- "E4.89 (react-…" · outra
- "E4.90 (react-…" · outra
- "E4.91 (tech-l…" · outra
- "E4.92 (node-b…" · outra
- "E4.93 (tech-l…" · outra
- "E4.94 (qa-eng…" · outra
- "E4.95 (tech-l…" · outra
- "E4.96 (qa-eng…" · outra
- "E4.97 (ux-des…" · outra
- "E4.98 (qa-eng…" · outra
- "E4.99 (tech-l…" · outra
- "E4.100 (qa-eng…" · outra
- "E4.101 (tech-l…" · outra
- "E4.103 (qa-eng…" · outra
- "E4.104 (react-…" · outra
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
- PQ-1 (push): `git ls-remote origin refs/heads/feature/097-k337-setor-apontamento` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
