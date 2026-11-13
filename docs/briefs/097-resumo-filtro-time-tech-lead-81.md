Agente destino: forge:tech-lead
Pedido: 097-resumo-filtro-time
Tipo: codigo
Branch: fix/k303-vazio-apontamento   Base: develop   Base-sha: 0c9cf759fb162792e96baca06611cebc90d4f9c3
Etapa: codigo   Cobre: E4.19

## Objetivo
O dono perguntou o que falta para acabar Operacionais, Apontamento e Acelerato. O pedido 097 tem três itens do escopo confirmados que nunca chegaram à develop: E5 (botão de recolher cartão, lotes L8a, L8b e L9), E7 (filtro Setor, lote L10a) e E8 (filtro Equipe em todas as telas, só o levantamento de UX). Há branches no origin sem PR: feature/097-l8a-recolher, feature/097-l8b-recolher-paineis, feature/097-l9-dez-maiores, feature/097-l10a-setor-dicionario e docs/097-ux-recolher-setor.

## Entregar
- "E4.19 (tech-lead): triagem das branches do 097 sem PR (fea…" (E4.19)
- (E4.19) Só leitura (git fetch, git log, git diff, gh pr list, gh run list; nenhum push, nenhuma escrita em arquivo do repositório): para cada uma das cinco branches, diga o que contém, quais portões já tem (pareceres na própria branch e o Histórico do pedido 097 com grep pelo lote), se o CI do head passou, quantos commits está atrás da develop e se a junção com a develop terá conflito (git merge-tree --write-tree --name-only). Proponha a ordem e o caminho mais curto para levar cada uma à develop (update-branch e deltas, volta ao autor, ou recomeço), com os arquivos em comum entre elas. Diga também o que o E8 (Equipe em todas as telas) precisa a partir do levantamento do UX. Relatório em até 25 linhas.
- (E1) (E5) (E7) Nada aqui.
- arquivos: nenhum

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 249482bbbfec064dfa5e218a8eca03facebc278c304cb37f3d77cdfb7952519b (20 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013
- aplicáveis a E4.19 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (ux-designer): discovery da interface de E1 a E4 e pr…" · outra delegação
- "E1.2 (software-architect): viabilidade e dados de E1 a E4…" · outra delegação
- "E1.3 (ux-designer): segunda rodada do protótipo com E5 (re…" · outra delegação
- "E1.4 (node-backend): L4, equipe opcional nas tendências (f…" · outra delegação
- "E1.5 (tech-lead): commit e push dos documentos da segunda…" · outra delegação
- "E1.6 (react-frontend): L5, filtro Equipe em cada bloco do…" · outra delegação
- "E1.7 (software-architect): plano técnico de E5 (recolher t…" · outra delegação
- "E1.8 (react-frontend): K-293, ajustes do Resumo depois do…" · outra delegação
- "E2.1 (node-backend): L2, a equipe no apontamento, parte se…" · outra delegação
- "E2.2 (security-engineer): parecer de segurança do L2 (banc…" · outra delegação
- "E2.3 (react-frontend): L3, Equipe no lugar de Pessoa no Ap…" · outra delegação
- "E3.1 (react-frontend): L1, busca no FiltroMulti (feito, PR 336)." · outra delegação
- "E3.2 (tech-lead): review por lote do 097." · outra delegação
- "E3.3 (qa-engineer): QA por lote do 097." · outra delegação
- "E3.4 (tech-lead): PR por lote do 097; o merge é do dono." · outra delegação
- "E3.5 (ux-designer): revisão da interface implementada, por…" · outra delegação
- "E3.6 (react-frontend): K-278, ressalvas da revisão de UX d…" · outra delegação
- "E3.7 (react-frontend): K-284, aviso Marcada fora da região…" · outra delegação
- "E4.1 (node-backend): L6, parte servidor, tipos reais em op…" · outra delegação
- "E4.2 (node-backend): K-279 (feito, PR 335)." · outra delegação
- "E4.3 (node-backend): K-280 (feito, PR 339)." · outra delegação
- "E4.4 (node-backend): teste do GRANT (feito, PR 340)." · outra delegação
- "E4.5 (node-backend): L7a, equipe da Sustentação por slug…" · outra delegação
- "E4.6 (node-backend): K-282, provas de GRANT pela lista COL…" · outra delegação
- "E4.7 (react-frontend): L7b, codec da web por slug (feito, PR 344)." · outra delegação
- "E4.8 (react-frontend): L6 web, Tipo e prioridades do dado…" · outra delegação
- "E4.9 (node-backend): K-288, nome de equipe estável por slu…" · outra delegação
- "E4.10 (node-backend): K-283, as demais provas de pessoa à…" · outra delegação
- "E4.11 (node-backend): K-286, o mapa diário do Apontamento…" · outra delegação
- "E4.12 (react-frontend): K-286, parte web: o mapa diário do…" · outra delegação
- "E4.13 (tech-lead): PR do K-286 para a develop (portões apr…" · outra delegação
- "E4.14 (tech-lead): delta do review do K-286 na junção com…" · outra delegação
- "E4.15 (qa-engineer): delta do QA do K-286 na junção com a…" · outra delegação
- "E4.16 (react-frontend): PR 377 (K-286) vermelho no check t…" · outra delegação
- "E4.17 (tech-lead): delta do review do K-286 depois da corr…" · outra delegação
- "E4.18 (react-frontend): lote do Apontamento depois do K-28…" · outra delegação
- "E5.1 (react-frontend): L8a do plano E5 e E7, o mecanismo d…" · outra delegação
- "E5.2 (react-frontend): L9 do plano E5 e E7, os 10 maiores…" · outra delegação
- "E5.3 (react-frontend): L8b, recolher ligado nos painéis co…" · outra delegação
- "E5.4 (ux-designer): K-303, decisão de UX: o vazio da aba d…" · outra delegação
- "E6.1 (node-backend): K-272, agrupar por categoria no AP-TI…" · outra delegação
- "E6.2 (tech-lead): review do K-272." · outra delegação
- "E6.3 (qa-engineer): QA do K-272." · outra delegação
- "E6.4 (tech-lead): PR do K-272 para a develop; o merge é do dono." · outra delegação
- "E6.5 (node-backend): K-272, o teste pg do filtro por tipo…" · outra delegação
- "E7.1 (node-backend): L10a, dicionário de setores e opcoes.…" · outra delegação
- "E7.2 (security-engineer): parecer de segurança do L10a (fr…" · outra delegação
- "E8.1 (ux-designer): levantamento das telas em que o filtro…" · outra delegação

## Pronto quando
- PQ-1 (cmd): `gh pr list --state all --head feature/097-l8a-recolher` · espera: rc=0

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
