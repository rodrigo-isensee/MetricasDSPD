# Pedido 118: varredura de sentido em todos os cartões, com o dado real da homolog

- **Modo:** verificar (sem mudar código; correções e perguntas ao dono viram cartões)
- **Objetivo:** para cada cartão de todos os painéis, listar cada agrupamento (projeto, tipo, equipe, setor, sistema, área, prioridade, classe, etapa e outros), a definição que o código usa hoje e o que o dado real da homolog mostra (quantos grupos, os 10 maiores, quanto vai para Outros ou Sem), marcando o que parece implausível ou depende de definição do dono.
- **Clareza:** 3 confirmado; 1 técnico; 0 suposição; 0 perguntas

## Escopo
- E1. Inventário de agrupamentos por cartão, com a definição que o código usa (de onde vem, que filtro aplica) · `confirmado`
- E2. O que o dado real da homolog mostra em cada agrupamento (contagem de grupos, top 10, porcentagem em Outros e Sem) · `confirmado`
- E3. Marcar o implausível e trazer as definições que faltam como perguntas ao dono, uma por vez, com recomendação · `confirmado`
- E4. A leitura do dado real é só pela API da homolog (só GET), sem .env nem banco direto pelos agentes · `técnico`
- E5. Teste exploratório de uso real na homolog pelo QA, caçando bugs (filtros, combinações, Como ler, tabela, navegação, tela pequena, URL filtrada); cada bug vira cartão com passos e evidência · `confirmado`

## Fora do escopo
- Corrigir nesta etapa (as correções viram cartões).
- Dado de pessoa: nenhuma visão por pessoa; nomes de pessoas nunca entram no relatório.

## Critério de pronto
- Um relatório por painel em docs/qa/118-<painel>.md com a tabela por cartão e agrupamento, e a lista de perguntas ao dono.

## Etapas
- E1.1 (software-architect): inventário dos agrupamentos por cartão a partir do código, com a definição de cada um, e um roteiro só de leitura da API da homolog (lista de URLs GET por cartão e o que conferir) para o assistente rodar.
- E2.1 (agile-coach): simulação de uso pelos públicos reais (gerente, coordenador de time, diretoria): perguntas típicas por painel e o roteiro de telas e números que o assistente captura na homolog.
- E2.2 (agile-coach): avaliação da simulação de uso pelos públicos reais com as capturas do assistente, e triagem das 14 perguntas da simulação e da varredura com o teste de bloqueante.
- E3.1 (qa-engineer): cartas de teste exploratório por sessão (Operacional e Tático primeiro, depois Sustentação e Apontamento) para o assistente executar na homolog, e depois a triagem do que ele viu em defeitos com passos e evidência.
- E3.2 (qa-engineer): triagem da sessão S1 (Operacional) do exploratório em defeitos com passos e evidência, perguntas ao dono separadas.
- E3.3 (qa-engineer): triagem da sessão S2 (Tático) do exploratório em defeitos com passos e evidência, perguntas ao dono separadas.
- E3.4 (qa-engineer): triagem da sessão S3 (Sustentação) do exploratório em defeitos com passos e evidência, perguntas ao dono separadas.
- E3.5 (qa-engineer): triagem da sessão S4 (Apontamento) do exploratório em defeitos com passos e evidência, perguntas ao dono separadas.
- E4.1 (node-backend): K-670, ligar a leitura de pessoas_por_time no servidor para o limite do O1 (SUS-7).
- E4.2 (software-architect): K-671, desenho curto do recorte de frente e projeto pelos filtros de equipe e setor no T7, T9 e EI_FL2 (SUS-8), com o que for decisão do dono separado como pergunta.
- E4.3 (node-backend): K-621 e K-670 juntos: view agregada de contagem de pessoas por time (sem coluna de pessoa) com GRANT ao dspd_api e migração, e a ligação de pessoasPorTime no carregarBM.
- E4.4 (tech-lead): code review do K-621 e K-670 no head 00200ff9d.
- E4.5 (qa-engineer): QA do K-621 e K-670 no head 00200ff9d.
- E4.6 (security-engineer): parecer de segurança do K-621 e K-670 (view nova com GRANT ao dspd_api, migração 0051).
- E5.1 (node-backend): K-679, diagnóstico das entregas em lote no O4 e no O18 (semanas de 959 e 2.057 itens; novembro 2.166 contra 350 em outubro), sem mudar código.
- E5.2 (node-backend): K-679, reavaliar o diagnóstico com as contagens reais (picos isolados em 16/11, 18/11, 24/11, 24/08 e 10/08), em especial a hipótese H3 (coletor gravando a hora da coleta como início de transição).
- E5.3 (react-frontend): K-680, campos De e Até com nome acessível e foco mantido ao remover chip de filtro.
- E5.4 (node-backend): K-695, T7 deixa de contar Sem projeto como projeto.
- E5.5 (tech-lead): code review do K-695 no head bc1d68c86.
- E5.6 (qa-engineer): QA do K-695 no head bc1d68c86.
- E5.7 (security-engineer): segurança do K-695 (versão dos pacotes).
- E5.8 (tech-lead): code review do K-680 no head 641e622.
- E5.9 (qa-engineer): QA do K-680 no head 641e622, com vermelho antes do verde do teste de foco.
- E5.10 (ux-designer): revisão de UX do K-680 no head 641e622 (só leitura).
- E5.11 (react-frontend): K-684, histograma do O3 com o prazo seguro na faixa certa.
- E5.12 (node-backend): K-696, diagnóstico das três contagens de frentes concluídas (T7 170, E5 159, EI-FL2 140), sem mudar código.
- E5.13 (react-frontend): volta única do K-680 pelo QA E5.9 (testes do último e do meio chip, mobile e teclado), review E5.8 e UX E5.10.
- E5.14 (node-backend): K-705, diagnóstico do EI-SUST com tempo do time de 0,01 h e 100% fora da nossa gestão, sem mudar código.
- E4.11 (node-backend): K-621/K-670, snapshot de esquema com as 2 colunas da view nova (catalogo.pg vermelho no lote do assistente).
- E5.15 (tech-lead): revalida o review do K-680 pela volta E5.13 (a63de8f).
- E5.16 (qa-engineer): revalida o QA do K-680 pela volta E5.13 (a63de8f).
- E5.17 (tech-lead): code review do K-684 no head 82bd8b6.
- E5.18 (qa-engineer): QA do K-684 no head 82bd8b6.
- E5.19 (ux-designer): revisão de UX do K-684 no head 82bd8b6 (só leitura).
- E5.20 (react-frontend): volta única do K-684 pelo review E5.17: tirar faixaDoValor; o rótulo do percentil ganha uma casa decimal quando o arredondado cairia em outra faixa (decisão do time).
- E5.23 (node-backend): K-679 lotes A e D: data de entrega é a primeira entrada na entrega (decisão do dono P-K679-1 = 1a), inclusive o caso H6, com versão de critério datada e teste de regressão.
- E5.24 (react-frontend): volta do K-684 pelo A4 do review E5.21 (casas até o número caber na faixa).
- E5.25 (tech-lead): code review do K-679 lotes A e D no head 65d611575.
- E5.26 (qa-engineer): QA do K-679 lotes A e D no head 65d611575.
- E5.27 (security-engineer): segurança do K-679 (versão dos pacotes).
- E5.30 (node-backend): K-738 lote L1 do desenho 118-k671: T7, T9 e EI-FL2 deixam de aplicar os filtros de equipe e setor (decisão do dono P-K671-1 = 1a), tabela de aplicabilidade e versão de critério datada.
- E5.31 (node-backend): volta única do K-679 pelo review E5.25 (A1 só voltar a trabalho reabre a entrega; A2 O11 e T6 no afeta) e pelo QA E5.26 (A1).
- E5.32 (tech-lead): revalida o review do K-679 pela volta E5.31 (df41ea515).
- E5.33 (qa-engineer): revalida o QA do K-679 pela volta E5.31 (df41ea515).
- E5.34 (node-backend): K-728, O4 conta Bug interno com os mesmos tipos do O3 (decisão do dono P-S1-2).
- E5.35 (software-architect): desenho curto do K-705, EI-SUST em três partes (decisão do dono P-705-1 = 1a).
- E5.36 (tech-lead): code review do K-738 no head 7853213e7.
- E5.37 (qa-engineer): QA do K-738 no head 7853213e7.
- E5.38 (security-engineer): segurança do K-738 (versão dos pacotes).
- E5.39 (node-backend): K-679, 2 erros de lint no-unsafe-return no teste do marco-zero que barraram o push.
- E6.1 (react-frontend): grupo FA, textos do Operacional: K-727 (P-S1-1), K-682, K-692 e K-683.
- E5.40 (node-backend): K-679, deixar a worktree com dependências completas para o lint do pre-push passar (scripts/lint-alterados.sh dá 33 erros de tipo não resolvido).
- E5.41 (node-backend): volta do K-738 pelo review E5.36 (A1 teste do web setor-aplicaveis) e QA E5.37 (A1 sistema provado no cálculo).
- E6.5 (node-backend): grupo BA, back da Sustentação: K-706 linha Sem nível no S4 (P-S3-1) e K-712 sistema inativo junto (P-S3-2).
- E6.6 (react-frontend): grupo FE, front da Sustentação: K-717, K-709, K-710, K-715 e K-716.
- E6.7 (tech-lead): code review do grupo FA no head 4644633.
- E6.8 (qa-engineer): QA do grupo FA no head 4644633.
- E6.9 (ux-designer): revisão de UX do grupo FA no head 4644633 (só leitura).
- E6.10 (node-backend): K-747, diagnóstico da base do O15 com filtro (parece devolver a do O18), sem mudar código.
- E6.11 (react-frontend): volta única do grupo FA pelo review E6.7, QA E6.8 e UX E6.9.
- E6.12 (react-frontend): grupo FF, front do Apontamento: K-730 (P-S4-1), K-721, K-723, K-724, K-725 e K-726.
- E6.13 (react-frontend): K-747 no front, diagnóstico de onde o cabeçalho do O15 pode mostrar a base do O18, sem mudar código.
- E6.14 (tech-lead): revalida o review do grupo FA pela volta E6.11 (500ba25).
- E6.15 (qa-engineer): revalida o QA do grupo FA pela volta E6.11 (500ba25).
- E6.16b (react-frontend): grupo FA, lint e formato do review E6.14 (A4 e A5).
- E6.19 (tech-lead): code review do grupo FE no head 42ee92e.
- E6.20 (qa-engineer): QA do grupo FE no head 42ee92e.
- E6.21 (ux-designer): revisão de UX do grupo FE no head 42ee92e (só leitura).
- E6.22 (tech-lead): revalida o review do K-738 pela volta E5.41 (b966d70ea).
- E6.23 (tech-lead): revalida o review do grupo FA pela volta E6.16b (5d69e5a), A4 e A5.
- E6.24 (node-backend): volta do grupo BA pelo QA E6.17 (A1 testes do O17 e do O8 no complementares.test.ts) e recomendados do review E6.16.
- E6.25 (react-frontend): volta única do grupo FE pelo review E6.19, QA E6.20 e UX E6.21.
- E6.26 (tech-lead): revalida o review do grupo BA pela volta E6.24 (ddd1590ae).
- E6.27 (qa-engineer): revalida o QA do grupo BA pela volta E6.24 (ddd1590ae).
- E6.28 (tech-lead): code review do grupo FF no head 3569f8b.
- E6.29 (qa-engineer): QA do grupo FF no head 3569f8b.
- E6.30 (ux-designer): revisão de UX do grupo FF no head 3569f8b (só leitura).
- E6.31 (tech-lead): revalida o review do grupo FE pela volta E6.25 (16dec42).
- E6.32 (qa-engineer): revalida o QA do grupo FE pela volta E6.25 (16dec42).
- E6.33 (react-frontend): grupo FD, textos do Tático e do Estratégico: K-729 (P-S2-1), K-697, K-698, K-703, K-675 e K-736.
- E6.34 (react-frontend): grupo FB, filtros e navegação: K-681, K-687, K-691 e K-689.
- E6.35 (node-backend): grupo BD, diagnóstico da Sustentação no back: K-707, K-708, K-711, K-713 e K-733, sem mudar código.
- E4.12 (node-backend): K-621/K-670 junta a develop com o K-274 B2 (0051), tira o 51 dos reservados e liga o piso de 2 pessoas (K-737, decisão do dono P-K621-1 = 1a).
- E6.36 (node-backend): K-711, o servidor entrega a extensão da reincidência também ao S12 (diagnóstico do grupo BD).
- E6.37 (react-frontend): retomada do grupo FD: conferir e commitar K-697, K-698, K-703, K-675 e K-736, que ficaram no disco sem commit.
- E4.13 (tech-lead): revalida o review do K-621/K-670 pela E4.12 (de2565690).
- E4.14 (qa-engineer): revalida o QA do K-621/K-670 pela E4.12.
- E4.15 (security-engineer): revalida a segurança do K-621/K-670 pela E4.12 (piso e aviso com nome de time).
- E6.38 (tech-lead): code review do grupo FD no head atual da branch.
- E6.39 (qa-engineer): QA do grupo FD no head atual da branch.
- E6.40 (ux-designer): revisão de UX do grupo FD (só leitura).
- E4.16 (node-backend): volta única do K-621/K-670 pelo review E4.13 (A8 texto da marca T2.6 com o piso) e pela segurança E4.15 (A3 time com 0 pessoas também sem limite e com aviso).
- E6.41 (react-frontend): volta única do grupo FF pelo review E6.28, QA E6.29 e UX E6.30.
- E6.42 (node-backend): K-711, versão de critério datada (T2.6) para o S12 que passa a publicar reincidência.
- E6.43 (tech-lead): revalidação do review do grupo FF depois da volta E6.41.
- E6.44 (qa-engineer): revalidação do QA do grupo FF depois da volta E6.41.
- E6.45 (ux-designer): revalidação da UX do grupo FF depois da volta E6.41.
- E4.17 (tech-lead): revalidação do review do K-621/K-670 depois da volta E4.16.
- E4.18 (security-engineer): revalidação da segurança do K-621/K-670 depois da volta E4.16.
- E6.46 (agile-coach): triagem do quadro inteiro e plano de ondas para a ordem do dono de 26/11 20:49 (coloque tudo).
- E6.47 (tech-lead): review do grupo FB.
- E6.48 (qa-engineer): QA do grupo FB.
- E6.49 (ux-designer): revisão de UX do grupo FB.
- E6.50 (agile-coach): perguntas ao dono dos itens 5 a 13 da seção 3 do plano do backlog, no formato do projeto.
- E6.51 (react-frontend): volta única do grupo FD pelo QA E6.39 e pelo review E6.38.
- E6.52 (software-architect): K-471, avaliar a coluna Comprometido do quadro 79 com tipo execução antes de ligar o E6 com dado real.
- E6.53 (tech-lead): revalida o review do grupo FD depois da volta E6.51.
- E6.54 (qa-engineer): revalida o QA do grupo FD depois da volta E6.51.
- E6.16 (tech-lead): code review do BA (K-706 e K-712) no head 81733699f.
- E6.17 (qa-engineer): QA do BA (K-706 e K-712) no head 81733699f.
- E6.18 (security-engineer): segurança do BA (K-706 e K-712) (versão dos pacotes).
- E6.2 (tech-lead): code review do K-728 no head 6f3aae1f5.
- E6.3 (qa-engineer): QA do K-728 no head 6f3aae1f5.
- E6.4 (security-engineer): segurança do K-728 (versão dos pacotes).
- E5.28 (tech-lead): revalida o review do K-684 pela volta E5.24 (a80de3b).
- E5.29 (qa-engineer): revalida o QA do K-684 pela volta E5.24 (a80de3b).
- E5.21 (tech-lead): revalida o review do K-684 pela volta E5.20 (1f68481).
- E5.22 (qa-engineer): revalida o QA do K-684 pela volta E5.20 (1f68481).
- E4.7 (node-backend): volta única do K-621 e K-670 pelo review E4.4, QA E4.5 e segurança E4.6.
- E4.8 (tech-lead): revalida o review do K-621/K-670 pela volta E4.7 (dfcc29f12).
- E4.9 (qa-engineer): revalida o QA do K-621/K-670 pela volta E4.7.
- E4.10 (security-engineer): revalida a segurança do K-621/K-670 pela volta E4.7.

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-26 13:41): Dono 26/11 ~13:45 via assistente, depois do erro do AP-PROJETO; cartão K-669; inclui passo novo conferência de sentido com dado real na retrospectiva → "Sim, peca - varredura de sentido em todos os cartoes, com o dado real da homolog" · cartão: E1
ORDEM DO DONO (2026-11-26 13:46): Dono 26/11 ~13:50 via assistente; junta ao K-669 como etapa E2 (simulação de uso por público: gerente, coordenador, diretoria) → "eu quero que o agile coach do time tente simular o uso e ver o que faz sentido ou nao" · cartão: E1
DECISÃO DO DONO (2026-11-26 14:11): dono 26/11 ~14:20 via assistente: o QA faz teste exploratório de uso real na homolog (prioridade Operacional e Tático); os agentes escrevem as cartas de teste e o assistente executa no navegador, só leitura, sem nome de pessoa; cada bug vira cartão com passos e evidência → "peca pro qa tambem usar o sistema buscando bugs" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 14:14): dono 26/11 ~14:35 via assistente: Sustentação, Apontamento e depois Estratégico e Visão geral da simulação e da varredura rodam depois do exploratório do QA (Operacional e Tático primeiro) → "Sim, depois do QA" · atributos: confere=seguro; forge=0.47.18
PERGUNTA AO DONO (2026-11-26 14:56): tipo=afrouxa-regra → "P-K671-1: nos cartões de frente e projeto do Tático (fluxo de frentes, carteira de projetos e espera invisível), que não têm equipe, os filtros de equipe e setor 1a) deixam de atuar, com aviso na tela, como já faz o Estratégico (recomendado); 1b) passam a valer pela equipe das stories de cada frente"
PERGUNTA AO DONO (2026-11-26 15:09): tipo=afrouxa-regra → "P-K621-1: com um time só no filtro, o limite de 2 por pessoa deixa deduzir quantas pessoas apontaram horas; num time de 1 pessoa, isso mostra quem apontou. 1a) time com menos de 2 pessoas fica sem limite calculado, com aviso (recomendado, protege a pessoa); 1b) mantém a regra 12a/20a como está, para todo time"
PERGUNTA AO DONO (2026-11-26 15:11): tipo=duas-leituras → "P-S1-1: o limite que o O2 (itens parados) usa para marcar item envelhecido é 1a) o P85 do tempo de ciclo (recomendado pela triagem) ou 1b) o P95"
PERGUNTA AO DONO (2026-11-26 15:11): tipo=duas-leituras → "P-S1-2: o Bug interno conta na vazão do O4 (entregas por semana)? 1a) sim, é trabalho entregue pelo time (recomendado pela triagem); 1b) não, fica fora da vazão"
PERGUNTA AO DONO (2026-11-26 15:25): tipo=duas-leituras → "P-K679-1: quando um cartão já entregue é movido depois (para outra coluna de entrega ou para uma coluna sem papel), a data de entrega 1a) fica no dia em que ele entrou pela primeira vez na entrega, e só muda se voltou a trabalho e foi entregue de novo (recomendado); 1b) fica como hoje, no último movimento, com aviso quando houver fechamento em lote"
PERGUNTA AO DONO (2026-11-26 15:31): tipo=duas-leituras → "P-S2-1: na Visão geral, escopo crescido conta 1a) todo projeto que ganhou trabalho sem frente original (6 de 17; recomendado pela triagem) ou 1b) só o projeto com percentual calculável (1 de 17)"
PERGUNTA AO DONO (2026-11-26 16:03): tipo=duas-leituras → "P-S3-2: um sistema marcado (inativo) e a versão ativa com o mesmo nome 1a) são sistemas diferentes e ficam separados; 1b) são um sistema só e somam numa barra (recomendado pela triagem)"
PERGUNTA AO DONO (2026-11-26 16:04): tipo=duas-leituras → "P-S3-1: no S4 da Sustentação só 5 de 19 chamados P1 e 35 de 265 P4 caem num nível (N1, N2, N3 ou Fornecedor), por uma regra do código, não confirmada. 1a) manter a regra, mostrar a linha Sem nível com o número e explicar no Como ler (recomendado, reversível); 1b) você ou a Sustentação informam a tabela etapa para nível, e os números mudam com marca de data"
PERGUNTA AO DONO (2026-11-26 16:12): tipo=contradicao → "P-705-1: na espera invisível da Sustentação, a fila inicial do chamado (Novo, Em triagem, Aguardando Atribuição) hoje conta como espera e no S1 conta como tempo do time. 1a) separar em três partes, fila inicial, tempo do time e espera do solicitante, sem um índice único de fora da gestão (recomendado); 1b) tratar como tempo do time, igual ao S1"
PERGUNTA AO DONO (2026-11-26 16:23): tipo=afrouxa-regra → "P-S4-1: no Apontamento, quando o filtro deixa só 1 ou 2 pessoas, as 4 tabelas por pessoa mostram o nome e as horas de quem ficou. 1a) esconder as tabelas por pessoa nesse caso, com aviso de que o recorte é pequeno demais (protege a pessoa); 1b) manter e acrescentar uma frase no cabeçalho (recomendado pela triagem)"
DECISÃO DO DONO (2026-11-26 16:24): P-S1-1, dono 26/11 via assistente (lista de decisões pendentes): o alerta e a meta do O2 ficam no P95; o Como ler passa a dizer que o P85 é o prazo seguro, só de referência, e que a leitura começa pelo P95. Só texto, nenhum número muda → "1a" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:25): P-S1-2, dono 26/11 via assistente (opção 2a da lista dele, igual à 1a registrada aqui): muda a vazão e a mediana do O4 (versão de critério datada, T2.6) → "2a: o O4 ganha Bug interno, com os mesmos tipos do O3" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:25): P-S2-1, dono 26/11 via assistente: escopo crescido conta como hoje (6 de 17); a frase passa a dizer 6 de 17 projetos com frentes adicionadas depois do início, e o T9 usa o mesmo critério e a mesma palavra. Só texto e Como ler → "1a" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:25): P-S3-1, dono 26/11 via assistente: o S4 mantém a regra atual de etapa para nível, mostra a linha Sem nível com o número e o Como ler explica como a etapa vira nível e que é regra do sistema; os níveis publicados não mudam (fecha o K-706) → "1a" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:26): P-S3-2, dono 26/11 via assistente (opção 2a da lista dele, igual à 1b registrada aqui): sistema inativo e ativo do mesmo nome somam numa barra; destaque e top 10 mudam, com versão de critério datada (T2.6); fecha o K-712 → "2a: juntam-se numa linha só, pelo nome sem o (inativo)" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:27): P-S4-1, dono 26/11 via assistente (opção 1a da lista dele, igual à 1b registrada aqui): só texto, nenhum número muda; a ordenação por Total de horas e as tabelas por pessoa continuam (exceção da ADR 0020) → "1a: manter o recorte como está e, com 3 pessoas ou menos, o cabeçalho diz que o que se vê é o apontamento delas, não esforço nem meta" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:43): P-K671-1, dono 26/11 via assistente: nos cartões de frente e projeto do Tático (T7, T9, EI-FL2) os filtros de equipe e setor deixam de atuar, com aviso não afetado por equipe, como o Estratégico já faz; afrouxa a tabela 2.2 da UX com ciência do dono → "1a" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:43): P-K621-1, dono 26/11 via assistente: time com menos de 2 pessoas fica sem limite calculado, com aviso na tela, para proteger a pessoa (liga o piso PISO_PESSOAS_POR_TIME = 2 do K-621) → "1a" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:45): P-K679-1, dono 26/11 via assistente: a data de entrega é a primeira entrada na entrega; só muda se o cartão voltou a trabalho e foi entregue de novo; O4, O18 e Tático mudam, com versão de critério datada (T2.6). Conserto do K-679 (lotes A a D do diagnóstico, com a H6) → "1a" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:45): P-705-1, dono 26/11 via assistente: o EI-SUST separa em três partes, fila inicial, tempo do time e espera do solicitante, sem índice único de fora da gestão; muda o cartão, com versão de critério datada (T2.6). Conserto do K-705 → "1a" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:47): P-118-C, dono 26/11 via assistente: um só concluído em todo o Estratégico, o do E1 (data em que o projeto passou a entregue); o E4 passa a usá-lo; muda E4 e EI-FL3 com versão de critério datada; o lote só depois do diagnóstico (liga ao K-679 e ao K-731) → "1a" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:48): P-118-D, dono 26/11 via assistente: o E5 mostra a previsão do portfólio (54 frentes restantes, quando terminam) e não publica data por projeto enquanto não houver como dividir a vazão; some o 1 semana por projeto (versão de critério datada) → "4a: o E5 mostra a previsão do portfólio e não publica data por projeto" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:48): P-118-A, dono 26/11 via assistente: o completo do Apontamento mede só o texto; card sem iniciativa sai do denominador e vira linha própria (sem iniciativa, 86%); o Como ler fica; 6% passa a cerca de 46% (versão de critério datada; liga ao K-668, que deixa iniciativa NULL nas horas fora de projeto) → "1a" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 16:51): P-118-B, dono 26/11 via assistente: capacidade e utilização ficam só no consolidado e no recorte por setor, onde a pessoa conta uma vez; sai a utilização por equipe (capacidade contada em dobro); liga ao K-600 (modo setor e equipe) → "2a: por equipe a tela mostra só horas apontadas" · atributos: confere=seguro; forge=0.47.18
PERGUNTA AO DONO (2026-11-26 17:56): tipo=duas-leituras → "P-705-5: na espera invisível da Sustentação, a parte espera do solicitante 1a) inclui também fornecedor, terceiros e janela de mudança, que estão na mesma lista de etapas de espera (recomendado); 1b) só o solicitante, e os outros viram uma quarta parte"
DECISÃO DO DONO (2026-11-26 18:02): ORDEM DO DONO 26/11 via assistente: colocar em desenvolvimento todas as correções do exploratório (N1 a N39) e da simulação 118, não só as que têm branch, em paralelo pelos autores, por severidade; o assistente leva cada uma a lote quando aprovada → "coloque para fazer" · atributos: confere=seguro; forge=0.47.18
PERGUNTA AO DONO (2026-11-26 18:08): tipo=duas-leituras → "P-K728-1: com o Bug interno contando no O4 (sua decisão), a previsão do O11 e o T6 calculam a vazão sem Bug interno, e a mediana deixa de bater com a do O4. 1a) O11 e T6 também passam a contar Bug interno, com data marcada (recomendado, tudo coerente); 1b) ficam como estão, com uma nota explicando a diferença"
PERGUNTA AO DONO (2026-11-26 19:52): tipo=duas-leituras → "P-BD-2: no S11, as avaliações que viraram Registro de Problema saem hoje de todos os chamados fechados avaliados (115), mas o cartão fala de P1, P2 e encerrados por contorno (84). 1a) a conversão passa a olhar só P1, P2 e contorno, a mesma base do cabeçalho, com data marcada (recomendado); 1b) mantém todos os avaliados e o cartão passa a dizer isso, mostrando as duas bases"
DECISÃO DO DONO (2026-11-26 21:20): P-705-5, dono 26/11 21:20 via assistente: EI-SUST, a parte espera do solicitante inclui fornecedor, terceiros e janela de mudança. Destrava os lotes do K-705. → "1a. Fornecedor, terceiros e janela de mudanca entram na espera do solicitante (tudo que nao e o time)." · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 21:20): P-K728-1, dono 26/11 21:20 via assistente: O11 e T6 contam Bug interno na vazão, com versão de critério datada (T2.6), coerente com o O4 do K-728. → "1a. O11 e T6 tambem passam a contar o Bug interno, com data marcada." · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 21:21): P-BD-2, dono 26/11 21:21 via assistente: S11 (K-713), conversão em Registro de Problema só sobre P1, P2 e contorno, com versão de critério datada (T2.6). → "1a. A conversao do S11 passa a olhar so P1, P2 e contorno, a mesma base do cabecalho (84), com data marcada." · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 22:05): K-750, dono 26/11 22:04 via assistente: a decisão 7a do T4 vale também para o O7. → "1a. Igual ao T4: a meta do O7 vale para os meses mostrados e o texto deixa de falar em trimestre." · atributos: confere=seguro; forge=0.47.18

## Histórico
- 2026-11-26 13:42: pedido aberto pela ordem do dono; cartão K-669; E1.1 (software-architect) a disparar.
- 2026-11-26 13:43: brief selado docs/briefs/118-varredura-de-sentido-software-architect-1.md af83f68ccb26777bc6c2aefeb0863e0e2b56f2d83d458a5427438cac396d1baf
- 2026-11-26 13:47: brief selado docs/briefs/118-varredura-de-sentido-agile-coach-1.md 55f9d0e020d80630034fba1b9e045f1470865164ab09b92ff687d53051421c1a
- 2026-11-26 13:50: E2.1 roteiro da simulação de uso entregue (docs/agile/118-simulacao-roteiro.md): 8 painéis, 5 a 10 perguntas cada por público (gerente, coordenador, diretoria), cartão esperado e roteiro de captura do assistente, sem nome de pessoa. Captura pedida ao assistente (simulacao-captura). Atenção levantada: AP-CAPACIDADE-PESSOA, AP-QUALIDADE-PESSOA, AP-MATRIZ e AP-DIARIO listam pessoa; conferir contra a regra de não avaliação individual no passo 2.
- 2026-11-26 13:53: E1.1 inventário e roteiro entregues (docs/architecture/118-varredura-de-sentido.md): definição de cada dimensão e de onde vem, cartões dos 8 painéis, URLs GET da homolog com dado real e filtros jq só com contagens e rótulos que não são pessoa. Suspeitos pela leitura: SUS-1 projeto no Apontamento (é o K-668), SUS-2 sistema, área, objetivo e fornecedor nunca preenchidos no BusinessMap, SUS-3 Trabalho de produto como vala comum (tipos com nome real), SUS-4 T3 com Requisição e Incidente em Correção em produção, SUS-5 nível do S4 suposição e Fornecedor sempre 0, SUS-7 limite do O1 não ligado (K-670), SUS-8 filtros zeram T7, T9 e EI_FL2 (K-671), SUS-11 sistema do Acelerato é a categoria inteira. Roteiro enviado ao assistente; perguntas ao dono depois do dado real.
- 2026-11-26 14:00: Captura em partes pelo assistente: conferencia-inicial (base real de hoje, critério 32; SUS-2 confirmado: 0 sistemas no filtro BM; Acelerato 16 equipes no filtro contra 20 no recorte) e apontamento (SUS-1 confirmado: 2.089 de 2.129 projetos e 85,5% das horas sem iniciativa). O cruzamento do QA abre quando chegarem Operacional, Tático e Sustentação.
- 2026-11-26 14:12: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-2.md eee15e3cf66ea470d4a42dd27b4554bb8b471670baea41b7220bc7064936e071
- 2026-11-26 14:12: E3.1 (qa-engineer) disparado: cartas de teste exploratório para o assistente executar. Captura do Tático chegou (SUS-8 confirmado: T7 com equipe ou setor = 0 frentes contra 64 sem filtro) e a simulação do Operacional (O3 P50 1 dia útil contra 43 no O9 para o mesmo tipo e janela; 9 bases diferentes de concluídos na mesma janela).
- 2026-11-26 14:16: E3.1 entregue: cartas de teste exploratório em docs/qa/118-exploratorio.md (S1 Operacional, S2 Tático, S3 Sustentação, S4 Apontamento; transversais de tela pequena, URL filtrada, navegador, teclado e lentidão). Roteiro enviado ao assistente às 14:40.
- 2026-11-26 14:53: brief selado docs/briefs/118-varredura-de-sentido-node-backend-1.md 0b1f32f3cadc923f17337fd1a46be1ed596e209e0c95b3349f535e9cba456106
- 2026-11-26 14:53: brief selado docs/briefs/118-varredura-de-sentido-software-architect-2.md 83c5ce6641909e1bfd4ed7e534460237ae76bb6370ea0ecf9f8ec0ef2a765e46
- 2026-11-26 14:55: brief selado docs/briefs/118-varredura-de-sentido-node-backend-2.md 16b9c713a6aaabdd81dddaa2b846ccb5a1a83960a38e06b5aa61052191e940c3
- 2026-11-26 14:55: E4.1 (K-670) parou certo: a contagem de pessoas por time só sai de tabelas com coluna de pessoa, sem GRANT ao dspd_api. Depende do K-621 (view agregada). E4.3 junta K-621 e K-670 na mesma branch; segurança vira portão obrigatório.
- 2026-11-26 14:56: E4.2 desenho do K-671 entregue (docs/architecture/118-k671-recorte-frente.md): causa em selecionar de comum.ts; opções A ignorar com aviso, B derivar das stories, C esconder (descartada); recomenda A; afrouxa a tabela 2.2 da UX, então vai ao dono (P-K671-1; P2 do filtro de sistema só se 1a). Fila de perguntas: depois da P-K668-FL3. A1: o L1 parte da develop (setor só existe lá).
- 2026-11-26 15:04: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-1.md 82abf388f98954d4d034692f275b3d47006cc7ef692129057ef2872daacf1ca0
- 2026-11-26 15:04: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-3.md e702e27c9858af41055e8934dba980d6058af666867e842374c2ea6f203c02bb
- 2026-11-26 15:04: brief selado docs/briefs/118-varredura-de-sentido-security-engineer-1.md c49ece95be28eab2707deb5da0df1cd6d7451604fb8b4443a502feeb76ee90f0
- 2026-11-26 15:07: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-4.md 37d5ce943f3feb44e3063f9ac61452ba59e9aef1af939697e196fd9623545177
- 2026-11-26 15:07: Exploratório S1 (Operacional) executado pelo assistente: 29 achados; triagem E3.2 do QA disparada. K-621/K-670 enviado (00200ff9); colisão de migração 0051 com o K-274 B2, que vai antes na fila: o K-621 renumera para 0052 depois do merge do B2.
- 2026-11-26 15:08: E4.5 QA do K-621/K-670 reprovado: A1 o catalogo.pg (nenhuma view seleciona coluna de pessoa) vai falhar com a view nova, que lê pessoa_ref para contar; A2 falta .pg com dado real (time do card-pai, pessoa em dois times, excluído, janela de 28 dias, time sem pessoas). Extra: o limite casa pelo nome da equipe. Volta única quando review e segurança saírem.
- 2026-11-26 15:08: DECISÃO DO TIME: migração 0051 fica com o K-274 B2 (antes na fila); o K-621 renumera para 0052 na volta única.
- 2026-11-26 15:09: E4.6 segurança do K-621/K-670 reprovada: view só entrega contagem e nenhum GRANT a tabela com pessoa (ok); A1 bloqueante = o mesmo do QA (catalogo.pg: exceção vira lista fechada de view e coluna permitida); A2 é decisão do dono (P-K621-1, contagem 1 identifica). O parecer do QA tem a linha A2 de Achados fora do formato (corrige na revalidação).
- 2026-11-26 15:11: E3.2 triagem da S1: 29 achados = 19 defeitos em 14 cartões novos (K-679 a K-692; alta: K-679 entregas em lote no O4 e O18, K-680 acessibilidade dos campos De e Até), 8 duplicados de cartões abertos, 2 perguntas ao dono (P-S1-1 limite do O2 P85 ou P95; P-S1-2 Bug interno na vazão do O4). Ampliações: K-658 inclui o O3; K-660 inclui o O12.
- 2026-11-26 15:11: brief selado docs/briefs/118-varredura-de-sentido-node-backend-3.md f51c8ff4b1ad7b77933a27a712a9072b331287dc4c05dc6ff892fe0d35dc2ac6
- 2026-11-26 15:12: brief selado docs/briefs/118-varredura-de-sentido-node-backend-4.md 4a4db9be16f2826f0b1592f2c0c120c3e0d9f683abcf8e737ae7db202fa813cc
- 2026-11-26 15:12: E4.4 review do K-621/K-670 reprovado: A1 catalogo.pg (igual QA e segurança), A2 renumerar para 0052, A3 versão de critério datada do O1 (T2.6). Volta única E4.7 disparada com os três pareceres.
- 2026-11-26 15:15: E5.1 diagnóstico do K-679: O4 e O18 usam a última entrada em coluna de entrega; mover cards em lote entre colunas de entrega re-data a entrega (hipótese H1, encaixa com o O7). O 413 repetido não vem do código (dado de origem). Consultas GET de confirmação pedidas ao assistente. Pergunta ao dono (a primeira entrada, b última só quando voltou a trabalho, c manter e avisar; recomendação b) fica para depois da confirmação com dado.
- 2026-11-26 15:20: brief selado docs/briefs/118-varredura-de-sentido-node-backend-5.md cc915126b54e35f57acf6f28f2e9a6be18a9f40a0b3fbe9c46b8c6830b29fd63
- 2026-11-26 15:20: K-679 consultas do assistente: picos isolados no O18 em 16/11 (266), 18/11 (539) e 24/11 (753), vizinhos de 0 a 94; O4 com 24/08 (2.057) e 10/08 (356); 413 igual em dois tipos vem da API. 18/11 coincide com o início da janela de coleta e 24/11 com versões de critério: E5.2 reavalia, em especial a hipótese do coletor.
- 2026-11-26 15:23: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-5.md b7936a950e27963f245f09fd5828beeb3d4d1af9659c526d09bd67a6800f7d34
- 2026-11-26 15:25: E5.2 K-679: H3 (hora da coleta) descartada pelo código; os dados sustentam movimento em lote na origem (H1 entre colunas de entrega, H5 papel de coluna, H4 tipo trocado em Melhoria) e há H6 nova (card entregue movido para coluna sem papel ganha a data desse movimento). Seção 7.3 com 4 consultas SQL de contagem para o DevOps. Pergunta ao dono registrada (P-K679-1).
- 2026-11-26 15:26: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-2.md d25032d85ee2d367fac458e46dadcc3f277b90c764dbeebd63af358980ee731c
- 2026-11-26 15:26: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-6.md ea28f6a43b67f9e9bf4a37fe350ebae43bbe3bf93d2a5f8022ff7ad99a56b746
- 2026-11-26 15:26: brief selado docs/briefs/118-varredura-de-sentido-security-engineer-2.md 72defc61e16fec84b4932570a9737439ed746a366088b15e8637df7f8b85db08
- 2026-11-26 15:27: E4.7 volta do K-621/K-670 entregue (dfcc29f12): lista fechada de view e coluna no catalogo.pg, migração 0052, critério datado 118:limite-o1-por-pessoa (carga na release), pessoas-por-time.pg novo, janela em America/Sao_Paulo, piso pronto para ligar. Revalidações E4.8 a E4.10 disparadas; .pg pedidos ao assistente.
- 2026-11-26 15:28: E4.9 QA do K-621/K-670 revalidado e aprovado em dfcc29f12, condicionado aos .pg verdes (catalogo e pessoas-por-time). Aguarda review E4.8 e segurança E4.10.
- 2026-11-26 15:31: E3.3 triagem da S2 (Tático): 18 achados = 7 defeitos em 6 cartões novos (K-693 a K-698; alta: K-693 contradição do T4 ligada ao lote do K-679), 9 duplicados com ampliação de 10 cartões abertos, 1 pergunta ao dono (P-S2-1 escopo crescido na Visão geral), 1 misto (T3 contra O3 explicado pelo Bug interno, a confirmar).
- 2026-11-26 15:31: E4.10 segurança do K-621/K-670 revalidada e aprovada em dfcc29f12, condicionada aos .pg verdes; A2 (piso) segue com o dono (P-K621-1). Aguarda review E4.8.
- 2026-11-26 15:34: E4.8 review do K-621/K-670 revalidado e aprovado em dfcc29f12, condicionado aos .pg e ao CI. A6: entra na develop só depois do K-274 B2 (checkOrder). A7: passo bm:criterios-limite-o1 no roteiro de implantação, cartão K-699 ao devops. Aprovado nos três portões com condição; commit e ordem pedidos ao assistente.
- 2026-11-26 15:49: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-1.md 700b78e299e05eeb273e069ca3a07de102a28455b28ff19c20fef5e0a7c2c5e1
- 2026-11-26 15:49: brief selado docs/briefs/118-varredura-de-sentido-node-backend-6.md 1c048a55026ed184fc9201caa8d214b1f7632764e4c5cad36536cec59c52ae25
- 2026-11-26 15:53: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-3.md d2052540a89e2686579f837daa0b3238996aa96a04c478f04476010eeab32cdc
- 2026-11-26 15:53: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-7.md 05cedbf0a66860ac88fa2c031a234c8994a8a8f178d019b8b0536168ce155ace
- 2026-11-26 15:53: brief selado docs/briefs/118-varredura-de-sentido-security-engineer-3.md e9442b59296d86f34fc895fc0850e9c90c9576dc8214cea1bff3332c6fc4be26
- 2026-11-26 15:55: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-4.md 587541e642ed2919c6833d4fb2a56b6198b65bcc5842e7be19f3adbc6b92855f
- 2026-11-26 15:55: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-8.md f783ff4692e185768a811d5338ba753f9eb0da4e71b99e68405b4438b2293c6a
- 2026-11-26 15:55: brief selado docs/briefs/118-varredura-de-sentido-ux-designer-1.md 204f236d8ff74574b5e8c952c94de56c8ed771b341f5a1489172d2b3e64ebe11
- 2026-11-26 15:56: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-9.md 56417541e261b6b5fc361fede235b27bb4bbed77720377d2979a9bb5d04c3ab4
- 2026-11-26 15:56: E5.10 UX do K-680 aprovada sem bloqueante; recomendados A1 teste do último chip e prova de vermelho, A2 anúncio da remoção (aria-live), A3 tirar o aria-label redundante. Exploratório S3 (Sustentação, 26 achados) com triagem E3.4 disparada.
- 2026-11-26 15:57: E5.7 segurança do K-695 aprovada (bc1d68c86), sem achados. Aguarda review E5.5 e QA E5.6.
- 2026-11-26 15:58: E5.6 QA do K-695 aprovado (bc1d68c86), mutante morto; recomendados A1 documentar a regra do T7 em biblioteca-de-calculo.md, A2 guardar os casos de fronteira no teste. Aguarda review E5.5.
- 2026-11-26 15:59: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-2.md 2153c954232293f19df30c0f7ce5b4ab91ee791d9fb32363fe5d7e99e4bf2897
- 2026-11-26 16:00: brief selado docs/briefs/118-varredura-de-sentido-node-backend-7.md 79c10c8f87a7f87048db282ebe9a4d9dc0c622896d2c256b886ec7d70086570f
- 2026-11-26 16:00: E5.5 review do K-695 aprovado (bc1d68c86): mutante do código antigo morre; recomendados A1 fixture com 2º projeto (o filtro invertido sobrevive; igual ao QA A2), A2 corpo do commit no squash. Aprovado nos três portões; lote pedido ao assistente. Recomendados do K-695 viram o cartão K-704.
- 2026-11-26 16:00: E5.8 review do K-680 aprovado (641e622): teste de foco falha antes (provado); recomendados A1 e A2 teste do último chip, A3 recuo de foco depende de seletores da barra. Aguarda QA E5.9.
- 2026-11-26 16:01: E5.9 QA do K-680 reprovado só por testes (código correto): A1 faltam os testes do último e do meio chip (mutante sobrevive), A2 faltam mobile e teclado. Volta única E5.13 com QA, review e UX.
- 2026-11-26 16:01: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-4.md 1ae5e9b04c6a161e0c4ada4e83362bba4175ccdc002005bc5f59a6356ad05ba8
- 2026-11-26 16:03: E3.4 triagem da S3 (Sustentação): 26 achados = 18 defeitos em 12 cartões novos (K-705 a K-716; alta: K-705 EI-SUST com 0,01 h do time e 100% fora, K-706 S4 sem linha Sem nível), 5 duplicados, 3 não são defeito, 2 perguntas ao dono (P-S3-1 etapa vira nível no S4; P-S3-2 sistema inativo e ativo são um só). Grafias ADMISTRAÇÃO e BENEFFÍCIOS são do cadastro do Acelerato.
- 2026-11-26 16:04: E5.12 diagnóstico do K-696: não é defeito de seleção; três definições (T7 dia a dia, E5 só semanas completas por causa da previsão, EI-FL2 só frente com compromisso), mesma data de entrega (erra junto com o K-679). DECISÃO DO TIME: opção A, cada cartão mantém a sua definição e a tela diz qual usa (só texto, reversível, não muda número; não passa no teste de bloqueante para perguntar ao dono). O conserto (texto e campos opcionais) vem depois do K-679.
- 2026-11-26 16:08: brief selado docs/briefs/118-varredura-de-sentido-node-backend-8.md 2c7487b1c1ec7cf09b7cd836c3c7426c3a7880769b268f6653fea8a36f00ffa8
- 2026-11-26 16:09: brief selado docs/briefs/118-varredura-de-sentido-node-backend-9.md 07d3716b251053362d0241cc8a102bd0ef4ffca96eca94a7e3724fe510dd25c4
- 2026-11-26 16:09: K-621/K-670 suíte pg no head dfcc29f12: pessoas-por-time.pg verde; catalogo.pg vermelho só no snapshot de esquema (faltam as 2 colunas da view nova). Volta E4.11 ao autor para atualizar o snapshot; a aprovação condicionada espera esse verde.
- 2026-11-26 16:12: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-5.md c0e704d1ee06789ae5325374b7882aba5d3ac87ea0aac63a79285c2c5d9ec683
- 2026-11-26 16:12: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-10.md 96b9a461db6fd4bae66b427f06598ab22239b7c2369b9d7cb3076563050e3c39
- 2026-11-26 16:12: E5.14 diagnóstico do K-705: o cálculo não erra; causa provável é a suposição P-EI-3 (fila inicial tratada como espera invisível no EI-SUST e como tempo do time no S1), mais pouco uso das etapas Em Atendimento; 5 consultas GET para o assistente. Pergunta ao dono P-705-1 registrada. A frase 100% fora da nossa gestão sai do cartão antes (texto, cartão K-717). K-680 volta E5.13 entregue (a63de8f); revalidações E5.15 e E5.16 disparadas.
- 2026-11-26 16:14: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-6.md 96e8b8085d43376c8b74550762eb60bd848f7c7a0d3390799581a4da4d261f4c
- 2026-11-26 16:14: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-11.md b560d8d1ceeee7877243d71af869313c8d5b949c14fe37fc04e0dbbe8f414767
- 2026-11-26 16:14: brief selado docs/briefs/118-varredura-de-sentido-ux-designer-2.md df5435914e69c9cf27884ff537a31d6340fd61f4da772c85531645f34859a495
- 2026-11-26 16:15: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-12.md 868b5bce54f036accffe1996ac3865ba8c3cba3497810599e682e6acb8c22140
- 2026-11-26 16:15: E5.16 QA do K-680 revalidado e aprovado (a63de8f); aguarda review E5.15. E5.19 UX do K-684 aprovada: conserto no front é paliativo seguro, a causa é do servidor (posiciona pelo valor cru, a tela mostra o arredondado): cartão K-718; recomendados A1 mesmo arredondamento do rótulo, A2 conferir a marca do P95. Exploratório S4 (Apontamento, 15 achados) com triagem E3.5 disparada.
- 2026-11-26 16:18: E5.15 review do K-680 revalidado e aprovado (a63de8f); A3 (recuo de foco depende de seletores da barra) vira cartão K-719. K-680 aprovado nos três portões; lote do front pedido ao assistente.
- 2026-11-26 16:20: Simulação e varredura da Sustentação capturadas (achado mais forte: S3 em 12 semanas diz 113 abertos de 04/09 a 26/11, mas são 179; o mês parcial some e a data fica). Faltam Apontamento, Estratégico e Visão geral; a avaliação do agile-coach e o cruzamento do QA abrem com tudo capturado.
- 2026-11-26 16:23: E3.5 triagem da S4 (Apontamento): 15 achados = 7 defeitos em 7 cartões novos (K-720 a K-726), 5 duplicados ou ampliações (K-668, K-655, K-691, K-666, K-661, K-660, K-599), 2 não são defeito (S4-14: a aba é exceção formal da ADR 0020 e a ordem padrão é alfabética), 1 pergunta ao dono (P-S4-1). Três conferências de bloqueio vão ao QA do 114 (sem barra, posição ou destaque de pessoa; sem faixa de cor na Utilização; dia de mais de 10 h como qualidade do dado).
- 2026-11-26 16:26: Simulação e varredura do Apontamento capturadas (achado mais forte: completos em 6%, e na prática completo é card ligado a iniciativa; sem iniciativa, completo é sempre 0; liga ao K-668).
- 2026-11-26 16:27: E5.18 QA do K-684 aprovado (82bd8b6): o caso 11,6 falha na base, mutante morto; recomendados A1 correção no servidor (já é o K-718), A2 casos de faixa aberta e de P50 e P85 na mesma faixa (vão ao K-718). Aguarda review E5.17.
- 2026-11-26 16:29: E4.11 snapshot de esquema do K-621/K-670 regravado (14584abc7, só as 2 colunas da view nova). Suíte pg do autor com 4 falhas em limpar-seed e migracoes com 3 instâncias simultâneas (provável ruído); suíte única pedida ao assistente.
- 2026-11-26 16:30: E5.17 review do K-684 reprovado: o servidor é coerente (trunca para contar e posicionar); o diff quebra a cauda da faixa 12-14 (52 itens) e recalcula faixa no front. DECISÃO DO TIME: opção 1 do review, só apresentação, nenhum número muda: sem faixaDoValor; o rótulo do percentil mostra uma casa decimal quando o arredondado cairia em outra faixa (11,6 dias úteis em 9-11). Não passa no teste de bloqueante (não muda número nem critério; a opção 3, que mudaria o critério, fica descartada). K-718 fecha: o servidor não erra. Volta única E5.20.
- 2026-11-26 16:30: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-5.md ca64914d094582d6ed951477fcfcf0b132bbed40ed2a6367f8ed8b44acf3e85a
- 2026-11-26 16:39: brief selado docs/briefs/118-varredura-de-sentido-agile-coach-2.md 5fd44b665019ba9df447848d29c908c829699d5182b4fb44dbf31dddb9f70bc7
- 2026-11-26 16:43: E2.2 avaliação da simulação (docs/agile/118-simulacao-avaliacao.md): 15 perguntas triadas = 4 ao dono (P-118-C projeto concluído E1 contra E4; P-118-D previsão do E5 por projeto; P-118-A card sem iniciativa no completo do Apontamento; P-118-B utilização por equipe com capacidade em dobro), 7 decisões do time (SU1, SU5, AP4, ES1, ES3, ES5, ES6, ditas no documento), 3 duplicadas de decisão do dono, 1 de cartão. Cartões novos K-732 a K-736. Pendência: capacidade de 8 h na homolog contra a decisão 46c (8 h 48 min).
- 2026-11-26 16:44: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-7.md 84f705012dd4b864ad098ba2871750b74301ee66eb54f5719722024a2e0bf902
- 2026-11-26 16:44: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-13.md 3e025d73832085d33aa52d39749639457ece6e530738822f03da10c03d2d675c
- 2026-11-26 16:46: brief selado docs/briefs/118-varredura-de-sentido-node-backend-10.md e31737af6416f5011b73dfab3349509074761fa559717c790dd0fd9d62847705
- 2026-11-26 16:50: E5.22 QA do K-684 revalidado e aprovado (1f68481): vermelho na base provado, mutante morto, sem achados. Aguarda review E5.21.
- 2026-11-26 16:53: E5.21 review do K-684 revalidado: A1 a A3 resolvidos, novo A4 bloqueante (P85 com 2 casas: 11,96 em 9-11 vira 12 com uma casa; aumentar as casas até o número caber na faixa, com teste de 11,96). Volta ao autor quando houver memória.
- 2026-11-26 17:35: K-621/K-670: suíte pg verde (456/456) no 14584abc7; pareceres commitados (05ec3264); espera o K-274 B2 na develop. K-679 lotes A e D entregues (65d611575): primeira entrada na entrega, versão de critério com 40 métricas afetadas, 5 testes; docs:check a refazer com node_modules próprio. Portões a disparar.
- 2026-11-26 17:36: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-6.md 56009862e156c610f3b2a66626833636b7f43795f0eeb5acddf36655478d745a
- 2026-11-26 17:36: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-8.md 554f7881e32fabddde1ca8effb17de755a5804fcfa6d8b16a309c53561ea9586
- 2026-11-26 17:36: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-14.md 45ddf564290e5de1d2de03874788ec9ae4d74e86980c87664141679f0cde590a
- 2026-11-26 17:36: brief selado docs/briefs/118-varredura-de-sentido-security-engineer-4.md 48d3cdcf9e82390aa1c4ab22977a200dc91df4e2e1e37df676e143e10492b00d
- 2026-11-26 17:39: E5.26 QA do K-679 aprovado com ressalva (65d611575): vermelho na base e 2 mutantes mortos; A1: mover para backlog ou compromisso também zera a entrega (a decisão do dono diz voltar a trabalho); vai ao review E5.25 para julgar se é bloqueante. docs:check fica para o CI (zod ausente no install offline da worktree).
- 2026-11-26 17:40: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-9.md 380a5d42fcf81085811c7451c7159faf19ad3e52e067f93f8868d5090a5b3d71
- 2026-11-26 17:40: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-15.md e566bd0e4788a38ab330b66b6db3229266e8c242e29b399f44882e9bf7a25cd7
- 2026-11-26 17:40: E5.27 segurança do K-679 aprovada (65d611575), sem achados; ignorar node_modules como link vira o cartão K-744. E5.24 volta do K-684 entregue (a80de3b): casas até o número caber na faixa; revalidações E5.28 e E5.29.
- 2026-11-26 17:44: brief selado docs/briefs/118-varredura-de-sentido-node-backend-11.md 6f1086ba6a901a45f2710aa7227108dc65245b1ea40b68bc27cb1fd508aecc75
- 2026-11-26 17:45: brief selado docs/briefs/118-varredura-de-sentido-node-backend-12.md 777c31a823350e7173f47de4f3d7cb9e573472b9efb0191f56eb39ed9df8120a
- 2026-11-26 17:45: E5.25 review do K-679 reprovado: A1 voltar a backlog ou compromisso também re-data (contra a decisão 1a); A2 O11 e T6 faltam no afeta. DECISÃO DO TIME pelo literal do dono (só muda se voltou a trabalho): só a coluna de trabalho reabre; não precisa perguntar de novo. Volta única E5.31.
- 2026-11-26 17:47: E5.29 QA do K-684 revalidado e aprovado em a80de3b, sem achados (mutante de casas morre). Aguarda review E5.28.
- 2026-11-26 17:47: E5.28 review do K-684 aprovado na 3ª rodada (a80de3b). K-684 aprovado nos três portões; lote do front pedido ao assistente.
- 2026-11-26 17:48: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-10.md aafbf3b042d864a98bfb6766280b98f9799dd83aa2f83a23ddf572569e46a65f
- 2026-11-26 17:48: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-16.md bb9aaa780a79432c297d71a9c86c1b9d4dd9252acba7b0bba4ea8550d0b83300
- 2026-11-26 17:52: E5.33 QA do K-679 revalidado e aprovado em df41ea515: S1 e S2 falham na base, 3 mutantes mortos, nenhum leitor de entrega fora do afeta. Aguarda review E5.32.
- 2026-11-26 17:52: brief selado docs/briefs/118-varredura-de-sentido-node-backend-13.md a32293c63b63c246e462179f0ed67f95f4da8808a79409b89c8260b4185eab0d
- 2026-11-26 17:52: brief selado docs/briefs/118-varredura-de-sentido-software-architect-3.md 31cb6d7a4db94da8c8230fad261a1dd6935aa7876b6a8927686accbbf79bb728
- 2026-11-26 17:53: E5.32 review do K-679 revalidado e aprovado (df41ea515); nenhum leitor de entrega fora do afeta (grep conferido). K-679 aprovado nos três portões; lote pedido ao assistente. Disparados E5.34 (K-728, O4 com Bug interno) e E5.35 (desenho do K-705).
- 2026-11-26 17:56: E5.35 desenho do K-705 entregue (docs/architecture/118-k705-ei-sust-tres-partes.md): listas de etapas iguais, fila inicial e espera viram partes próprias ao lado do tempo do time; contrato aditivo; função irmã de trios na biblioteca; versão de critério 118:EI_SUST-tres-partes; lotes K-717, L1 a L4. DECISÃO DO TIME: P-705-6 mediana por parte (recomendada; apresentação) e P-705-7 o índice sai só da tela, a API mantém (sem /api/v2); não passam no teste de bloqueante. P-705-5 (espera do solicitante inclui fornecedor, terceiros e janela de mudança?) vai ao dono pela manhã.
- 2026-11-26 17:58: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-11.md 5442bfd1457a5bdfa563d2eed18e9efce81f87a4b01699d03d8d4b2ebf429169
- 2026-11-26 17:58: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-17.md aa7f2fac78ea838d6a98b763ed6d874ed2d1ee5e7f57b6a36709df1815d2da8b
- 2026-11-26 17:58: brief selado docs/briefs/118-varredura-de-sentido-security-engineer-5.md 3bb7b80413d489150083922f7056e6c31575c1efa3dc135701b79621360c8c57
- 2026-11-26 18:01: brief selado docs/briefs/118-varredura-de-sentido-node-backend-14.md 4fac08bda3bc3632662c2f6bbbb011a5b631b4a190d8e694023370418aeb559e
- 2026-11-26 18:02: E5.36 review do K-738 reprovado por um bloqueante: o teste do web setor-aplicaveis.test.ts espera setor no EI_FL2 e quebra no CI deste PR. Volta única quando o QA E5.37 sair. Plano das correções por ondas enviado ao assistente (pedidos-assistente/plano-correcoes-118-jarvis.md).
- 2026-11-26 18:03: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-7.md 59a2b9326903a559c64d525769ce06085787168d8b0f2879722e8204702ad0fb
- 2026-11-26 18:03: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-12.md 093e3b920260f73f36dfd43feb01d8dfa9c8b8dfef88eaaaaff4e76aa14083fb
- 2026-11-26 18:03: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-18.md 556c70d817e585cbe94dd7bba6b6e53b949ce39c7516e0a50f25a8cdc9b81a78
- 2026-11-26 18:04: brief selado docs/briefs/118-varredura-de-sentido-security-engineer-6.md 9ac50d069a9244bcdf24864b51a9e84b9af5af3d0ed2be28f6fd34b7d4758c35
- 2026-11-26 18:05: E5.39 K-679: o lint do push caiu porque a worktree ficou sem node_modules (o Jarvis pediu ao assistente para apagar os links; erro do Jarvis). Instalação refeita, eslint limpo, sem mudar código; push pedido de novo.
- 2026-11-26 18:07: brief selado docs/briefs/118-varredura-de-sentido-node-backend-15.md 34c5742bf9c421afb7b5d66a35f91a54cd20ceceea1af7ce476361752ac460d8
- 2026-11-26 18:08: E6.2 review do K-728 aprovado (6f3aae1f5): tendência herda pela ORIGEM_DA_TENDENCIA; recomendados A1 teste da herança, A2 O11 e T6 seguem o O4 (pergunta ao dono P-K728-1, de manhã), A3 renomear concluidosDeDemanda. E5.37 QA do K-738 aprovado (9 mutantes mortos; A1 sistema só provado pela tabela vira cartão). K-600 QA revalidado: as quatro partes aprovadas.
- 2026-11-26 18:08: brief selado docs/briefs/118-varredura-de-sentido-node-backend-16.md 7e22dab8f4d11bb7cd37895b71589f429d4a78b3f0e4b5c2485f04b1d14bc3f7
- 2026-11-26 18:10: E6.4 segurança do K-728 aprovada (6f3aae1f5), sem achados. Aguarda QA E6.3.
- 2026-11-26 18:10: E5.40 K-679: causa do lint do push era o cache do eslint gravado sem dependências; cache limpo, lint-alterados limpo, sem mudar código. Push pedido de novo. Melhoria para a retro: invalidar o cache do eslint quando as dependências mudam (cartão K-745).
- 2026-11-26 18:32: E6.3 QA do K-728 aprovado (6f3aae1f5); recomendados A1 teste da herança O4 para a tendência (cartão K-746), A2 O11 segue o O4 (pergunta P-K728-1 ao dono). K-728 aprovado nos três portões; lote pedido ao assistente.
- 2026-11-26 18:32: brief selado docs/briefs/118-varredura-de-sentido-node-backend-17.md 4a004a7a5f11587e46e73dacf4298b8d76aa1b96c5196c786c35e1cae5a58369
- 2026-11-26 18:41: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-8.md a3f6af6def808ddb6ff5e4c65de8258ac4cc9bc9bc657e541984f81a23c0ff2e
- 2026-11-26 18:42: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-13.md e3d3ea38d418bfe30aacbb18b0fffc6664b8f776b06de69e4efab38acf1f4dd3
- 2026-11-26 18:42: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-19.md 13ab11c6d89c2a656f8264b6e337dfc307194540cff26b4a426acb0b7ea2048b
- 2026-11-26 18:42: brief selado docs/briefs/118-varredura-de-sentido-ux-designer-3.md 2b9d4d0d2ded152eb4ff2c9f1dd1af45a828e15863ebeafb4f07491d83d844f3
- 2026-11-26 18:43: Nota sobre P-S1-1: o dono respondeu 1a na lista do assistente (decisoes-pendentes-dono.md), em que 1a era manter alerta e meta no P95; a pergunta registrada aqui numerava ao contrário (1a = P85). Vale o conteúdo que o assistente transcreveu junto: P95, P85 só de referência. E6.9 UX do grupo FA: K-727, K-682 e K-692 aprovados; A1 bloqueante no K-683 (mascarar a unidade no front esconde o defeito do servidor, K-747); A3 recomendado (teste do O18).
- 2026-11-26 18:48: E6.7 review do grupo FA reprovado: A1 K-683 mascara defeito do servidor (reverter 4644633 e fechar pelo K-747; mesmo bloqueante da UX); A2 K-682 o texto último mês fechado fica falso quando o mês fechado tem menos de 20 entregas; A3 regex da janela que cruza o ano. K-727 e K-692 corretos. Volta única quando o QA E6.8 sair.
- 2026-11-26 18:52: brief selado docs/briefs/118-varredura-de-sentido-node-backend-18.md 3b7e8bb1a3a2536b36cbd914af1ddb53e14e27c0a1c2e9d56c3f4cc125ac89dd
- 2026-11-26 18:54: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-9.md d1c8778fbb3b1b343aae6b595ef33f32ef2f1a1d78e8f93740aae162d8a11895
- 2026-11-26 18:54: E6.8 QA do grupo FA reprovado: A1 K-683 (igual review e UX), A2 o teste do K-692 não usa o CartaoO2 (mutante sobrevive). Volta única E6.11 com os três pareceres; o K-683 sai do grupo e vai ao K-747. /tmp chegou a 100% por cópias de mutante deixadas por agentes; o Jarvis apagou as de agentes já encerrados (61% agora). Para a retro: cópia isolada de mutante precisa ser apagada pelo próprio agente.
- 2026-11-26 18:57: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-10.md 8b394f72e9cccfd50ed012f3280ace10ac0bb5f5657fe5297c46f92beeb24754
- 2026-11-26 18:58: E6.10 diagnóstico do K-747: pelo código o O15 sempre devolve bugs registrados; hipóteses: leitura do cartão vizinho (O18), cache ou proxy da homolog sem Vary, build diferente. Consulta GET pedida ao assistente.
- 2026-11-26 18:59: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-11.md 2f4acdc26f1c272366b6479b650d235a53f60733c12347d5a501aba24d9f2f9d
- 2026-11-26 19:00: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-14.md 264e291cdc9642946ea8333925b1939d04a06b1fdd52b9dfb1cfb015e731c661
- 2026-11-26 19:00: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-20.md 3a06105a460525a2b8bef2968f736ac480d6c843505a3fcb6858f527605ac35d
- 2026-11-26 19:01: E6.13 diagnóstico do K-747 no front: nenhum ponto monta o O15 com dados do O18; hipótese mais provável leitura trocada (selos lado a lado); o selo de amostra pequena esconde a unidade (cartão K-748 à UX). Confirmação de leitura do selo pedida ao assistente.
- 2026-11-26 19:04: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-15.md a8c140bc9f36a56d4ec96851b193db0d72256ff27c78a767f08ac1ead8a58c85
- 2026-11-26 19:04: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-21.md 0d86d028622387643f25a5a7c7bc59672b105634cc5816d0a19a7b5734bc157b
- 2026-11-26 19:04: brief selado docs/briefs/118-varredura-de-sentido-security-engineer-7.md f124d167ba37c915c9be6440305d3ac13631e135e3b39aeda906283ef2e26f64
- 2026-11-26 19:06: E6.15 QA do grupo FA revalidado e aprovado (500ba25): mutantes do K-692 e do O18 morrem; K-683 revertido. Aguarda review E6.14.
- 2026-11-26 19:06: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-12.md 8884d6ec1a269c800d4979375c301b602696ef04ad9d28399095042de43d41e4
- 2026-11-26 19:07: E6.14 review do grupo FA: A1 a A3 resolvidos; novos A4 (eslint no CartaoO18) e A5 (prettier em CartaoMetrica e CartaoO4); volta E6.16b disparada. E6.18 segurança do grupo BA aprovada (81733699f), sem achados. Para a retro: o brief de código do front precisa cobrar eslint e prettier --check no diff inteiro antes de entregar.
- 2026-11-26 19:08: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-17.md fefaecc775b169f635d9dea049e901d0bb26103f72e009d47cc1d66bfd061077
- 2026-11-26 19:08: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-16.md 7a7c50fac850e6cd3bb55ce014b28659fe49cfc67a38825bdc481eac5455444c
- 2026-11-26 19:08: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-22.md 17437788dd4c99145917c7def0f0870ed9d563a031a3fdfbf8316aeaa35a1e13
- 2026-11-26 19:08: brief selado docs/briefs/118-varredura-de-sentido-ux-designer-4.md f337357c861f113d91c33af3630bd8b1c1ecf77aa3da65c0cbf126567cea8f66
- 2026-11-26 19:08: E6.16 review do grupo BA aprovado (81733699f); recomendados A1 trim junta nomes com espaço nas pontas (descrever na versão de critério), A2 11 arquivos e dois comportamentos (teto excedido marcado no PR). Segurança já aprovada; aguarda QA E6.17.
- 2026-11-26 19:09: E6.21 UX do grupo FE aprovada sem bloqueante; recomendados A1 Como ler do EI-SUST diz que não separa fila e espera (contradiz P-705-1), A2 âncora só age uma vez por hash, A3 foco não vai ao cartão aberto, A4 S1 mistura 23,29 h e dias. Entram na volta se o review ou o QA pedirem; senão viram cartão.
- 2026-11-26 19:10: E6.22 review do K-738 revalidado e aprovado (b966d70ea). K-738 aprovado nos três portões; lote pedido ao assistente. O aviso na tela (L2) fica para o front depois.
- 2026-11-26 19:12: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-18.md c725ae2a51b5cce90637d475c60394e9da3516a953be81df086951ba951bde57
- 2026-11-26 19:14: brief selado docs/briefs/118-varredura-de-sentido-node-backend-19.md ecdc017d847a5964db9dd8bfb4ab3c9c36175a2eb66db715aa43cb86bfd3ae8d
- 2026-11-26 19:14: E6.17 QA do grupo BA reprovado: A1 os testes do O17 e do O8 em complementares.test.ts esperam versões de critério anteriores ao marco zero (falham também na base); A2 caso do S4 com Fornecedor e semNivel. Volta E6.24.
- 2026-11-26 19:16: E6.23 review do grupo FA aprovado (5d69e5a). Grupo FA (K-727, K-682, K-692) aprovado nos três portões; K-683 revertido e encaminhado ao K-747. Lote do front pedido ao assistente.
- 2026-11-26 19:17: E6.20 QA do grupo FE reprovado: A1 a Visão geral põe o Estratégico sob Fluxo (últimas 12 semanas), mas a janela dele é de 12 meses; A2 falta teste da fronteira de 1.000% do S1. Volta única quando o review E6.19 sair, com os recomendados da UX.
- 2026-11-26 19:18: E6.19 review do grupo FE reprovado: A1 typecheck com 6 erros no teste do K-709; A2 o K-716 reescreveu uma frase certa (decisão do dono 15b de 23/11: S7 conta todas as naturezas); erro do brief do Jarvis, que não citou a 15b; reverter. Volta única E6.25 com review, QA (Estratégico em 12 meses) e UX. Para a retro: brief de texto precisa citar as decisões do dono que tocam o mesmo cartão.
- 2026-11-26 19:18: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-13.md bb05c3ce6bd1e5076db8331d99a4ea3529e92fbed1dfb38986e5c6d0f6039942
- 2026-11-26 19:18: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-19.md ef46d9138179afab3df20146a3f0e7faded96e71bbaf37a72e1d24e2b54f62c9
- 2026-11-26 19:18: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-23.md 56546737612d6340bbbd32c2da86c025147de9e03e54d26d2d73e8d2c579b8d7
- 2026-11-26 19:20: E6.27 QA do grupo BA revalidado e aprovado (ddd1590ae): marco zero provado com o módulo real, mutante morto. Aguarda review E6.26.
- 2026-11-26 19:20: E6.26 review do grupo BA revalidado e aprovado (ddd1590ae); teto excedido (11 arquivos) marcado no MR. Grupo BA (K-706 e K-712) aprovado nos três portões; lote pedido ao assistente.
- 2026-11-26 19:24: brief selado docs/briefs/118-varredura-de-sentido-ux-designer-5.md df1313a3891bcc0fdf89eb81f175d93b1fabe493b64c56d2dc3c94b75fafad55
- 2026-11-26 19:24: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-24.md 5b94a3c9107cd861914926fdb06a0d72c81e9af846d41e084c0caaa5a71ed8a8
- 2026-11-26 19:24: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-20.md aa2d63c70a417d3fe66669fb9d8752bf3545f1af0199799e39279c81eadae530
- 2026-11-26 19:24: Grupo FF entregue (head 4294854; os briefs dos portões citam 3569f8b por engano do Jarvis, corrigido na mensagem): K-730, K-721, K-723, K-724, K-725 (casamento por rótulo a julgar), K-726. UX E6.30 disparada; review E6.28 e QA E6.29 esperam a máquina folgar (lotes pesados).
- 2026-11-26 19:24: E6.30 UX do grupo FF aprovada com ressalvas, sem bloqueante: A1 frase entre os que têm nome não serve a tipo e subgrupo; A2 o casamento do slug por rótulo supõe mesmo rótulo igual mesmo tipo (fica com o review E6.28 julgar se precisa de pergunta ao dono ou se o que não casa vira aviso basta); A3 aviso com três frases em role=status; A4 JSDoc fora do lugar.
- 2026-11-26 19:26: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-21.md 0518e186d080f2da0f70b7dd90cbab36fcd6505386caecf518dd6f0b57216449
- 2026-11-26 19:26: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-25.md f293521c6274d14d41e60e503f17503b21d0dbb1c0ff6e4227dddb4faea1307a
- 2026-11-26 19:30: E6.32 QA do grupo FE revalidado e aprovado (16dec42): mutante M1 morre, Estratégico em 12 meses. Aguarda review E6.31. QA do grupo FF (E6.29) disparado.
- 2026-11-26 19:31: K-747 fechado: leitura trocada no exploratório (o selo lido era o do O18); na homolog o O15 mostra Amostra pequena: 0 itens e o O18 Base: 335 cards entregues; homolog igual à develop. K-683 fecha sem mudança; a melhoria de mostrar a unidade no selo de amostra pequena segue no K-748.
- 2026-11-26 19:31: E6.31 review do grupo FE revalidado e aprovado (16dec42). Grupo FE (K-717, K-709, K-710, K-715; K-716 revertido) aprovado nos três portões; lote do front pedido ao assistente.
- 2026-11-26 19:36: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-14.md 6e5d0de7013a1b948fceb6c5b13e97f69cad866169ae93ae1b9e61aeca344c16
- 2026-11-26 19:37: E6.28 review do grupo FF reprovado: A1 o K-725 casa tipo do Apontamento (type_id) com categoria do Operacional por rótulo, o que contradiz a decisão do dono 31a (categorias juntam vários tipos). DECISÃO DO TIME: o Apontamento aceita só o id numérico no tipo e limpa da URL o valor inválido depois do aviso (opção já prevista no N38); sem pergunta ao dono. K-730, K-721, K-723, K-724 e K-726 corretos. Volta única quando o QA E6.29 sair.
- 2026-11-26 19:41: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-15.md a199fd025bd694f137f5498469b951e970bac7dbb691e83929979bb3660c0271
- 2026-11-26 19:46: brief selado docs/briefs/118-varredura-de-sentido-node-backend-20.md 8d752a4b69d2c8df5dafec493505a269c39fcd2df7e5e2d19e0d004d9b0dfcba
- 2026-11-26 19:50: brief selado docs/briefs/118-varredura-de-sentido-node-backend-21.md da4d20de581b1d48a16ee147e5892077fc1be3b57fcb34c8d944dda80329d7ca
- 2026-11-26 19:52: E6.35 diagnóstico do grupo BD (docs/tecnica/118-bd-diagnostico.md): K-711 defeito (o servidor só entrega a reincidência ao S8; conserto direto); K-707, K-708 e K-713 são definições diferentes mal explicadas; K-733 não é defeito. DECISÃO DO TIME, sem mudar número e sem afrouxar regra: K-708 = 1a (o S2 diz quantos ficaram fora por não ter agente e quantos sem primeiro atendimento) e K-707 = 3a (a frase do S7 diz de todas as naturezas, abertos ou encerrados no período). A pergunta 2 (K-713, base da conversão do S11) muda número e vai ao dono (P-BD-2).
- 2026-11-26 19:54: brief selado docs/briefs/118-varredura-de-sentido-node-backend-22.md e917fd7b943583322f68cf1fbee106bfac0ac87429b4caec65eb83e8c7771bc4
- 2026-11-26 19:59: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-17.md da9ee523d6e32383b50b5284a3da733dd049f2e1098b40cbd586f8b48985cd01
- 2026-11-26 20:05: E4.12 K-621/K-670: merge da develop com a 0051 (de2565690), reservados = [43]; K-737 piso de 2 pessoas ligado com aviso avisoPisoPessoas no O1 (contrato aditivo). Push e suíte pg pedidos ao assistente; revalidação de review, QA e segurança pelo delta a disparar com a máquina folgada; aviso na tela vira o cartão K-751.
- 2026-11-26 20:09: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-22.md 4fed584a8f743c14efca4486a056d6d91309d2327046792bdac9f87d0e8ee952
- 2026-11-26 20:09: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-26.md a2da2bd298764eea089791cebfdb71de51549fcc7266945aa2e697d637f3ee8d
- 2026-11-26 20:09: brief selado docs/briefs/118-varredura-de-sentido-security-engineer-8.md 6b6685e475b496e862377b8838bdd6c72d7a9b196b89efb8cdc061714e75cca3
- 2026-11-26 20:11: E4.14 QA do K-621/K-670 revalidado por leitura (load 11): aprovado, condicionado à suíte pg; recomendado A1 teste de que time com limite no BusinessMap não usa o piso (vira cartão K-752).
- 2026-11-26 20:15: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-23.md b2f85d299368181b8d42d59cc30bc5889f114b7a507517354d63995a4254589a
- 2026-11-26 20:15: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-27.md e47eebb406e154a47c4c967abbb66145010d38ca721f800f1c205851ce31a881
- 2026-11-26 20:15: brief selado docs/briefs/118-varredura-de-sentido-ux-designer-6.md 8aabe62cd6bf30c63e24b7d479056caad82968efcbb2680cd40cf918687f64b1
- 2026-11-26 20:16: E6.40 UX do grupo FD aprovada sem bloqueante; recomendados A1 O que é do E4 ainda diz continuam abertos, A2 poucas entregas vago no T2, A3 lugar do eslint-disable no K-698 (o review confere).
- 2026-11-26 20:17: E4.15 segurança do K-621/K-670 revalidada: aprovada com condição (suíte pg); A3 recomendado de segurança, que volta antes do merge: time com 0 pessoas fica fora da view e sem aviso, então o aviso revela exatamente uma pessoa; contar o ausente como 0 (a decisão do dono diz menos de 2). Volta única quando o review E4.13 sair. B1a do 115 (cobertura de ramos e develop nova) disparado.
- 2026-11-26 20:18: brief selado docs/briefs/118-varredura-de-sentido-node-backend-23.md a1c18c51c3923e138421b6aa808d28c15359078cb721c05e0a1754572f30e78c
- 2026-11-26 20:18: E4.13 review do K-621/K-670 revalidado e reprovado por A8: o texto da marca T2.6 do O1 não cita o piso e não se corrige depois de gravado. Volta única E4.16 com o A8, o A3 da segurança (time com 0 pessoas) e recomendados baratos.
- 2026-11-26 20:27: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-18.md 5147ae3af3c65ce48f576b27676a054a68f7ada546e0b51740820b91d37890c1
- 2026-11-26 20:27: E6.29 QA do grupo FF aprovado (0 bugs; vermelho na base em todos os cartões); recomendados A1 e A2 fronteiras (0 pessoas, empate), A3 consulta sem filtro com slug (some com a decisão do time do K-725). Volta única E6.41 com review, QA e UX.
- 2026-11-26 20:30: brief selado docs/briefs/118-varredura-de-sentido-node-backend-24.md f509988e87f66349aaa3037b5d848d56642fe30cf7fadfac4d23781ac5cfaa7a
- 2026-11-26 20:30: E6.36 K-711 entregue (09beb2ed9): o S12 recebe a reincidência como o S8; o autor protegeu a exceção de SLA sem fonte (D9) para não publicar 0% falso. Falta a versão de critério datada do S12 (número publicado muda): E6.42 disparada. Os textos do S8 e do S12 ficam para o front (cartão K-753).
- 2026-11-26 20:48: E4.16 entregue (c3dedcfa8, K-621/K-670): A8, A3 (0 pessoas com aviso), A9, A10; .pg catalogo e pessoas-por-time pelo assistente. E6.41 entregue (FF, 3d60ee2, 7abcf99, 83b8588): K-725 só id numérico, testes M2 e M3, UX A1 e A3, review A3 e A4; 1 timeout de carga em barra-e-ramos (passa sozinho).
- 2026-11-26 20:50: brief selado docs/briefs/118-varredura-de-sentido-ux-designer-7.md 48bb47f29714d623e071605ac0af8d1ea554de2a25295db1c121d3f41d871776
- 2026-11-26 20:50: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-25.md dd649e42dd861cfbee95e0644da8e25bc090f6983e6547799f8a843a6407ce48
- 2026-11-26 20:50: brief selado docs/briefs/118-varredura-de-sentido-security-engineer-9.md 3dc744acc5b74f2768cc90c5e5e05371d0fcee0a59ba024eddc7a4a552611542
- 2026-11-26 20:50: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-26.md 4f418ae6dcc6c97d9792a3547f5350c928d245d045657b2e608a3f3f2e411f33
- 2026-11-26 20:50: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-29.md 135362a86d55cb20493ceb4951277f46c8b9db7e18398efe029b9c14367fc44a
- 2026-11-26 20:51: ORDEM DO DONO 26/11 20:45 e 20:49 (via assistente, literal: coloque tudo): colocar em desenvolvimento todos os cartões da Entrada (191) e os 6 de Pronto para fazer, além das correções do 118, por severidade e valor, no WIP e na carga da máquina; bloqueados do dono (K-213, K-215 e outros escondidos) viram decisão no formato de sempre; K-531, K-529 e K-471 viram pedido pronto ao DevOps. Plano de ondas pedido ao agile-coach (triagem do quadro inteiro).
- 2026-11-26 20:52: brief selado docs/briefs/118-varredura-de-sentido-agile-coach-4.md 31332915cac211bad93d68be87bc244503ac047a1196e5b577fff1b4f445db1c
- 2026-11-26 21:03: E4.18 segurança do K-621/K-670 revalidada em c3dedcfa8: aprovada, A3 fechado; condição A1 segue (.pg catalogo e pessoas-por-time no lote do assistente). Parecer na worktree, sem commit. Falta a revalidação do review E4.17.
- 2026-11-26 21:06: E4.17 review do K-621/K-670 revalidado: aprovado com condição (.pg e CI verdes); A11 recomendado (view de horas vazia faz todo time avisar) vira K-754, regra de negócio para o dono depois. K-621 aprovado nos três portões: k621-lote-jarvis.txt (commit dos pareceres, push, test-pg e lote). E6.44 QA do FF revalidado aprovado (M2 e M3 mortos; 311 verdes); E6.45 UX aprovada; falta E6.43 review.
- 2026-11-26 21:08: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-27.md f11aac07c3a863796cc1e00bee6a373a3d4c2837878128af10ef25a7fa9507c5
- 2026-11-26 21:08: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-30.md 82291af7929107677ddaf3c019788197fc6db6fe9a307a09362ecd16943d67dd
- 2026-11-26 21:08: brief selado docs/briefs/118-varredura-de-sentido-ux-designer-8.md 733ac8d0f40f525fdbe6169ce146138cd745347b5fe22e0a2b16f755a63d2b3c
- 2026-11-26 21:08: E6.34 grupo FB entregue (front-fb, 4 commits 063a836 a 171c565, um por cartão: K-681, K-687, K-691, K-689; 1544 testes verdes). Portões em paralelo no mesmo head: E6.47 review, E6.48 QA (com o e2e SIS-CONS-02), E6.49 UX.
- 2026-11-26 21:09: E6.49 UX do grupo FB aprovada sem bloqueante (docs/ux/revisoes/118-fb.md): A1 frase do Voltar, A2 filtros retirados no link ao Estratégico sem aviso, A3 texto das datas, A4 teste só de texto, A5 contraste (QA mede). Entram na volta se review ou QA pedirem; senão viram cartão.
- 2026-11-26 21:12: E6.46 plano do agile-coach entregue (docs/agile/plano-backlog-total.md): 195 cartões únicos; 14 fechados (classe a) e 12 repetidos tirados do quadro; K-215 sai do Bloqueado (decisão do dono 14/11); ondas 1 a 5 com no máximo 4 pesados; onda 1 só quando as branches abertas caírem a 12. Ao dono (plano-backlog-jarvis.md): P-K213 e pedidos D-1 a D-4 ao DevOps. Divergência a conferir pelo arquiteto: CLAUDE.md diz Acelerato pela API só GET, ADR 0023 diz tabela MySQL. K-621 push f2b88ba8 na fila do back; L10 do K-592 vermelho só por timeout de carga, relançar.
- 2026-11-26 21:17: E6.42 K-711 entregue parcial (a881c76df): versão de critério criterio-2026-11-26-s12-reincidencia (afeta S12), teste da marca, pacotes 0.8.0, trava ok; suíte ampla (metricas, mock, painel-real-f6) e typecheck do server ainda rodando quando a carga baixar. Portões (review, QA, segurança por ser dado do Acelerato) depois do relatório final, no mesmo head.
- 2026-11-26 21:18: ORDEM DO DONO 21:18 (via assistente): juntar em lotes para subir mais rápido. Back: 16 aprovados num lote integrado único (K600-L4a, L4b, L10, 116-B2, 117-B1, 117-B2, K-668 B1 e B2, K-663, K-695, K-679, K-728, B3-115, K-738, BA, K-621) depois do 116 B1, load abaixo de 6. Front: K-680, K-684, FA e FE num lote depois das tabelas 114. Jarvis mandou a ordem de junção e o risco K-679 com K-728 (junto2-jarvis.txt).
- 2026-11-26 21:26: E6.43 review do FF revalidado aprovado (83b8588); FF aprovado nos três portões, ao lote do front (ff-lote-jarvis.txt). E6.47 review do FB aprovado com A1 (três ramos de destinoCartao sem teste) e A2 (Estratégico avisa equipe de outro setor) recomendados; falta o QA E6.48. K-471 D-1 rodado pelo dono: 29 colunas Comprometido com papel compromisso em 7 quadros; quadro 79 coluna 3098 com tipo execucao vai ao arquiteto antes de ligar o E6.
- 2026-11-26 21:41: 21:39 carga da estação chegou a 93 (WSL caiu duas vezes). REGRA DO DONO 21:39 (via assistente, literal: faca o corte com 20 itens, sem horario; ele vai um atras do outro sem parar): lotes integrados em sequência, corte de 20, back e front separados; Jarvis segura agentes com teste pesado enquanto lote roda. E6.38 review do FD aprovado (A1 Como ler do E4, A2 e2e conta só escopo cresceu, A3 T2 esconde SLE abaixo de 20 vira cartão); volta única ao autor do FD pelo QA E6.39 (A1, A2 bloqueantes) quando a carga baixar. B1a revalidado (E2.47, E2.48) aprovado, ao lote do back. K-237 forma do bloqueio anexada em docs/integracao/businessmap-api-configuracao.md §4.4a: via B (block_times) depende de reverter a ADR 0029, pergunta ao dono depois.
- 2026-11-26 21:47: brief selado docs/briefs/118-varredura-de-sentido-agile-coach-5.md adbc2b11128a8f06e55c5d5483801b29c1fafd01b6b4a0ee0bec5cee7d9a73c3
- 2026-11-26 21:48: 21:48 lote integrado do back começou com 11 itens (K-621, K-668 B1 e B2, K-663, K-695, K-738, 117 B1 e B2, K-600 L4a e L4b, L10); fora por conflito com itens do mesmo lote: K-679, K-728 e BA (criterios.ts), B3-115 (versões dos pacotes), 116-B2 (docs/api/metricas.md): vão a um autor do back, um depois do outro, quando o lote entrar na develop. 116 B1 vermelho só por carga (timeouts e workers mortos), relança. E2.53 QA do F3 revalidado aprovado; falta E2.52 review.
- 2026-11-26 21:55: brief selado docs/briefs/118-varredura-de-sentido-react-frontend-19.md cb3fb579674acd8da978e6408f19142596f2292c0b099318cb2bb9c5bce2f92e
- 2026-11-26 21:55: brief selado docs/briefs/118-varredura-de-sentido-software-architect-4.md 5c43ef71d9837f967e5ce79017b95d52f5dfcd2650c9a8d33e0c2e1e0c33ae10
- 2026-11-26 21:55: E6.50 entregue: decisoes-plano-jarvis.md com 6 perguntas reais ao dono (K-623b, K-626 com pedido D-5 ao DevOps, K-598 pergunta 27, K-750, P-112-L5-1, K-603) e 3 que não voltam ao dono (K-660 D10 decidido 8a; K-593 decidido 23/11, só valida o rótulo afrouxa-regra no release; K-510 é microcopy do UX). Enviado ao assistente. E6.51 volta do FD e E6.52 arquiteto do K-471 (quadro 79) disparados.
- 2026-11-26 21:59: E6.52 entregue (docs/architecture/112-k471-coluna-comprometido.md): o tipo execucao da coluna 3098 do quadro 79 não muda cálculo (E6 e compromisso olham só o papel; workflow 323 fora pela H-22); não é regra de negócio, sem pergunta ao dono. K-471 a Pronto para fazer. Achado: e6.ts:66 conta replanejamento quando o prazo some e volta, contra a Q-18 do pedido 111: K-758, mesmo autor do K-471, depois do lote integrado.
- 2026-11-26 22:01: K-711 complemento: a suíte ampla teve 30 falhas de marcação de critério rodando da raiz (mesmo falso positivo do E2.51: setup do marco zero só carrega de dentro do pacote); teste novo do S12 passa. Portões do K-711 (review, QA, segurança) vão rodar de dentro do pacote.
- 2026-11-26 22:02: brief selado docs/briefs/118-varredura-de-sentido-tech-lead-28.md 924634d12993396b9c3d2804e33f13723af00d3eb4d92f1f854022fdd22047a3
- 2026-11-26 22:02: brief selado docs/briefs/118-varredura-de-sentido-qa-engineer-31.md afdfaffd0863dc4f23353a66fdee047bff86a996f75b0fa9b7f833efdb7bcd27
