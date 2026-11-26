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
