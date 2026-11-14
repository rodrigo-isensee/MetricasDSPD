Agente destino: forge:ux-designer
Pedido: 097-resumo-filtro-time
Tipo: review
Branch: feature/097-l8b-recolher-paineis   Base: develop   Base-sha: 4bb55c337e0cf3a33c3cd58e445d06821f56a896
Etapa: review   Cobre: E4.53
Revisar-sha: 50561b925cd3c9a4f5cc7623c68c5dfcfc46d910

## Objetivo
Revisão da interface do L8b: o recolher cartão vale nos painéis, com as ressalvas da UX do L8a.

## Entregar
- "E4.53 (ux-de…" (E4.53)
- (E4.53) Leia o código da web em /home/rodrigoisensee/MetricasDSPD-052d (branch feature/097-l8b-recolher-paineis, head 167ac750): PainelPagina, ApontamentoPage, CartaoMetrica, Recolhidos e o resumo recolhido do AP-PROJETO, e os testes recolhidos. Confira contra a revisão de UX do L8a (docs/ux/097-revisao-l8a.md) e a especificação do recolher (docs/ux do 097): M1, M2, B1, B2, A1 a A3; AP-KPIS não recolhe; o Restaurar. Responda o A2 do review: a linha sem projeto entra na contagem N projetos do resumo do AP-PROJETO? Escreva a revisão em /home/rodrigoisensee/MetricasDSPD-052d/docs/ux/097-revisao-l8b.md (só esse arquivo; o QA commita), com achados numerados e severidade, dizendo se aprova. Confira que nenhuma tela mostra métrica individual nem ranking por pessoa.

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 249482bbbfec064dfa5e218a8eca03facebc278c304cb37f3d77cdfb7952519b (20 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.53 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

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
- "E4.36 …" · outra
- "E4.37 …" · outra
- "E4.38 …" · outra
- "E4.39 …" · outra
- "E4.40 …" · outra
- "E4.41 …" · outra
- "E4.42 …" · outra
- "E4.43 …" · outra
- "E4.44 …" · outra
- "E4.45 …" · outra
- "E4.46 …" · outra
- "E4.47 …" · outra
- "E4.48 …" · outra
- "E4.49 …" · outra
- "E4.50 …" · outra
- "E4.51 …" · outra
- "E4.52 …" · outra
- "E4.54 …" · outra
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/097-l8b-recolher-paineis` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
