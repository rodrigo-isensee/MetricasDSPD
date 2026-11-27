# Pedido 113, K-731: projeto no Estratégico pela regra do K-668

Pedido 113, etapa E18.436 (`software-architect`), com a volta da E18.439 pelo review E18.437 (`docs/reviews/113-k731-projeto-estrategico.md`: A1 Q-3 com a janela do E1, A2 alcance do aviso dos 20 itens, A3 ordem com o K-695 e os pacotes 0.8.0, A4 data da versão). Só desenho, sem código. Parte de `docs/architecture/113-k668-ap-projeto.md` e do review dele (`docs/reviews/113-k668-ap-projeto.md`). Código lido na worktree do B1 `/home/rodrigoisensee/MetricasDSPD-wt/k668-b1` (caminhos `server/...` e `packages/...` relativos a ela) e no front `/home/rodrigoisensee/MetricasDSPD-wt/front-115-k661`. A regra é a decisão do dono **P-K668-FL3 = 1a** (2026-11-26 16:41, bloco Decisões do pedido): mesma regra no sistema todo; projeto é o card do tipo Projeto no quadro do Gerente em todos os painéis; os números do Estratégico mudam, com data marcada (T2.6). Este documento não a pergunta de novo.

**Fechamento (pedido 118, etapa E6.352, 2026-11-27):** o dono rodou a Q-3 no pod. Q-3b deu uma linha só, `tipo_projeto = true, no_35 = true, n = 52`: os 52 cards da amostra do E1 são todos do tipo Projeto no quadro 35. Q-3c deu uma linha só, `true, true, 461`: todos os 461 cards com `granularidade = 'projeto'` são do tipo Projeto no 35. Nenhum card sai. Os números estão na seção 4 ("Q-3, resultado") e os lotes C1 e C2 estão fechados como desenho. Releitura de código nesta etapa: worktree `/home/rodrigoisensee/MetricasDSPD-wt/w1d-k731`, develop `b1ce795ec`.

Afrouxa regra: não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda. Mecanismo novo: nenhum. Sem migração de esquema e sem GRANT novo. BusinessMap só; nenhuma visão por pessoa entra ou sai; story, frente e projeto continuam em histogramas separados.

## Resposta curta

1. No Estratégico, na Visão geral e no Tático, o projeto **não vem** de `fato_apontamento` nem de `dim_card_raiz`. Vem de `dim_card.granularidade = 'projeto'`, que o normalizador grava para **todo card item de um workflow do quadro 35, de qualquer tipo** (H-1). A biblioteca lê essa coluna em `selecionar(..., 'projeto')` e em `raiz(card, 'projeto')`.
2. A coluna `iniciativa_card_id` (NULL fora de projeto) do K-668 B1 **não pode ser lida** por esses painéis: é por apontamento, não por card, e só o papel `dspd_api_apontamento` tem GRANT nela e em `dim_card_raiz` (`server/src/plataforma/db/grants.ts:15-16`; `dim_card_raiz` fica fora de `paraApi`, linha 138). O que se reaproveita do B1 é o **predicado**, a constante `NOME_TIPO_PROJETO`, a leitura do `tipo_id` por nome em `ref_tipo_card` e a guarda "sem tipo Projeto, ninguém é projeto". O efeito espelha o NULL do B1: o card do quadro 35 que não é do tipo Projeto passa a ter `granularidade = NULL`.
3. Conserto: o predicado do B1 entra **uma vez, no normalizador**, que é a fonte de `dim_card.granularidade`. Assim todo consumidor segue a mesma regra sem cálculo próprio (T2.5), o B1 fica coerente sem mudar de lógica, e o histórico fica preservado: `granularidade` está em `COLUNAS_VERSAO` (`server/src/modulos/businessmap/responsaveis.ts:15-19`), então a reprojeção acrescenta uma versão em `dim_card_versao` e não sobrescreve nada.
4. São dois lotes (C1 projeção e C2 versão de critério) e não há lote de front: nenhum texto da interface cita o quadro 35 nem o quadro do Gerente (busca em `web/src`, sem testes, vazia). As duas dependências já estão na develop `b1ce795ec`: o B1 (`gravacao.ts:185-197`, `criterios-apontamento.ts:50`) e o K-695 (os três pacotes já estão em 0.9.2, acima da 0.8.0 do K-695). C1 e C2 podem começar já, em paralelo, e entram juntos, na mesma promoção.
5. Contagens do pod (Q-3b e Q-3c): **na implantação nenhum número muda**. O E1 continua com 52 projetos concluídos na janela, acima de 20, e continua publicando, e a referência P85 do E9 também. Nenhuma frente ou story perde o projeto. A regra vale daqui para a frente: card de outro tipo que entrar no 35 não conta como projeto. A versão de critério (C2) entra mesmo assim, porque o critério mudou (T2.6), ainda que o dado de hoje não mude.

## 1. Quais métricas agrupam ou filtram por projeto, e de onde vem o projeto hoje

Todas vêm da mesma fonte, `dim_card.granularidade = 'projeto'` (normalizador `server/src/modulos/businessmap/normalizador.ts:364-372, 421`, pelo nível do workflow `referencia.ts:45-49`). A tabela diz por qual caminho cada uma lê.

| Métrica | Painel | Como usa projeto | Onde (`packages/metricas/src/businessmap/`) |
|---|---|---|---|
| E1 Lead time de projetos | Estratégico | Amostra = cards projeto | `e1.ts:31` `selecionar(ctx, f, 'projeto')` |
| E9 Projetos aguardando início | Estratégico | Contagem de cards projeto | `e9.ts:30` |
| EI_FL3 Espera invisível | Estratégico e Visão geral | Granularidade `projeto` | `ei.ts:28` |
| E3 Entrega × resultado | Estratégico e Visão geral (E3_SEM_RESULTADO) | Cards projeto | `e3.ts:10` |
| E4 Iniciadas × concluídas | Estratégico | Projetos e as filhas pelo `projetoId` | `e4.ts:28, 33-36` |
| E5 Previsão de término | Estratégico | Cards projeto | `e5.ts:28` |
| E6 Datas do portfólio | Estratégico | Cards projeto e a SQL do prazo | `e6.ts:38`; `server/src/modulos/metricas/repositorio.ts:120` (`c.granularidade = 'projeto'`) |
| E2 Capacidade por objetivo | Estratégico e Visão geral (E2_ABAIXO_60) | Objetivo estratégico do projeto raiz da story | `e2.ts:17-18` (`projetoId`) |
| E7 Entregas por sistema | Estratégico | Natureza "Projetos" quando há projeto acima | `t3.ts:28-29` (`naturezaDe`), usado em `e7.ts` |
| T9 Avanço real e escopo | Tático e Visão geral (T9_ESCOPO) | Cards projeto | `t9.ts:35` |
| T7 Fluxo de frentes | Tático | Frentes agrupadas por `projetoId` (`'-'` sem projeto) | `t7.ts:43` |
| T14 Participação do time no projeto | Tático | Cards projeto e `projetoId` das filhas | `t14.ts:59, 70` |
| VISAO_GERAL | Visão geral | Compõe E2, E3, T9 e EI_FL3 | `visaoGeral.ts:151, 217-218, 339` |

O `projetoId` de cada card é `raiz(card, 'projeto')` (`indice.ts:134-139, 212`): sobe até 4 níveis pelo `card_pai` até achar `granularidade = 'projeto'`. O T3 **não** usa projeto (`t3.ts:10-25`, decisão T3 = A); o AP-PROJETO já segue a regra pelo B1.

## 2. O que muda com a regra

**É projeto** o card com, ao mesmo tempo, o mesmo predicado triplo do B1 (`server/src/modulos/businessmap/apontamento/gravacao.ts:187-196`):
1. nível `projeto` pelo workflow (o que já define `granularidade` hoje, H-1 e H-7);
2. quadro atual = `QUADRO_PROJETOS` ('35'), o mesmo `quadro` que vai para `dim_card.quadro_id`. É "está no quadro do Gerente". O nível vem do workflow do quadro **do evento**, e esta condição acrescenta o quadro atual, como o B1 faz;
3. `type_id` do card igual ao `tipo_id` vigente de `ref_tipo_card` com `nome = NOME_TIPO_PROJETO`. Os dois lados são comparados como texto (A5 do review do K-668).

Se uma das três condições falha, `granularidade = NULL` (o card fica fora de todo cálculo de nível, como um workflow `fora`). O normalizador grava a nota `projeto_outro_tipo`, que o projetor já conta em `ctl_coleta_contagem` (`projetor.ts:471`, só números). Sem tipo Projeto na referência, **ninguém é projeto** e a nota é `tipo_projeto_ausente`. O cálculo nunca volta ao predicado antigo.

Efeitos que decorrem da regra e não são decisão nova. Pela Q-3c, hoje nenhum deles acontece (os 461 cards projeto são do tipo Projeto no 35); os itens abaixo valem para card de outro tipo que entrar no 35 depois do C1:
- Stories e frentes abaixo de um card que não é projeto pela regra (por exemplo, um Épico no 35) ficam com `projetoId = null`: `raiz` passa pelo card NULL e não acha projeto acima. No E7 elas deixam a natureza "Projetos" e caem pelo tipo. No T7 entram na linha `'-'`. No E2 saem do objetivo do projeto. É o mesmo efeito do B1 no Apontamento.
- O card de outro tipo no 35 não vira frente nem story: fica sem granularidade. Dar a ele outro nível seria inferência e não está na decisão.
- O E1 poderia cair abaixo de 20 projetos concluídos na janela de 12 semanas e deixar de publicar estatística; com ele cairia a referência P85 do E9, que usa a mesma amostra (`e9.ts:29, 44`, `concluidosDeProjeto` do E1 na janela que termina hoje). É a regra dos 20 itens, sem exceção. Pela Q-3b isso não acontece na implantação: os 52 ficam. A contagem do E9 (projetos aguardando) não tem esse limite. O E5 também não cai por isso: a amostra dele é a vazão semanal de frentes (`e5.ts:25-34`), e frente não muda com o C1; só a lista de projetos previstos encolhe.

## 3. Versão de critério (T2.6)

- Biblioteca (`packages/metricas/src/core/criterios.ts`, junto das outras `VersaoCriterio` e na lista exportada): `id: 'criterio-<AAAA-MM-DD>-projeto-tipo-projeto-quadro-gerente'`. Descrição: "Projeto passou a ser só o card do tipo Projeto que está no quadro do Gerente; card de outro tipo nesse quadro não conta como projeto, e o trabalho abaixo dele fica sem projeto (decisão do dono, pedido 113, P-K668-FL3). Na data da mudança todos os projetos já eram do tipo Projeto e nenhum número mudou". A descrição não afirma que cards saíram, porque a Q-3c mostrou que nenhum saiu. `afeta: ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E9', 'EI_FL3', 'T7', 'T9', 'T14', 'VISAO_GERAL']`.
- **Data = dia da implantação na homolog** (a reprojeção é que muda os números), nunca a da decisão (16:41 de 26/11). Esta é a única data do critério: o `vigente_de` da versão nova em `dim_card_versao` é a coleta anterior mais 1 ms (`projetor.ts:291-293`) e não serve como data do critério. Segue o padrão do B1 e as notas "Data do PR (a do merge corrige se escorregar)".
- O Apontamento já tem a entrada própria do B1 (`113:projeto-tipo-projeto-quadro-gerente`, em `server/src/modulos/referencia/criterios-apontamento.ts`). O ideal é as duas terem a mesma data. Se o B1 já estiver na homolog com outra data, cada uma fica com a sua, e o QA confere que nenhuma é anterior à respectiva implantação.

## 4. Lotes (fechados como desenho em 2026-11-27)

Os lotes C1 e C2 abaixo estão fechados: a Q-3 foi respondida, as dependências já estão na develop e nenhum achado do review fica pendente (seção 6). A contagem do pod não muda nenhum arquivo nem teste dos lotes.

Teto de 10 arquivos por lote pela conta do `forge-check classe` (testes e `changelog.d/` fora). Nenhum lote toca esquema, GRANT, `deploy/sql/` nem `CLAUDE.md`.

### C1 (`node-backend`, projeção): predicado único no normalizador
- `server/src/modulos/businessmap/referencia.ts`: função `lerTipoProjetoVigente(db, S): Promise<string | null>`, com a mesma consulta do B1 (`nome = $1`, `vigente_ate IS NULL`, exatamente uma linha, senão `null`), ao lado de `NOME_TIPO_PROJETO`. O comentário da constante passa a dizer "para todo o sistema", não só "para o Apontamento".
- `server/src/modulos/businessmap/apontamento/gravacao.ts`: `atualizarHierarquia` usa `lerTipoProjetoVigente` em vez da consulta própria. O predicado triplo fica (é a guarda dele e agora coincide com `granularidade`).
- `server/src/modulos/businessmap/projetor.ts`: `carregarReferencia` acrescenta `tipoProjeto` à `Referencia` e emite o aviso estruturado de tipo ausente, sem id nem título. `VERSAO_PROJETOR` sobe para `bm-f4/5`.
- `server/src/modulos/businessmap/normalizador.ts`: `Referencia.tipoProjeto` e o predicado na linha do `dentro` (linhas 369-372): `granularidade === 'projeto'` só vale com `quadro === QUADRO_PROJETOS && texto(e.card.type_id) === ref.tipoProjeto`. Senão vale `null`, com a nota.
- Testes: normalizador (Projeto no 35 é projeto; Épico no 35 fica NULL com a nota; Projeto fora do 35 fica NULL; sem tipo na referência ninguém é projeto; `type_id` texto contra `tipo_id` numérico). Projetor `.pg` (reprojeção acrescenta versão em `dim_card_versao` sem apagar nem alterar a anterior; segunda execução não gera versão nova). `gravacao` (mesmo resultado do B1 com a função extraída). Guardas a declarar como mutantes: o predicado triplo e o ramo sem tipo.
- Efeito no dado: uma execução de `bm:projetar` depois do deploy (sem `--reconstruir`: `dim_card` é refeita por card a cada execução, `projetor.ts:25-27`) atualiza `granularidade` e acrescenta a versão. Depois, uma coleta do apontamento refaz `dim_card_raiz`, sem mudança de resultado.

### C2 (`node-backend`, biblioteca): versão de critério
- `packages/metricas/src/core/criterios.ts`: a `VersaoCriterio` da seção 3.
- Comentários que descrevem "projeto = card do quadro 35" passam a dizer "card do tipo Projeto no quadro do Gerente", sem mudar a lógica: `packages/metricas/src/businessmap/indice.ts` (doc de `raiz`) e o JSDoc de `packages/contratos` onde houver.
- Testes: `criterios.test.ts` (nova versão, lista `afeta`) e um teste de E1 e de T7 com o card NULL (sai da amostra; a filha vai para `'-'`).
- **Base e versão dos pacotes (A3 do review):** o K-695 (`bc1d68c86`) mexe em `criterios.ts`; o C2 parte da develop depois dele. Isso já vale: na develop `b1ce795ec` os três pacotes estão em 0.9.2, acima da 0.8.0 do K-695. A ADR 0034, item 4, manda subir os três `packages/*/package.json` a cada mudança de pacote; a exceção é a versão atual (hoje 0.9.2) ainda não ter sido publicada (aí o C2 entra nela sem nova subida). Quem decide é o `node-backend` no head do C2, olhando se a versão atual já saiu, e escreve a escolha no PR.
- Se subir `packages/*/package.json`, entra o gatilho "dependência (travas ou manifesto)" e, com ele, o parecer do `security-engineer`, como no B2.

### Front
Não há lote de front. A marca de critério aparece pelo `afeta`, que os cartões já cruzam (`CartaoCatalogo.metricas`). O `ux-designer` confere na revisão se algum "Como ler" do E1, E9, T7 ou T9 precisa dizer quem conta como projeto. Se precisar, vira cartão próprio.

### Ordem e dependências
- **B1 do K-668 na develop antes do C1**: o C1 extrai a consulta de `gravacao.ts`, que é do B1. Já cumprido: a develop `b1ce795ec` tem a consulta em `gravacao.ts:187-188` e o predicado em `:195`. O B2 não é pré-requisito (não toca nenhum arquivo do C1 nem do C2), mas o QA na homolog fica mais limpo com B1 e B2 juntos, porque os números do AP-PROJETO e os do FL3 passam a bater na mesma rodada.
- C1 e C2 podem ser feitos em paralelo como código (não compartilham arquivo), com o C2 partindo da develop depois do K-695 (seção C2). No merge, os dois vão em lote (`forge-fechar --lote`), na mesma promoção à homolog: a regra e a marca dela entram juntas. Com a Q-3, a marca entra sem mudança de número na implantação, e isso está dito na descrição da versão (seção 3). K-695 e B1 já estão mesclados; falta só C1 e C2 juntos.
- QA na homolog só depois de `bm:projetar` com o C1.
- **Q-3, linha de base** (só leitura; respondida em 2026-11-27, resultado logo abaixo da Q-3c; não segurava o começo do C1, e a exigência de estar respondida antes da promoção à homolog está cumprida). O n que interessa é o do E1, e ele só sai da biblioteca: a Q-3 não recalcula entrega nem início (seria cálculo próprio, T2.5). São duas partes:
  - **Q-3a (assistente, GET da API da homolog, antes do C1):** `GET /metricas/E1` com período `12s` e sem filtro. Com `12s`, o período coincide com a janela de percentis (`resolverPeriodo` dá hoje − 83 a hoje; `janelaMovel` dá os mesmos 84 dias), então `pontos` é exatamente a amostra da janela. Guardar só `segmentos[0].n` (n antes) e a lista de `pontos[].cardId`; o título não vai para nenhum documento. Conferir que `GET /metricas/E9` dá o mesmo n em `referenciaP85` no mesmo dia.
  - **Q-3b (DevOps, SQL de contagem num papel de leitura com acesso a `bm.stg_card`, sem coluna de pessoa):** recebe a lista da Q-3a e devolve só contagens. Usa a mesma última versão da staging do B1 (`sqlUltimaVersaoDoCard`, `gravacao.ts:24-26`):
    ```sql
    SELECT (r.nome = 'Projeto') AS tipo_projeto, (c.quadro_id = '35') AS no_35, count(*) AS n
    FROM bm.dim_card c
    LEFT JOIN LATERAL (SELECT payload ->> 'type_id' AS type_id FROM bm.stg_card
                       WHERE id_origem = c.card_id ORDER BY stg_sk DESC LIMIT 1) s ON true
    LEFT JOIN bm.ref_tipo_card r ON r.tipo_id = s.type_id AND r.vigente_ate IS NULL
    WHERE c.card_id = ANY($1::text[])   -- lista de cardId da Q-3a
    GROUP BY 1, 2;
    ```
    A linha `tipo_projeto = true, no_35 = true` é o **n previsto do E1 depois do C1** (os que sobram); as outras são os que saem. Se o previsto ficar abaixo de 20, o aviso ao dono diz: o E1 e a referência P85 do E9 deixam de publicar estatística; a contagem do E9 e o E5 não mudam por isso.
  - **Q-3c (DevOps, mesma consulta sem a lista):** troca o `WHERE` por `WHERE c.granularidade = 'projeto'`. Dá o total de cards projeto que sobram e saem, sem janela. Serve ao risco das frentes penduradas e ao primeiro item do oráculo.
- **Q-3, resultado (rodada pelo dono no pod, informada no brief da E6.352 em 2026-11-27):**

  | Consulta | `tipo_projeto` | `no_35` | n | Leitura |
  |---|---|---|---|---|
  | Q-3b (lista da amostra do E1) | true | true | 52 | n previsto do E1 depois do C1 = 52; nenhuma outra linha, nenhum card sai |
  | Q-3c (todos os cards projeto) | true | true | 461 | 461 cards projeto ficam; nenhuma outra linha, nenhum sai |

  Consequência: o E1 continua acima de 20 (52) e publica; a referência P85 do E9 também. Não há frente nem story pendurada em card que deixa de ser projeto. O aviso ao dono antes da promoção é só este: a regra entra, a marca de critério aparece nos cartões do `afeta` e nenhum número muda na implantação. A conferência de que o `referenciaP85` do E9 dá o mesmo n no mesmo dia não veio no brief; continua no oráculo do QA.
- Oráculo do QA na homolog:
  - número de cards `granularidade = 'projeto'` depois do C1 igual à linha `tipo_projeto = true, no_35 = true` da Q-3c (461, mais os cards projeto que a coleta tiver trazido entre a Q-3c e o QA; se houver diferença, a Q-3c rodada de novo no dia do QA dá o valor esperado e não pode ter outra linha);
  - Q-3b aplicada à lista de `pontos[].cardId` do `GET /metricas/E1` (`12s`) depois do C1: só a linha `tipo_projeto = true, no_35 = true`, nenhum card que sai. Se a Q-3a e esse GET forem do mesmo dia, o n depois é 52; em dias diferentes a janela andou, e vale só a primeira condição;
  - `referenciaP85` do E9 com o mesmo n do E1 no mesmo dia;
  - nenhuma versão antiga apagada nem alterada em `dim_card_versao`. O `vigente_de` da versão nova é a coleta anterior mais 1 ms (`projetor.ts:291-293`), não o dia da implantação: o QA **não** lê esse campo como a data do critério. A data T2.6 é a da `VersaoCriterio` do C2;
  - marca de critério datada nos cartões do `afeta`, com a data da `VersaoCriterio`;
  - números das stories (O1 a O27, T1 a T6) inalterados.

## 5. Riscos

| Risco | Efeito | Mitigação |
|---|---|---|
| E1 abaixo de 20 concluídos na janela depois do corte | O E1 e a referência P85 do E9 deixam de publicar estatística; a contagem do E9 e o E5 (vazão de frentes) não mudam por isso | **Não se concretiza na implantação:** Q-3b = 52 ficam, 0 saem. Pode voltar só se a vazão de projetos cair, pela regra dos 20 itens, como antes do C1. |
| Frentes de coordenador penduradas em Épico do 35 | T7, T9 e E5 perdem a ligação com projeto | **Hoje são zero:** pela Q-3c nenhum card projeto é de outro tipo. Vale para card de outro tipo que entrar no 35 depois; se o dono quiser religar, é configuração no BusinessMap (WS1), não código. |
| Projeto movido para fora do quadro 35 | Deixa de ser projeto desde a próxima projeção, inclusive no passado | Igual ao K-668: a regra diz "está". O critério data a mudança. "Esteve" seria decisão nova. |
| Nível do evento e quadro atual divergem | Card Projeto no 35 cujo último evento foi em outro quadro fica sem nível | Caso de borda, já existe hoje. A Q-3 mostra se acontece; o teste do normalizador cobre os dois quadros. |
| Tipo renomeado no BusinessMap | Ninguém é projeto | O aviso de tipo ausente sai na projeção e na coleta do apontamento. A nota é contada em `ctl_coleta_contagem`. |
| Ler `dim_card_raiz` direto (alternativa recusada) | Exigiria GRANT novo para o `dspd_api`, com gatilho de segurança, e ligaria o FL3 à cadência da coleta do apontamento | Recusada: o predicado no normalizador dá o mesmo efeito sem GRANT. |

## Segurança, observabilidade, testabilidade
- Sem dado de pessoa novo, sem GRANT, sem esquema. O `type_id` já está na staging que o projetor lê, e `ref_tipo_card.nome` não é dado de pessoa. Sem gatilho de segurança no C1. O C2 só tem gatilho se subir a versão dos pacotes.
- A projeção conta `projeto_outro_tipo` e `tipo_projeto_ausente` em `ctl_coleta_contagem` (só números). O aviso de tipo ausente sai em log estruturado, sem id nem título.
- O predicado é uma expressão pura no normalizador, testável sem banco. A biblioteca não muda de cálculo.

## 6. Achados do review E18.437 (`docs/reviews/113-k731-projeto-estrategico.md`)

| Achado | Onde foi tratado | Estado |
|---|---|---|
| A1 (bloqueante) Q-3 sem a janela do E1 | Seção 4: Q-3a dá a amostra pela própria biblioteca (`GET /metricas/E1`, `12s`) e a Q-3b conta só essa lista; o resultado (52) está registrado | fechado |
| A2 Alcance do aviso dos 20 itens | Seção 2 e riscos: cai só o E1 e a referência P85 do E9; a contagem do E9 e o E5 não | fechado |
| A3 Ordem com o K-695 e versão dos pacotes | Seção C2 e "Ordem e dependências": K-695 e B1 já na develop `b1ce795ec`; subir ou não os pacotes é decisão do `node-backend` no head do C2, escrita no PR | fechado no desenho; a escolha da versão é executada no C2 |
| A4 `vigente_de` não é a data do critério | Seção 3 e oráculo do QA | fechado |

Nenhum achado fica pendente. O parecer do review era "reprovado só por A1"; o `tech-lead` confirma o fechamento do A1 numa nova rodada de review, que não é desta etapa.
