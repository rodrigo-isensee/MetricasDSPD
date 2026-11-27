---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k731-projeto-estrategico
commit: 6e46fcf5e11701113baa5a34a3fcea342a0e04ea
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Review: K-731, projeto no Estratégico pela regra do K-668 (C1 e C2; pedido 118, E6.370)

**Parecer: aprovado** no head `6e46fcf5e`. A branch já contém a `origin/develop` atual (`a97fb45d7`, ancestral do head). Um commit de código (`7bdd4ee79`) e o merge da develop: 15 arquivos, +246 −18. O código de produção (sem testes, docs e changelog) soma +61 −9 e cabe no teto H1.

Base: o desenho `docs/architecture/113-k731-projeto-estrategico.md` (MR !307), com o fechamento da Q-3 (Q-3b = 52, Q-3c = 461), e a decisão do dono P-K668-FL3 = 1a (2026-11-26).

## Conferência contra o desenho

- **C1, predicado único no normalizador** (`normalizador.ts:385-387`): o nível `projeto` só vale com `tipoProjeto !== null`, quadro atual `QUADRO_PROJETOS` e `texto(type_id) === tipoProjeto`, comparados como texto. Fora disso a granularidade é NULL, com a nota `projeto_outro_tipo`, ou `tipo_projeto_ausente` quando a referência não tem o tipo. Frente e story não mudam. As notas já entram em `ctl_coleta_contagem` pelo laço genérico (`projetor.ts:477`, só números). É o predicado triplo do B1, sem cálculo próprio na biblioteca (T2.5).
- **Fonte única** (`referencia.ts:20-23`): `lerTipoProjetoVigente` faz a mesma consulta do B1 (por parâmetro, `vigente_ate IS NULL`, exatamente uma linha, senão `null`). `gravacao.ts:187` e `carregarReferencia` (`projetor.ts:116`) usam a função. O comentário de `NOME_TIPO_PROJETO` diz agora "todo o sistema".
- **Aviso de tipo ausente** (`projetor.ts:451`): o log estruturado leva só `nivel`, `evento` e `coletaId`, sem id de card, título nem pessoa.
- **VERSAO_PROJETOR** `bm-f4/5`. A granularidade está em `COLUNAS_VERSAO`, então a reprojeção acrescenta versão em `dim_card_versao` e não sobrescreve histórico.
- **C2** (`criterios.ts:731-751`): o id `criterio-2026-11-27-projeto-tipo-projeto-quadro-gerente`, a data 2026-11-27, a descrição do desenho (não afirma que algum card saiu) e o `afeta` com as 13 métricas da seção 3, na mesma ordem. Está em `VERSOES_DA_BIBLIOTECA`. O doc de `raiz` (`indice.ts:136`) foi atualizado; o JSDoc de `packages/contratos` já dizia "tipo Projeto no quadro do Gerente" (`apontamento.ts:237`). O changelog fica em `changelog.d/fix-113-k731-projeto-estrategico.md`. A versão dos pacotes não sobe, porque o item entra no grupo 0.10.0.
- **Nenhum número muda hoje:** o changelog e a versão de critério repetem o resultado da Q-3 (52 no E1, 461 projetos). Não há lote de front, como no desenho.
- **Regras invioláveis:** só BusinessMap. Nenhuma visão por pessoa entra ou sai. Story, frente e projeto seguem separados. Não há esquema, GRANT nem migração.

## Segurança

Não precisa olhar. O desenho não aciona nenhum gatilho e o código confirma isso: não há dado de pessoa novo, GRANT, esquema, dependência nem subida de manifesto. O `type_id` já estava na staging lida pelo projetor, `ref_tipo_card.nome` não é dado de pessoa e o aviso no log não leva id nem título.

## Ferramentas (teste leve, ordem do dono das 12:15)

- vitest em `server`: `normalizador-businessmap.test.ts`, `tipo-projeto-vigente.test.ts` e `projetor-businessmap.test.ts` deram 126 de 127. A falha é `projetor-businessmap.test.ts:232` ("reconstrução limpa só a lista explícita"), que já estava vermelha na `origin/develop`: o import `../../plataforma/produto-agregado.js` do normalizador veio do K-791 (`a2ff06962`) e casa com `/plataforma/`. O K-731 não mexe nessa linha (é a guarda do projetor que já está em conserto no quadro).
- vitest em `packages/metricas`: `projeto-tipo-quadro-gerente.test.ts` e `criterios.te-lotes.test.ts` deram 19 de 19.
- `tsc --noEmit` em `server` e em `packages/metricas`: limpo.
- eslint dos 13 `.ts` do diff: limpo. O `prettier --check` passa nos arquivos de `packages/`. Os de `server/` ficam fora do `format:check` do projeto.
- Mutantes no predicado (`normalizador.ts:385`), rodados aqui com o filtro `-t K-731`. Sem `quadro === QUADRO_PROJETOS`, o teste cai ("expected 'projeto' to be null", caso Projeto fora do 35). Com o `type_id` trocado por `true`, também cai (caso Épico no 35). O arquivo foi restaurado e a árvore está limpa.
- O `.pg` do projetor (`projetor-businessmap.pg.test.ts`) não rodou aqui, por ordem do dono, e fica para o CI do lote.
- ci: a branch ainda não tem MR, e o CI fica para o lote do grupo 0.10.0. Este parecer não afirma CI verde.

## Achados

- A1 (recomendado) server/tests/projetor-businessmap.pg.test.ts:233 · O título promete "reprojetar acrescenta versão sem apagar a anterior", mas o teste só afirma que a segunda execução não gera versão nova. Falta o caso do desenho (C1): card projetado como projeto pela regra antiga e reprojetado como NULL, com a versão antiga intacta. Vira cartão.
- A2 (recomendado) packages/metricas/src/businessmap/testing.ts:103 · O `as Granularidade` esconde o `null`. `DimCard.granularidade` (`modelo.ts:43`) não admite NULL, mas a base real já o grava (o `campo()` de `mapa.ts:23` faz o mesmo cast). Tipar como `Granularidade | null` tira a mentira de tipo. É anterior ao item; vira cartão.
