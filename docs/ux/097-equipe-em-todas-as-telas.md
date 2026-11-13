# Pedido 097, E8: filtro Equipe em todas as telas

Estado: **aguardando o usuário**. A condição "Equipe disponível e mutável em todas as telas" é do dono (decisão 3a, 2026-11-12 14:51). Os ajustes abaixo são proposta minha: nada aqui está validado, e os pontos marcados *hipótese* ou *pergunta* dependem dele. Sem commit.

Origem do levantamento: leitura do código (`lido`, nada executado) em `/home/rodrigoisensee/Metricas/MetricasDSPD-041/web/src` (`app/router.tsx`, `app/rotas.ts`, `app/NavegacaoGlobal.tsx`, `features/filtros/*`, `features/painel/PainelPagina.tsx`, `features/operacional/*`, `features/apontamento/*`, `features/visao-geral/VisaoGeralPage.tsx`, `features/estrategico/EstrategicoPage.tsx`, `features/tatico/TaticoPage.tsx`). Padrão reaproveitado: `FiltroMulti` com busca, `ChipsFiltros` (etiqueta), botão "Limpar filtros", aviso consolidado, estados carregando/vazio/erro do `FiltroEquipeBloco`, e o protótipo `docs/ux/prototipos/097-filtros.html`.

## 1. Levantamento por tela

Regra de leitura: "Etiqueta" = chip "Equipe: X" que mostra a equipe ativa; "Limpar" = botão "Limpar filtros".

| Tela (rota) | Tem Equipe? | Pode mudar ali? | Etiqueta | Limpar | Situação |
|---|---|---|---|---|---|
| Visão geral (`/`) | **Não** (por desenho: "sem filtros nesta tela") | Não | Não | Não | **FALTA** (ajuste A2) |
| Operacional · Resumo (`/operacional`) | Sim, um por bloco (BusinessMap `equipe`; Acelerato `sust_equipe`) | Sim | Sim, por bloco | Sim, por bloco (limpa só a equipe) | OK |
| Operacional · Diária e Semanal (`?cadencia=`) | Sim (barra de filtros, "Filtros (n)" no mobile) | Sim | Sim | Sim (limpa todos os filtros do painel) | OK. Recebe a equipe do Resumo pelos links "Ver na…", pelo seletor de visão e pela navegação global (memória de sessão) |
| Operacional · Sustentação (`?cadencia=sustentacao`) | Sim, "Equipe de sustentação" (Acelerato) | Sim | Sim | Sim | OK. Recebe `sust_equipe` do Resumo pelo link "Ver na Sustentação" |
| Operacional · Apontamento (`/operacional/apontamento`) | Sim (filtro Equipe do L3, BusinessMap) | Sim | Sim | Sim | **Tela OK, continuidade FALTA** (ajuste A1): o seletor navega com URL vazia (`ApontamentoPage.tsx:71`, `OperacionalPage.tsx:138`) e a aba não lê nem grava a memória de sessão; a equipe do Resumo não chega e a escolhida ali não volta |
| Tático (`/tatico`) | Sim | Sim | Sim | Sim | OK. Recebe a equipe do Resumo pela memória de sessão (navegação global) |
| Estratégico (`/estrategico`) | **Não, de propósito** (`PAINEIS.estrategico.filtros = ['sistema','periodo']`; dica "Por que não há filtro de equipe?") | Não | Não; mostra aviso "equipe guardada não se aplica ao nível estratégico" | Só dos outros filtros | **Pergunta P1 ao dono** (não especifico) |
| Catálogo de métricas (`/metricas`), Dados e coletas (`/dados`), Preferências (`/preferencias`), Ajuda (`/ajuda`), 404 | Não | Não | Não | Não | **Sem número recortável por equipe** (documentação, frescor por fonte, preferências de quem lê). Proposta: fora do escopo de E8. **Pergunta P2** para confirmar |
| `/sustentacao`, `/espera-invisivel` | Redirecionam; nada a ajustar | | | | OK |

Observações do levantamento, sem ajuste proposto:
- O rótulo do filtro da Sustentação é "Equipe de sustentação" na visão e "Equipe" dentro do bloco do Resumo; os dois dizem de qual fonte são pelo contexto (legenda "Filtros da Sustentação · Acelerato" e título do bloco). Não mexo.
- Cartões que não se aplicam à equipe já avisam no próprio cartão (`aplicaveis`/`ContextoPainel`, e a nota do PV1 "os filtros do painel (equipe, prioridade e período) não se aplicam a esta seção"). Padrão mantido.
- A Visão geral e a Sustentação ficam "sempre limpas" na navegação global (spec 1.2). Mantenho: a continuidade exigida pelo dono é Resumo, Tático e Fluxo, mais o Apontamento proposto em A1.

## 2. Perguntas ao dono (R-DECISAO: uma por vez, a ordem é a da recomendação)

**P1. Estratégico: abrir filtro Equipe?** Não especifico, porque o desenho validado diz que o nível estratégico olha projetos, que envolvem várias equipes, e a nota do cartão E8 diz "Não há filtro por equipe nem por sistema, para não apontar quem entrega". Filtrar projeto por equipe aproxima o painel de "quem entrega" e de comparação entre equipes (regra do briefing).
- Opção a (recomendada): o Estratégico fica sem filtro Equipe, como exceção declarada à condição "todas as telas", e continua mostrando o aviso quando há equipe guardada (já existe).
- Opção b: abrir o filtro Equipe no Estratégico, recortando por equipe participante do projeto (exige decisão de regra de negócio sobre projeto com várias equipes e parecer do arquiteto; não infiro).
- Impacto: A2 (Visão geral) depende da escolha para o cartão do nível Estratégico.

**P2. Catálogo, Dados, Preferências, Ajuda e 404 ficam fora do filtro Equipe?** Recomendo sim: nenhum número dessas telas é por equipe, e um filtro ali não faria nada (promessa falsa).

**P3. Apontamento recebe a equipe do Resumo e a devolve (A1)?** A decisão 3a cita Tático e Fluxo; o Apontamento já tem o filtro mutável. Recomendo sim, por consistência: quem escolheu a equipe não precisa escolher de novo. *Hipótese a confirmar com o arquiteto:* o slug de equipe do Apontamento é o mesmo do BusinessMap do fluxo (comentário em `apontamento/types.ts`: "slug do time (097)"). Se não for, a continuidade não vale e A1 cai.

## 3. Ajustes

### A1. Apontamento: continuidade da equipe (depende de P3 e da hipótese do slug)

Fluxo:
1. Com `Equipe: Mobile` no Resumo, a pessoa escolhe "Apontamento" no seletor de visões: a aba abre com o filtro Equipe em "Mobile", chip "Equipe: Mobile" e "Limpar filtros".
2. Muda ou limpa a equipe na aba; ao voltar a Resumo, Diária ou Semanal (ou abrir o Tático) a equipe é a que ficou.
3. Ao ir do Apontamento para a Sustentação, nenhuma equipe segue (outra fonte).

Componentes: os mesmos (`FiltroMulti`, `ChipsFiltros`, "Limpar filtros" da `BarraFiltrosApontamento`); muda só a ponte de navegação e a memória de sessão do fluxo (nunca `localStorage`).

Critérios de aceite:
- CA-E8-1 QUANDO a pessoa escolhe Apontamento no seletor de visões com equipe do fluxo ativa O SISTEMA DEVE abrir a aba com o parâmetro `equipe` igual, o filtro Equipe mostrando essa seleção e o chip "Equipe: <nome>".
- CA-E8-2 O SISTEMA NÃO DEVE levar à aba nenhum outro filtro do fluxo (período, tipo, sistema); a aba mantém o período e os filtros próprios.
- CA-E8-3 SE a equipe levada não existe nas opções do Apontamento ENTÃO O SISTEMA DEVE abrir sem equipe e exibir o aviso existente "Valor inválido ignorado em: equipe.", sem erro de página.
- CA-E8-4 QUANDO a pessoa muda ou limpa a Equipe no Apontamento O SISTEMA DEVE gravar essa escolha na memória de sessão do fluxo, de modo que Resumo, Diária, Semanal e Tático abram com a mesma equipe (ou sem equipe).
- CA-E8-5 QUANDO a pessoa sai do Apontamento para Resumo, Diária ou Semanal pelo seletor O SISTEMA DEVE levar só a `equipe` e nenhum filtro próprio da aba (projeto, tipo, subgrupo, subtarefa, qualidade, período, ordem).
- CA-E8-6 QUANDO a pessoa sai do Apontamento para a Sustentação O SISTEMA NÃO DEVE levar equipe alguma (BusinessMap e Acelerato nunca se misturam).
- CA-E8-7 ENQUANTO a equipe levada está ativa no Apontamento O SISTEMA DEVE mostrar "Limpar filtros", e o clique remove a equipe e os demais filtros da aba, como hoje.
- CA-E8-8 QUANDO não há equipe na memória O SISTEMA DEVE abrir o Apontamento exatamente como hoje (sem equipe).

### A2. Visão geral: filtro Equipe por fonte (depende de P1 para o nível Estratégico; *hipótese* de desenho)

Hoje a tela diz "Consolidado de todas as equipes, sem filtros nesta tela". O dono quer o filtro disponível e mutável em todas as telas; a Visão geral tem duas fontes, então repete o padrão do Resumo: um filtro por fonte, nunca um só.

```
Visão geral
O que pede atenção agora? ...
+- Filtros por fonte -----------------------------------------+
| Fluxo de projeto · BusinessMap     Sustentação · Acelerato   |
| [Equipe: Todas v] (Limpar filtros) [Equipe: Todas v] (Limpar filtros)
| Resultado consolidado de 2 equipes. O sistema não compara equipes.   (só com 2 ou mais, por fonte)
| chips: Equipe: Mobile (x)          Equipe: SSSC SENIOR (x)
+--------------------------------------------------------------+
Recorte: Fluxo de projeto, Equipe: Mobile · últimas 12 semanas. Sustentação: todas as equipes ...
Por nível: Operacional (recortado) | Tático (recortado) | Estratégico (nota) | Sustentação (recortado)
Espera invisível: FL1, FL2 recortados; FL3 com nota; Sustentação recortada
```

Componentes: `FiltroEquipeBloco` (reaproveitado, um por fonte, com busca, estados carregando/vazio/erro), `ChipsFiltros`, aviso consolidado existente. Os números do cartão de cada nível seguem as regras de sempre: abaixo de 20 itens, "Amostra insuficiente".

Critérios de aceite:
- CA-E8-9 QUANDO a pessoa abre a Visão geral O SISTEMA DEVE exibir dois filtros Equipe, um com as equipes do BusinessMap e outro com as da Sustentação (Acelerato), ambos com valor inicial "Todas" e com busca.
- CA-E8-10 QUANDO a pessoa marca equipe(s) no filtro do fluxo O SISTEMA DEVE recalcular os níveis Operacional e Tático, os alertas deles e as linhas de espera invisível FL1 e FL2, e NÃO DEVE alterar os níveis Sustentação e Estratégico; o filtro da Sustentação faz o inverso (só o nível Sustentação, seus alertas e a espera invisível da Sustentação).
- CA-E8-11 [conforme P1, opção a] ENQUANTO há equipe do fluxo marcada O SISTEMA DEVE manter o nível Estratégico e a espera invisível FL3 sem recorte e exibir neles a nota "Não recortado por equipe: projetos envolvem várias equipes.".
- CA-E8-12 ENQUANTO há equipe marcada em uma fonte O SISTEMA DEVE mostrar o chip "Equipe: <nome>" por valor e o botão "Limpar filtros" junto ao filtro daquela fonte; o clique volta só aquela fonte a "Todas".
- CA-E8-13 ENQUANTO duas ou mais equipes de uma fonte estão marcadas O SISTEMA DEVE exibir "Resultado consolidado de N equipes. O sistema não compara equipes." e um conjunto único de números, sem números por equipe nem equipes lado a lado.
- CA-E8-14 ENQUANTO há equipe marcada O SISTEMA DEVE trocar, no texto de recorte e no `publico` do cabeçalho, "Consolidado de todas as equipes… sem filtros nesta tela" por um texto que cita a equipe de cada fonte (ou "todas as equipes" na fonte sem filtro).
- CA-E8-15 O SISTEMA NÃO DEVE misturar BusinessMap e Acelerato em nenhum cálculo ao aplicar os filtros; cada filtro lista só equipes da sua fonte.
- CA-E8-16 QUANDO a pessoa abre um nível pelo link do cartão ("Abrir Operacional" etc.) com equipe marcada O SISTEMA DEVE abrir o painel com a mesma equipe da fonte daquele nível (`equipe` no fluxo, `sust_equipe` na Sustentação).
- CA-E8-17 A escolha da Visão geral fica só na URL: O SISTEMA NÃO DEVE gravá-la na memória de sessão do fluxo, e a navegação global continua abrindo a Visão geral sem filtros (spec 1.2 mantida).
- CA-E8-18 SE as opções de equipe não carregam ENTÃO O SISTEMA DEVE mostrar "Equipe: indisponível", a mensagem "Não foi possível carregar as opções de Equipe." e "Tentar de novo", sem esconder os números do nível.
- CA-E8-19 SE uma fonte não tem equipes na base ENTÃO O SISTEMA DEVE mostrar o botão desabilitado "Equipe: sem opções" com a frase "Ainda não há equipes na base para este período. O filtro aparece quando houver dados.".
- CA-E8-20 ENQUANTO as opções carregam O SISTEMA DEVE mostrar "Equipe: carregando…" com a altura reservada, sem deslocar o conteúdo.
- CA-E8-21 QUANDO a largura é de 375 px O SISTEMA DEVE manter os dois filtros operáveis por teclado e toque (alvo mínimo 24 por 24 px, foco visível), um por linha.

Nota para o dev (não é CA): o `useFiltros('operacional')` hoje grava a memória de sessão; para CA-E8-17 a Visão geral precisa ler `equipe`/`sust_equipe` da URL sem gravar memória.

## 4. Necessidades de dados (para o arquiteto)
- A1: lista de equipes do Apontamento com o mesmo slug da lista de equipes do BusinessMap (confirmar); nenhuma coluna de pessoa.
- A2: `VISAO_GERAL` hoje é chamado sem filtros (`useMetrica('VISAO_GERAL', {})`). Precisa aceitar equipe do fluxo e equipe da Sustentação (duas listas separadas, nunca somadas) e aplicá-las aos níveis e às linhas de espera invisível correspondentes, mantendo os recortes de janela; o campo `recortes` da resposta precisa dizer qual equipe foi aplicada. Estratégico/FL3 sem recorte (P1a). Cache por combinação.
- Nada de pessoa, nome, e-mail ou texto livre nas opções (allow-list e GRANT por coluna, como no L2).

## 5. Microcopy
- Rótulos: "Equipe" (fluxo e Apontamento), "Equipe de sustentação" onde a legenda não disser a fonte. Nunca "Time".
- Legendas A2: "Fluxo de projeto · BusinessMap", "Sustentação · Acelerato".
- Botões e estados: "Equipe: Todas", "Equipe: 2 selecionadas", "Limpar filtros", "Equipe: carregando…", "Equipe: sem opções", "Equipe: indisponível", "Tentar de novo".
- Nota do Estratégico (se P1a): "Não recortado por equipe: projetos envolvem várias equipes."
- Aviso consolidado (existente): "Resultado consolidado de N equipes. O sistema não compara equipes."

## 6. O que não deve mudar (viram testes de regressão)
- Resumo: um filtro por bloco, cada um muda só o seu bloco; "Limpar filtros" do bloco limpa só a equipe.
- Diária, Semanal, Sustentação e Tático: barra, chips, "Limpar filtros" e a memória de sessão como estão; a Sustentação continua independente do fluxo.
- Estratégico: sem filtro Equipe até a resposta de P1.
- Catálogo, Dados, Preferências, Ajuda e 404: sem filtro até a resposta de P2.
- Em nenhuma tela: ranking, comparação entre equipes, número por equipe, mistura BusinessMap e Acelerato, abaixo de 20 itens sem percentil.

## 7. Validação
Aguardando o usuário: P1, P2 e P3; e, para A2, a validação do desenho num protótipo (a ser feito se o dono aprovar a direção; hoje o padrão visual é o do Resumo, já validado em `docs/ux/prototipos/097-filtros.html`).
