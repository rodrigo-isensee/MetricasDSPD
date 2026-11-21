Agente destino: forge:security-engineer
Pedido: 111-taticas-estrategicas-e-telas
Tipo: review
Branch: feature/111-te-l7   Base: develop   Base-sha: 8de0e42b591a46cf7b3215c18bbfffd761028565
Etapa: seguranca   Cobre: E1.48
Revisar-sha: ccccc991d9904455ceb63ed85e6290018b9b80ae

## Objetivo
L7 com a develop: Revisão de segurança dos GRANTs.

## Entregar
- "E1.48 (security-engineer): segurança dos GRANTs do L7 (fato_vinculo)." (E1.48)
- (E1.48, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-l7 (branch feature/111-te-l7, head ccccc991d9904455ceb63ed85e6290018b9b80ae, no origin): o L7 (T13 com Q-12) foi aprovado antes em c4d5fe7c; depois entrou o merge da develop atual (com L4, L5, L6, K-478, K-470): 12 arquivos resolvidos pelo node-backend (criterios.ts com o T13 na data 2026-11-21, criterios.te-lotes.test.ts, checksums.json, mapa.ts, repositorio.ts, servico.ts, testes de migração e do painel F6, CartaoEI.tsx) e o SQL de implantação gerado por db:sql (deploy/sql/0046_bm_fato_vinculo.sql, consolidado.sql e 9000_grants.sql com GRANT SELECT, INSERT, UPDATE, DELETE em dspd_bm.fato_vinculo ao coletor e GRANT SELECT na tabela inteira ao dspd_api). Leia só o que o merge resolveu: git show --remerge-diff HEAD (não --cc). Revisão de segurança: o GRANT SELECT de fato_vinculo ao dspd_api é da tabela inteira; confira na migração 0046 que fato_vinculo não tem coluna de pessoa (nome, e-mail, usuário) nem texto livre, e se a regra do projeto (a API não lê coluna de pessoa, GRANT por coluna) pede GRANT por coluna mesmo assim; o GRANT por coluna em dim_card_versao ao dspd_api (card_id, vigente_de, data_acordada) veio do L6. Acrescente ao seu parecer do L7 na worktree (regrave com Write) uma seção de revalidação com o head novo e o commit do frontmatter; sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env. Sem o pronto, sem pg e sem e2e (a máquina está com os lotes).

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.48` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- revalidação (H3, R-REVIEW): leia só o parecer delta do seu parecer do L7, rodando o forge-check parecer delta dentro da worktree te-l7; fora do domínio do parecer nada se relê

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 2fb838b1fa597b0d088a5503ee99ab3c8d65cca27b640a2fe5206c3f3d04ea0f (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E1.48 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): forma em 6 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente (30 dias): base em 4 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 2 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.43, E1.44, E1.45, E1.46, E1.47, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E3.1, E3.2, E3.3, E3.4 · outras delegações
- E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29, E4.30, E4.31, E4.32, E4.33, E4.34, E4.35, E4.36, E4.37, E4.38, E4.39 · outras delegações
- E4.40, E4.41, E4.42, E4.43, E4.44, E4.45, E4.46, E4.47, E4.48, E4.49, E4.50, E4.51, E4.52, E4.53, E4.54, E4.55, E4.56, E4.57, E4.58, E4.59 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-l7/deploy/sql/9000_grants.sql` · existe
- sem PR para a branch: a suíte inteira fica para o CI do PR; o parecer cita o PQ do autor e não afirma CI verde
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
