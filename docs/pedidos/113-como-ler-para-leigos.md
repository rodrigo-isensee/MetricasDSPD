# Pedido 113: "Como ler" e "Como é calculado" do Operacional para leigos

- **Modo:** implementar
- **Objetivo:** que qualquer pessoa, sem formação em métricas, entenda sozinha cada cartão do painel Operacional: o que mede, como ler e como é calculado, com P50, P85, P95 e os outros termos explicados em palavras simples.
- **Clareza:** 3 confirmado; 0 suposição; 0 perguntas
- **Depende de:** nada (o pedido 112 fica em pausa por ordem do dono de 23/11 14:18).

PEDIDO DO DONO (2026-11-23 14:21): "preciso que para todas as metricas operacioanis sejam feitas melhorias no como ler e como e calculado, nao esta auto explicativo, preciso que leigos consigam enteder as metricas, varias tem p50,85 sem explicar o que sao cara uma dessass coisas."

DECISÃO DO DONO (2026-11-23 14:23): recibo confirmado: "1a" (todo cartão que aparece no Operacional entra, inclusive os de sustentação mostrados nele) · atributos: confere=seguro; forge=0.47.14

## Escopo
- E1. Reescrever, para leigos, o "Como ler" e o "Como é calculado" de todos os cartões do painel Operacional, inclusive os de sustentação que aparecem nele · `confirmado`
- E2. Explicar em palavras simples, com exemplo, cada termo hoje solto (P50, P85, P95, janela de 12 semanas, dias úteis, amostra mínima de 20, e os outros que o inventário achar) · `confirmado`
- E3. O dono vê e aprova os textos novos antes de irem para a tela (protótipo de texto) · `confirmado`
- E4. WIP (O1) zerado: o número de itens em andamento aparece 0 com trabalho em andamento (2a); diagnosticar e corrigir; limite de WIP = 2 itens por pessoa do time, sem medir nem mostrar por pessoa · `confirmado`
- E5. O4 Vazão semanal abre já empilhado por tipo (caixa marcada por padrão, o dono ainda desmarca), com legenda dos tipos, tabela e mediana certas · `confirmado`
- E6. O7 Entrada x saída por tipo vira um gráfico só, com os tipos em cores na mesma barra (por mês, entrada e saída lado a lado, empilhadas por tipo, uma legenda), tabela e meta conferíveis · `confirmado`
- E8. Diretriz do dono (23/11): a regra dos textos para leigos vale para todos os gráficos de todos os painéis (Operacional primeiro, depois Tático, Estratégico e Sustentação), inclusive o O9 dos três relógios: termo técnico explicado no próprio cartão com exemplo usando os números do gráfico, o que é medido com início e fim, rótulos do dia a dia junto do termo · `confirmado`
- E9. Filtro: ao escolher um setor, a lista de times mostra só os times daquele setor · `confirmado`
- E10. Regra dos 20 itens (4a): estatística mostrada abaixo de 20 com o aviso amostra pequena e a contagem; mudança de critério registrada e marcada · `confirmado`
- E11. Na homolog, a trava de mudança de critério da coleta não trava (vale só na produção): hoje pela operação (ac:ref-sync e --reconhecer-mudanca), depois por código · `confirmado`
- E12. O3 Tempo de ciclo: trocar o gráfico por um de leitura mais clara para leigos · `confirmado`
- E13. Barras empilhadas por categoria com cores sólidas, sem hachura (todo gráfico do tipo), depois da homolog das 16h · `confirmado`
- E14. S3: frase-resumo e gráfico com o mesmo recorte · `confirmado`
- E15. Acelerato só com Incidente, em qualquer aba (7a); Requisição e Problema saem; mudança de critério registrada e marcada · `confirmado`
- E16. Apontamento com dois modos de recorte que se excluem (por projeto, ou por setor e equipe), com o outro modo travado e explicado · `confirmado`
- E7. O5 Eficiência de fluxo: o Como ler explica Mediana por item e Razão agregada e por que diferem no mesmo tipo, conferido com o cálculo real · `confirmado`

## Fora do escopo
- Mudar cálculo, número, regra de métrica ou layout dos cartões.

## Etapas
- E1.1 (ux-designer): inventário dos textos Como ler e Como é calculado de cada cartão do Operacional no repositório do front, glossário dos termos e proposta de texto para leigos, para o dono validar.
- E4.1 (software-architect): K-587, diagnóstico do WIP zerado no Operacional.
- E5.1 (react-frontend): K-588 e K-589, O4 empilhado por tipo e O7 em um gráfico só.
- E8.1 (ux-designer): K-586, textos para leigos do Tático, Estratégico e Sustentação.
- E9.1 (react-frontend): K-591, ao escolher o setor a lista de times mostra só os times dele.
- E5.2 (tech-lead): review do O4 empilhado e do O7 em um gráfico.
- E5.3 (qa-engineer): QA do O4 empilhado e do O7 em um gráfico.
- E5.4 (ux-designer): revisão de UX do O4 e do O7.
- E4.2 (react-frontend): K-587, o número grande do O1 passa a ser o WIP de hoje.
- E9.2 (node-backend): K-591, o servidor manda o setor de cada time nas opções do filtro.
- E10.1 (software-architect): K-592, desenho da mudança da regra dos 20 itens.
- E5.5 (react-frontend): volta única do O4 e O7 (review A1 e UX O7-1).
- E1.2 (react-frontend): K-586 e K-590, textos para leigos do Operacional na tela.
- E5.6 (tech-lead): revalidação do review do O4 e O7.
- E5.7 (qa-engineer): revalidação do QA do O4 e O7.
- E4.3 (tech-lead): review do O1 com o WIP de hoje.
- E4.4 (qa-engineer): QA do O1 com o WIP de hoje.
- E12.1 (ux-designer): K-594, gráfico do Tempo de ciclo (O3) mais claro.
- E4.5 (react-frontend): volta do QA do O1 (teste do número grande).
- E1.3 (tech-lead): review dos textos para leigos do Operacional.
- E1.4 (qa-engineer): QA dos textos para leigos do Operacional.
- E4.6 (qa-engineer): revalidação do QA do O1.
- E15.1 (software-architect): K-597, desenho do Acelerato só com Incidente.
- E5.8 (react-frontend): volta do QA do O7 (eixo a 375 px).
- E5.9 (qa-engineer): revalidação do QA do O7 (eixo a 375 px).
- E2.1 (react-frontend): P50 na mesma régua do P85 e do P95.
- E13.1 (react-frontend): K-595, barras empilhadas por categoria com cores sólidas.
- E14.1 (react-frontend): K-596, frase do S3 e gráfico com o mesmo recorte.
- E15.2 (software-architect): análise das contagens da coleta e do Sem tipo nas horas.
- E2.2 (tech-lead): review do P50 na mesma régua.
- E2.3 (qa-engineer): QA do P50 na mesma régua.
- E2.4 (react-frontend): volta do review e do QA do P50.
- E13.2 (tech-lead): review das cores sólidas.
- E13.3 (qa-engineer): QA das cores sólidas.
- E13.4 (ux-designer): revisão de UX das cores sólidas.
- E2.5 (tech-lead): revalidação do review do P50.
- E2.6 (react-frontend): volta do review do P50 (frase do T6).
- E2.7 (tech-lead): revalidação do review do P50.
- E13.5 (react-frontend): volta única das cores sólidas.
- E5.10 (react-frontend): teste do app desatualizado pelo O4 empilhado.
- E14.2 (tech-lead): review da frase do S3.
- E14.3 (qa-engineer): QA da frase do S3.
- E5.11 (qa-engineer): revalidação do QA do O4 e O7 (teste do app).
- E16.1 (software-architect): K-600, plano dos dois modos de recorte do Apontamento.
- E13.6 (tech-lead): revalidação do review das cores sólidas.
- E13.7 (qa-engineer): revalidação do QA das cores sólidas.
- E13.8 (ux-designer): revalidação de UX das cores sólidas.
- E13.9 (react-frontend): teste do O15 com 3 cores.
- E13.10 (tech-lead): segunda revalidação do review das cores sólidas.
- E15.3 (node-backend): K-597 L1 e L2, Acelerato só com Incidente.

## Decisões do usuário (registro literal)
PERGUNTA AO DONO (2026-11-23 14:25): "PERGUNTA AO DONO (P-113-WIP): o que está zerado no cartão Trabalho em progresso e limite (O1)? 2a) [recomendada] [reversível] o número de itens em andamento; 2b) o limite; 2c) os dois."
DECISÃO DO DONO (2026-11-23 14:25): WIP (O1): o que está zerado é o número de itens em andamento; regra do dono: limite de WIP = 2 itens por pessoa do time, sem medir por pessoa; diagnóstico só leitura pelo arquiteto antes de mudar → "2a" · atributos: confere=seguro; forge=0.47.14
PERGUNTA AO DONO (2026-11-23 14:35): "PERGUNTA AO DONO (P-113-WIP-H): no cartão do WIP, abaixo do número grande, a frase Hoje há N itens e as barras Fila e Execução mostram número maior que zero? 3a) sim, mostram itens; 3b) não, também dão zero; 3c) não sei, vou olhar."
PERGUNTA AO DONO (2026-11-23 14:36): "PERGUNTA AO DONO (P-113-MIN20): times pequenos com menos de 20 itens. 4a) [recomendada] [reversível] mostrar a estatística mesmo abaixo de 20, com o aviso amostra pequena, use com cuidado e quantos itens entraram; 4b) [reversível] baixar o mínimo para outro número (ex.: 10); 4c) [reversível] tirar o mínimo sem aviso."
DECISÃO DO DONO (2026-11-23 14:36): regra dos 20 itens: a estatística passa a aparecer mesmo abaixo de 20, com o aviso amostra pequena, use com cuidado e quantos itens entraram; muda a regra inviolável do CLAUDE.md e do briefing, como mudança de critério registrada com data e marcada nos gráficos (T2.6) → "4a" · atributos: confere=seguro; forge=0.47.15
PERGUNTA AO DONO (2026-11-23 14:42): "PERGUNTA AO DONO (P-113-PRAZO): para os textos para leigos chegarem à homolog até 16h, 5a) [recomendada] [reversível] o time aplica já a proposta do UX nos cartões do Operacional e você valida na própria homolog (os outros painéis depois); 5b) aplicar já em todos os painéis, sem validação prévia (risco de não caber até 16h); 5c) manter a validação antes, e os textos ficam para depois das 16h."
DECISÃO DO DONO (2026-11-23 14:43): textos para leigos: o time aplica já a proposta do UX nos cartões do Operacional e o dono valida na própria homolog; os outros painéis depois → "5a" · atributos: confere=seguro; forge=0.47.15
DECISÃO DO DONO (2026-11-23 14:49): a trava de mudança de critério da coleta (parametros-mudaram, vocabulario_sha256 no Acelerato) não deve travar a homolog; vale só para a produção; hoje: ac:ref-sync e coleta com --reconhecer-mudanca na homolog; depois: mudança permanente no back (cartão K-593) → "na hml voce pode parar de mostrar o erro de mudanca de de creterio ele so vale para a producao" · atributos: confere=seguro; forge=0.47.15
PERGUNTA AO DONO (2026-11-23 15:01): "PERGUNTA AO DONO (P-113-INC): só Incidente conta no Acelerato; Requisição e Problema saem da aba Sustentação. Os cartões de sustentação que aparecem no Operacional (O17, S8 a S12 e os mostrados lá) seguem a mesma regra? 7a) [recomendada] [reversível] sim, todo cálculo do Acelerato passa a contar só Incidente, em qualquer aba, como mudança de critério com data e marca nos gráficos; 7b) só a aba Sustentação muda; o que aparece no Operacional fica como está."
DECISÃO DO DONO (2026-11-23 15:02): Acelerato: todo cálculo passa a contar só a categoria Incidente, em qualquer aba (Sustentação e os cartões de sustentação do Operacional); Requisição e Problema saem; mudança de critério com data e marca nos gráficos (T2.6); depois da homolog das 16h → "7a" · atributos: confere=seguro; forge=0.47.15
PERGUNTA AO DONO (2026-11-23 15:23): "PERGUNTA AO DONO (P-113-ORG): a coleta achou 628 chamados SSSC das equipes do DSPD em organizações fora das 2 do recorte (ADR 0023 item 5); pela regra, o painel de sustentação só publica dado real depois da sua resposta. 8a) [recomendada] [reversível] manter o recorte nas 2 organizações do DSPD e publicar, com o aviso de quantos chamados ficaram fora; 8b) [reversível] incluir também essas organizações (o time levanta quais são, só a lista de organizações, antes de mudar); 8c) não publicar até o time levantar quais são."
DECISÃO DO DONO (2026-11-23 15:26): 628 chamados SSSC fora das 2 organizações do recorte: o recorte continua nas 2 organizações do DSPD e o painel de sustentação publica dado real, com o aviso de quantos chamados ficaram fora (ADR 0023 item 5 respondida) → "8a" · atributos: confere=seguro; forge=0.47.15
PERGUNTA AO DONO (2026-11-23 16:36): "PERGUNTA AO DONO (P-K600-1): no modo por setor e equipe do Apontamento, quem conta como pessoa da equipe? 10a) [recomendada] [reversível] quem foi responsável por pelo menos um card da equipe nos últimos 12 meses (a mesma regra que já decide quem é do DSPD); 10b) [reversível] quem lançou horas em card da equipe no período escolhido (muda com o período e inclui quem ajudou uma vez); 10c) uma lista pessoa e equipe mantida por você (cadastro novo, manutenção manual)."

## Histórico
- 2026-11-23 14:23: pedido aberto; recibo confirmado pelo dono (1a). Cartão K-586. Discovery E1.1 com o ux-designer.
- 2026-11-23 14:24: pedido do dono (literal): "outro ponto o wip e de 2 por pessoa do time vi que esta zerado na metrica de wip." Recibo enviado com a pergunta 2 (o que está zerado: itens, limite ou os dois).
- 2026-11-23 14:30: correção do dono pelo assistente (literal do assistente): O4 Vazão semanal deve abrir já empilhado por tipo (caixa Empilhar por tipo marcada por padrão; o dono ainda pode desmarcar); conferir legenda com os tipos, a tabela Ver como tabela e a linha da mediana. Forge atualizado para 0.47.15.
- 2026-11-23 14:31: brief selado docs/briefs/113-como-ler-para-leigos-ux-designer-1.md 5539dbfe9f2c2a426bcf244493a81fee8cd2cb3a8f6cb5688e21552dc80a8427
- 2026-11-23 14:31: brief selado docs/briefs/113-como-ler-para-leigos-software-architect-1.md 4c4ae4802c3b6aff00e63d172b6aaf557710c84244a88f90cd3d48b831429b48
- 2026-11-23 14:31: correção do dono pelo assistente: O7 Entrada x saída por tipo vira UM gráfico só, tipos em cores na mesma barra; leitura sugerida: por mês, entrada e saída lado a lado, cada uma empilhada por tipo, mesma cor por tipo e uma legenda; tabela e meta (saída >= entrada por tipo no trimestre) conferíveis; pode ir junto com o O4.
- 2026-11-23 14:31: brief selado docs/briefs/113-como-ler-para-leigos-software-architect-1.md 01d998aa4a815097024483a25c3e72ed1ae75646037e5615fe86ad17d3113b75
- 2026-11-23 14:32: correção do dono pelo assistente: O5 Eficiência de fluxo, o Como ler e Como é calculado explica em linguagem simples Mediana por item (barra azul) e Razão agregada (barra hachurada laranja) e por que dão valores diferentes no mesmo tipo (ex.: Bug interno 90 x ~60 por cento); texto sugerido a conferir com o cálculo real. Entra nos textos para leigos (K-586) e vira o cartão K-590.
- 2026-11-23 14:32: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-1.md f09f426b21d0e0764dafeded7013394570a381ac24326d0c62954929b363360e
- 2026-11-23 14:32: E1.1 (ux-designer, textos para leigos), E4.1 (software-architect, diagnóstico do WIP, worktree k587-wip) e E5.1 (react-frontend, O4 e O7, worktree front-113-graficos de 3e31eed, outro repositório) em andamento. O texto do O5 (K-590) entra na volta do UX depois do primeiro relatório.
- 2026-11-23 14:33: diretriz do dono pelo assistente (23/11): vale para TODOS os gráficos, não só o Operacional; em cada cartão: (1) todo termo técnico do gráfico, legenda ou frase-resumo explicado no Como ler, em frase simples, com exemplo usando os números do próprio gráfico (ex.: P85 = 85 de cada 100 demandas ficaram prontas em até X dias; é o prazo seguro para prometer); (2) o que é medido diz em uma ou duas frases o que conta, onde começa e onde termina; (3) as explicações ficam no próprio cartão, não em página separada; (4) rótulos do dia a dia junto do termo técnico (normalmente com P50, quase sempre com P85). Inclui o O9 (três relógios Cliente, Equipe e Ciclo).
- 2026-11-23 14:34: brief selado docs/briefs/113-como-ler-para-leigos-ux-designer-2.md 87f12f010e0b96f85005f8246eeb5b1fa245ea6717c312380b6bed548181d07a
- 2026-11-23 14:34: dono: "preciso delas urgentes". Para ganhar tempo, um segundo ux-designer (E8.1, worktree k586-demais) faz em paralelo os textos do Tático, Estratégico e Sustentação, enquanto o primeiro (E1.1) faz o Operacional; o glossário é unificado na validação.
- 2026-11-23 14:35: correção do dono (literal): "outro ponto ao selecionar o setor nao esta aparecendo so os times deste setor"
- 2026-11-23 14:35: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-2.md 07b41c792eb9e0b7c1d8c75401af96d34a6de36526e832a68992072a33c4e6a0
- 2026-11-23 14:35: E5.1 (O4 e O7) feita na worktree front-113-graficos (outro repositório): O4 abre com Empilhar por tipo marcado; O7 em um único gráfico de barras empilhadas por tipo, com duas categorias por mês (entrada e saída) e uma legenda; tabela e meta intactas; 39 vitest e e2e OP-13 e OP-14 verdes; risco visual: rótulos do eixo com muitos meses (UX olha). Commit, push e carimbo pedidos (fila1682). E4.1 (diagnóstico do WIP) feita, só leitura: H1 (mais provável) o número grande do O1 é Dias dentro do limite, que dá 0 de 0 quando o BusinessMap não tem limit nas colunas, e o WIP real aparece na frase e nas barras; H2 o dado não chega (coluna sem papel ou tipo, ou card sem time). Limite hoje é a soma dos limit de coluna do BusinessMap; o número de pessoas por time não existe em lugar nenhum. Perguntas ao dono: P-113-WIP-H (o que o cartão mostra na frase e nas barras), depois P-113-WIP-LIM (fonte do número de pessoas) e P-113-WIP-QUEM.
- 2026-11-23 14:36: pedido do dono (literal): "tire a regra de 230 itens minimo, tenho times pequenso que vao mostrar melhos de 20 para amostragem" (lido como a regra de 20 itens mínimos; toca regra inviolável do CLAUDE.md e do briefing: vira decisão P-113-MIN20)
- 2026-11-23 14:37: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-1.md 6df49a97aa4c5aa8162440adb41b3eccf9a8d52737685ad0b26d840342d3d71b
- 2026-11-23 14:37: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-1.md 373462e2e0bca267b9de9f52ce4a8c815e240fcbf1dcd5be137d919680c30a6a
- 2026-11-23 14:37: brief selado docs/briefs/113-como-ler-para-leigos-ux-designer-3.md ba11f0901b70add3e91bbed2284d87544f032787f40816b78c5e259887a497a3
- 2026-11-23 14:38: resposta do dono (literal): "3a,4a". 3a responde a P-113-WIP-H: a frase e as barras do cartão do WIP mostram itens; é só a tela: o número grande do O1 passa a ser o WIP de hoje e aparece sem limite definido em vez de 0 de 0. 4a já anotada como DECISÃO DO DONO.
- 2026-11-23 14:39: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-3.md da133ec0fdd5782914c13df69c922d3bb8395601634c0e0edff66875d4afebf7
- 2026-11-23 14:39: brief selado docs/briefs/113-como-ler-para-leigos-node-backend-1.md a36c52cdeb47f55413ca900f07cda45f446829b19efa7566a6826a01fb33564d
- 2026-11-23 14:39: brief selado docs/briefs/113-como-ler-para-leigos-software-architect-2.md 0a35a90b694df155d3492a20ab2e1ef5b9d502a1935e00cdb97f23f54886e233
- 2026-11-23 14:40: prazo do dono pelo assistente: correções do 113 na homolog até as 16:00, prioridade máxima. Plano enviado (fila1683): só o front sobe; até 16h entram O4 e O7, O1 com o WIP de hoje, a correção do IF-D5 e os 2 e2e do catálogo, num lote único com os specs tocados; depois de 16h: textos para leigos (validação do dono), O5, filtro de setor (servidor), regra dos 20 e limite por pessoa. Em curso: review e QA do O4 e O7, react-frontend no O1, node-backend no setor, arquiteto na regra dos 20. Textos do Tático, Estratégico e Sustentação entregues (docs/ux/113-como-ler-leigos-demais.md) e do Operacional (docs/ux/113-como-ler-leigos.md), aguardando o dono.
- 2026-11-23 14:41: E9.2 (setor no servidor) diagnosticada só por leitura: o servidor já preenche setorId igual a setores[].id quando o ref-sync gravou setor_quadro e o time tem quadro vigente nos 6 quadros com setor; em modo mock não manda setorId (ramo antigo). Causa provável no ambiente: dado de referência ausente ou modo mock. Conferência dos números pedida ao assistente (fila1684). O mock não gera setores: candidato a passo próprio.
- 2026-11-23 14:42: pedido do dono (literal): "preciso de todas as correcoes na hml com dados reais ate as 16h"
- 2026-11-23 14:42: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-4.md 4828eaf48a2f795153faf816db1f550683e90d2bb328f5d9207eeb78d4bfd80a
- 2026-11-23 14:42: E5.3 (QA do O4 e O7) aprovada em 442e20cb (outro repositório), mutantes M1 e M2 mortos; E5.2 (review) reprovada por A1 (teste do O7 sem valor; o mutante que troca saída por entrada sobrevive); E5.4 (UX) aprova o O4 e pede o eixo curto do O7 (O7-1). Volta única E5.5 ao react-frontend (A1 e O7-1). Pergunta P-113-PRAZO enviada ao dono (textos para leigos até 16h).
- 2026-11-23 14:43: E4.2 (O1 com o WIP de hoje) feita na worktree front-113-o1 (outro repositório): número grande = hoje.total; sem limite definido quando o limite é 0; Dias dentro do limite como linha secundária só com limite; 245 vitest do operacional e tsc verdes. Commit, push e carimbo pedidos (fila1685); review e QA rápidos depois.
- 2026-11-23 14:43: pedido do dono (literal): "na hml voce pode parar de mostrar o erro de mudanca de de creterio ele so vale para a producao"
- 2026-11-23 14:44: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-5.md 46a9eadf4683379fa9fab8653c5530f0fc4cad3f52627dfa7a1b90bc11a4f5f7
- 2026-11-23 14:44: E1.2 (react-frontend, textos para leigos do Operacional e explicação do O5 na tela, decisão 5a) aberta na worktree front-113-textos; entra no lote da homolog se ficar pronta até 15:20 (fila1687). Erro de mudança de critério na homolog: texto exato e efeito do ref-sync pedidos ao assistente (fila1686), sem mudar regra nem código.
- 2026-11-23 14:45: E10.1 (desenho da regra dos 20) feito: ADR 0039 proposta na worktree k592-min20 (contrato só com campos novos opcionais; aviso Amostra pequena: só {n} itens; marca de critério 113:amostra-pequena pela ref_versao_criterio; lotes L1 a L8; frases novas do CLAUDE.md e do briefing). Duas perguntas ao dono travam o começo: P-K592-1 (a partir de quantos itens o número aparece; recomendada: a partir de 1) e P-K592-2 (semáforo da meta, SLE, Monte Carlo e contagem do O15; recomendada: Monte Carlo, O15 e histograma entram com aviso; semáforo e SLE seguem exigindo 20). Feitas ao dono depois da homolog das 16h, porque o K-592 não cabe nela.
- 2026-11-23 14:46: E5.5 (volta do O4 e O7) feita: teste do O7 confere valores (mutante da saída morto); eixo do O7 com E e S e o mês uma vez (Barras.tsx com campo opcional eixo, aditivo); frase fixa acima do gráfico (O7-2 da UX, a mais). Commits pedidos (fila1688); revalidação rápida de review e QA depois.
- 2026-11-23 14:48: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-2.md 81e6dbf344f3691efc353f4e156b2ff830641414cee85904f7d4dc9874b08fde
- 2026-11-23 14:49: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-2.md e25ff09ba0bd0d2387e52102520494b2f25fa2f332769670bbc633fc9b3a597e
- 2026-11-23 14:49: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-3.md 76ed3bd6c75bb5e8a8eb291a239ca33b98d1af511f6bef394f5bcd456413603e
- 2026-11-23 14:49: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-3.md 52289d5c5e9efb0ccbca483d26f06274d759f60ca949d0c2194e7b4e94ee8c71
- 2026-11-23 14:49: ordens do dono pelo assistente: (1) foco nos erros do pedido 113 e desta tarde até terminar; (2) ao acabar, retomar sem novo aviso os itens não finalizados da última sessão (fila1679 e o resto pendente do pedido 112); (3) Remote Control liberado para a conta nova.
- 2026-11-23 14:50: correção do dono (literal): "o grafico de Tempo de ciclo esta ilegivel, preciso que mude ele para um grafico que seja mais claro a leitura"
- 2026-11-23 14:51: brief selado docs/briefs/113-como-ler-para-leigos-ux-designer-4.md cbea120619093cc6c6bcb777bf14e93b19feff60e5ad2c2372540413639e24c1
- 2026-11-23 14:51: correção do dono (literal): "P85 hoje comparado à janela anterior (01/03/2026 a 23/05/2026): −47%. essa mensagfem eu nao sei o que quer dizer, as coisas precisam ficar mais claras". Vai junto com o O3 (K-594): a comparação passa a dizer em palavras o que mudou, com os dois prazos em dias e se é melhor ou pior.
- 2026-11-23 14:52: E1.2 (textos para leigos do Operacional) feita na worktree front-113-textos (outro repositório): 11 cartões de fluxo, O5 (Mediana por item e Razão agregada conferidas no o5.ts), complementares e a Sustentação do Operacional (O17, S8 a S12), glossário p50, p85, p95, percentil e vazão; números inventados do documento retirados; 849 vitest e typecheck verdes. Falta: notas S1 a S7 e Espera invisível, linha Palavras usadas aqui e Ajuda, Meta e Cuidados (pergunta 1 do UX). Commit pedido (fila1690). E12.1 (UX do O3) feita: histograma por faixa de dias com as linhas Tempo típico e Prazo seguro; precisa das faixas pela biblioteca T2.5 e de uma propriedade nova no Barras; não cabe na homolog das 16h.
- 2026-11-23 14:53: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-6.md 179c2930abfcf3ac35adbfc079d8bb64a39a1fba9e93dc1ff9357680e678bf16
- 2026-11-23 14:53: resposta do dono (literal): "A" à pergunta 6 (gráfico do Tempo de ciclo): lida como 6a, barras por faixa de dias com Tempo típico e Prazo seguro, sem o P95 no gráfico (P95 só na tabela).
- 2026-11-23 14:54: resposta do dono (literal): "6a" (confirma o A anterior: Tempo de ciclo em barras por faixa de dias, Tempo típico e Prazo seguro, sem o P95 no gráfico).
- 2026-11-23 14:54: E5.6 (revalidação do review do O4 e O7) aprovada em 00baf61d; E4.3 (review do O1) aprovado em cb10bae0, com A1 recomendado (sem limite, o cartão ainda mostra a linha Limite em 0 e a faixa acima do limite; anterior ao K-587) e A2 (limite anulável no contrato); E4.4 (QA do O1) reprovada pelo A1 (teste do número grande não pega o mutante); volta E4.5 ao react-frontend. Assistente autorizado a rodar prettier só em termos.ts (fila1691).
- 2026-11-23 14:55: E4.5 (volta do teste do O1) feita: o teste lê o número visível (5, diferente de dias dentro do limite 3); o mutante cai. Commits pedidos (fila1692); revalidação do QA depois.
- 2026-11-23 14:56: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-4.md e0dbbd823118a99173fe3173ad215fe06586e8b2c2d1d0adf54accf0704d383a
- 2026-11-23 14:56: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-4.md df1d5a3b0a04255d91f501cfabf0a899219dfe2a41188ead0ad74aa8cec54552
- 2026-11-23 14:57: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-5.md 50e4d55230f69d1761f69aef4cf0d51a6f5175b5cc2647b835ad31ea1c92c97b
- 2026-11-23 14:57: textos do Operacional commitados no front (aca608e6, outro repositório) com carimbo; portões E1.3 review e E1.4 QA lançados. O1 com pareceres e teste commitados (39c4b4b2); revalidação do QA E4.6 lançada. Falta a revalidação do QA do O4 e O7 (E5.7) em curso.
- 2026-11-23 15:00: E4.6 (revalidação do QA do O1) aprovada em 39c4b4b2: mutante do A1 morto; A2 recomendado (e2e OP-09 não confere o número grande) vira cartão. O1 verde; MR pedido (fila1693).
- 2026-11-23 15:00: correção do dono pelo assistente (~15h, depois da homolog das 16h): nos gráficos de barras empilhadas por categoria (ex.: S3 Volume mensal por prioridade, P1 a P5), trocar hachuras e padrões por cores sólidas distintas, com legenda; vale para todo gráfico desse tipo (inclui O4 e O7); acessibilidade por contraste, rótulo e tabela; a barra Em andamento pode manter tratamento diferente. Achado no S3: a frase diz 175 chamados em out/2026 com 11 por cento em P1 e P2, mas a barra vai até ~125; conferir o recorte (mudança de critério de 19/11).
- 2026-11-23 15:01: correção do dono (literal, chegou partida em duas mensagens): "outra correcao, apenas a categoria incidente deve ser levada em conta no acelerato, as demais requicisao, problema e requisicao nao deve entrar na aba sustentacao"
- 2026-11-23 15:01: E1.3 (review dos textos do Operacional) aprovado em aca608e6: só texto; O5 confere com o5.ts; termos explicados; A1 (O26 perdeu o nunca quem) e A2 (O10 diz até hoje, o cálculo vai até a data de corte) recomendados, entram na rodada seguinte dos textos. Testes não rodados pela carga (11); ficam com o QA E1.4.
- 2026-11-23 15:02: brief selado docs/briefs/113-como-ler-para-leigos-software-architect-3.md 4274dab126e4f1d1bbb721f175a448d64957cf50c6fc946dbed7e62fad0a98f9
- 2026-11-23 15:03: E1.4 (QA dos textos do Operacional) aprovado em aca608e6 (673 vitest); A1 recomendado: o O19 mantém a palavra responsável (já existia), que o verificarSemPessoa barra se aparecer no main. Textos verdes; MR e entrada no lote pedidos (fila1694). E15.1 (arquiteto, Acelerato só Incidente) aberta na worktree k597-incidente.
- 2026-11-23 15:03: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-7.md 2a05e9a8c3b22766357ff22ff399da23d2306c31404623c0387ef5131677c7e0
- 2026-11-23 15:04: E5.7 (revalidação do QA do O4 e O7) reprovada em 00baf61d: a 375 px os meses do eixo do O7 se sobrepõem e out/2026 fica cortado (bug K-589-2, médio); 1280 px certo; outros gráficos do Barras sem mudança. Volta E5.8 ao react-frontend (eixo a 375 px). Lote único do front disparado pelo assistente com D, A, B e E; A sai do merge e entra numa segunda subida depois da correção (fila1695).
- 2026-11-23 15:05: erro de critério da homolog resolvido pela operação: o dono rodou o ref-sync (nada mudou) e a coleta do Acelerato com --reconhecer-mudanca no pod da API da homolog: estado ok, coleta 25 (6344 chamados lidos, 1069 inseridos), projeção 26. A coleta avisou 628 chamados SSSC fora das organizações do recorte (ADR 0023 item 5), pergunta ao dono depois das 16h; contagens fora_dominio_workflow 1166 e natureza_sem_prefixo 1045 vão à análise do arquiteto junto com o K-597 (só Incidente).
- 2026-11-23 15:07: E5.8 (eixo do O7 a 375 px) feita: só Barras.tsx, mês sem o ano quando a barra tem menos de 36 px; 0 sobreposição e 0 fora do SVG a 375 e a 1280 px; semanal 23 de 23 e OP-14 verdes. Commits pedidos (fila1696); revalidação do QA depois.
- 2026-11-23 15:08: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-6.md bad62ab8b99b4c2f087db60e7d89ba6a3b3a04d763f83e0cf667b3ee2d7e5e5d
- 2026-11-23 15:08: E5.9 (revalidação do QA do eixo do O7) lançada em 1d558d1c. E15.1 (desenho do Acelerato só Incidente) feito: docs/architecture/113-acelerato-so-incidente.md na worktree k597-incidente; filtro único em selecionarAC (comum.ts) por natureza incidente (prefixos SSSC-I); O17 e S8 perdem o filtro próprio; marca 113:acelerato-so-incidente; lotes L1, L2 (node-backend), L3a e L3b (react-frontend com UX), L4 (QA). Para o dono, depois das 16h: P-113-INC-2 (o S7 segue a 7a e pode cair perto de zero, ou vira exceção) e o aviso de que saem também as categorias sem natureza (desenvolvimento, GMUD, Outros).
- 2026-11-23 15:16: correção do dono pelo assistente (15:16): o P50 segue a mesma régua do P85 e do P95: 50 de cada 100 itens terminaram em até este tempo (ou seja, metade; tempo típico), em termos.ts e em toda frase-resumo, legenda ou Como ler; como correção seguinte, de preferência na segunda subida.
- 2026-11-23 15:16: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-8.md 1355537047d6fcc9931f5b2c53e939b1b9dc63749b5a88812f53fac2108ec11a
- 2026-11-23 15:17: E2.1 (react-frontend, P50 na mesma régua do P85 e do P95) aberta na worktree front-113-p50, a partir da branch dos textos (416e983, outro repositório); vai na segunda subida com o O4 e o O7.
- 2026-11-23 15:19: E5.9 (revalidação do QA do O7) aprovada em 1d558d1c: eixo sem sobreposição a 375 e a 1280 px; bug K-589-2 fechado. O4 e O7 verdes; MR e lote da segunda subida pedidos (fila1697).
- 2026-11-23 15:23: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-9.md f3b106e14897b0ebf071077bee9884d9dc6ff155e2ab7e09187f84fbe42f60cc
- 2026-11-23 15:23: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-10.md d795dc007c1dad387d328c6ba181352618c54fc7553e5c57c6dcca11facad843
- 2026-11-23 15:23: brief selado docs/briefs/113-como-ler-para-leigos-software-architect-4.md 453dab1a9137cf17c6f25fbe1cb7d5c87709f13751cc641c640fc2b2684dcb52
- 2026-11-23 15:23: ordem do dono pelo assistente (15:22): acelerar, usar 4 agentes em paralelo nas correções que não mexem nos lotes do 113 em curso: cores sólidas, frase do S3, pergunta dos 628 chamados SSSC e contagens da coleta, investigação do Sem tipo nas horas por tipo (17 por cento das horas com type_id nulo) e o P50. Nunca dois pronto juntos; e2e serial; pesados pela fila do assistente.
- 2026-11-23 15:26: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-5.md 57301e3ceeee6db45cdf39c568ed0b740367a9ac087f7c33653a3056f5eb5229
- 2026-11-23 15:26: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-7.md a946d42770d083c6276abee49fd7c9e671c36580be35bbb4398dbb74cfd9cccd
- 2026-11-23 15:26: P50 na mesma régua commitado no front (2ff08ea2, outro repositório) e carimbo; portões E2.2 review e E2.3 QA lançados; o MR só entra depois do E (!108).
- 2026-11-23 15:27: decisão 8a gravada; aviso na tela vira K-598. E15.2 (análise das contagens e do Sem tipo) feita: fora_dominio_workflow 1166 conta etapas com workflow fora da lista (afeta o S11; levantar os workflows e atualizar a lista); natureza_sem_prefixo 1045 conta versões sem prefixo SSSC-I ou R (saem pela 7a); chamado_sem_etapas 373 (só medir); fora_dominio_tipo_prioridade 214 não afeta número. Sem tipo: causa provável é a coluna type_id criada sem preencher o passado (migração 0029), confirmar com a consulta QB (K-599). Consultas QA1 e QB só de contagem enviadas ao assistente (fila1701).
- 2026-11-23 15:28: lote da primeira subida: EST-02 caiu, uma das 9 falhas conhecidas da develop do front (corrigidas pelo K-572, ainda fora); assistente segue com a regra das 9 (fila1702).
- 2026-11-23 15:29: E2.2 (review do P50) reprovado em 2ff08ea2 (outro repositório): A1 bloqueante, o termo genérico mediana (termos.ts:89) passou a falar de tempo e fica errado para a vazão e a eficiência; voltar ao texto de 416e983; A2 recomendado (título de teste). Volta depois do QA E2.3.
- 2026-11-23 15:30: E13.1 (cores sólidas) feita na worktree front-113-cores (outro repositório): Barras empilhado ou percentual sempre liso; marcaDoTipo com 9 cores distintas; séries 8 a 10 novas nos temas; contraste calculado acima de 4,5:1; testes ajustados e 1 novo; e2e de a11y não rodado pela carga. Commit pedido (fila1703); portões depois.
- 2026-11-23 15:30: E14.1 (frase do S3) feita na worktree front-113-s3 (outro repositório): a frase usa meses.total (todo chamado aberto no mês) e as barras só os de prioridade P1 a P5; a frase passa a dizer quantos ficam fora das barras e que a porcentagem é sobre o total; causa provável a confirmar com dado real (cerca de 50 chamados sem P1 a P5 em out/2026; a regra só Incidente, 7a, pode mudar isso). Commit pedido (fila1704).
- 2026-11-23 15:35: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-11.md 399be6c7d5bdbe7d300255d69fbc8e812f0e70a06a59226944d1383ad8f243ed
- 2026-11-23 15:35: E2.3 (QA do P50) aprovado em 2ff08ea2 (888 vitest; nenhuma palavra de pessoa), com A1 a A3 (outras frases de percentil fora da régua). Volta única E2.4 ao react-frontend: review A1 (mediana genérica de volta) e as frases do QA, que são do mesmo pedido do dono.
- 2026-11-23 15:36: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-6.md 06a5fb8c7f489c7986828bb1450e94d9bb23eb319baefdd79bda862d4ed7923d
- 2026-11-23 15:36: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-8.md 9b5f47def865423bf26c8bc3e3299f3d2755651fbf852ac98b2dddab43adad12
- 2026-11-23 15:36: brief selado docs/briefs/113-como-ler-para-leigos-ux-designer-5.md 39955a48f5a74f5877e1a2c794af2f67d6c3bc9124c3ffee01099cfd934226b8
- 2026-11-23 15:37: E2.4 (volta do P50) feita: mediana genérica de volta ao texto anterior; chance de meio a meio, metade das semanas e 85 por cento dos projetos na régua N de cada 100; título de teste; vitest não rodado pela carga (o assistente roda antes do commit, fila1705). Cores sólidas commitadas (6dc71fb5) e S3 (aeaa41f8), outro repositório; portões E13.2 review, E13.3 QA e E13.4 UX das cores lançados; S3 depois.
- 2026-11-23 15:38: E13.4 (UX das cores sólidas) aprovado com ressalvas: A1 alto (borda fina na cor da superfície entre segmentos), A2 médio (cores próximas para daltonismo, medir no QA), A4 médio (a 7ª série repete a 1ª; usar 8 a 10), A3 decisão do dono (P1 a P5 sem noção de mais forte), A5 (Em andamento com listras). Volta única depois do review e do QA.
- 2026-11-23 15:41: E13.2 (review das cores sólidas) reprovado em 6dc71fb5 (outro repositório): A1 bloqueante, no O15 as 3 séries usam a mesma cor e só o padrão as separava; com o liso forçado ficam iguais; A2 a A4 recomendados (A4 igual ao A4 da UX). Volta única depois do QA E13.3.
- 2026-11-23 15:46: lote da primeira subida (D, B e E sobre a develop do front 3724f518, outro repositório): pronto rc 0, e2e com 279 passados e só as 3 falhas conhecidas do K-572; merge, promoção e publicação liberados (fila1706).
- 2026-11-23 15:49: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-7.md 07ce58c2da385c35b90fd65ef62a2ddc16c64f0a7e412a9f4b945d90d4b77c14
- 2026-11-23 15:50: P50 com a volta commitado (4f40cc65, outro repositório; 711 vitest); revalidação do review E2.5 lançada.
- 2026-11-23 15:51: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-12.md 4a08b2c8cfe9fc8e7533c8228877a0e48577c82ad20911f0f9fc2d48dad7b501
- 2026-11-23 15:51: E2.5 (revalidação do review do P50) segue reprovada em 4f40cc65: A1 e A2 resolvidos, mas a frase nova do T6 só vale para a tabela de prazo (A3 e A4); volta E2.6 com a frase sugerida pelo review.
- 2026-11-23 15:53: E2.6 (frase do T6) feita: prazo no P50 ou antes e quantidade no P50 ou mais, nos dois lugares; 422 vitest. Commit pedido (fila1708).
- 2026-11-23 15:54: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-8.md cef8fc00244993836daa7da391399bf33e22fbc3a5abab68add84b5f2e1d6d2c
- 2026-11-23 15:54: P50 com a frase do T6 commitado (541c2ea0, outro repositório); revalidação E2.7 do review lançada.
- 2026-11-23 15:55: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-13.md b9d300a923ae51f164effd8cb9f5d0bb0908cef738541f10d9cf7417937655f1
- 2026-11-23 15:55: E13.3 (QA das cores sólidas) reprovado em 6dc71fb5 (outro repositório): A1 bloqueante, segmentos vizinhos com contraste de 1,02 a 2,01:1 sem borda; 370 vitest e 45 e2e de a11y verdes; mutante morto. Volta única E13.5 ao react-frontend com os bloqueantes do review (O15), do QA e da UX (borda) e a repetição de cor a partir da 7ª série; cores distintas mantidas em P1 a P5 até a resposta da pergunta 9.
- 2026-11-23 15:55: E2.7 (revalidação do review do P50) aprovada em 541c2ea0 (outro repositório). P50 verde; MR e lote da terceira subida pedidos (fila1709).
- 2026-11-23 16:00: primeira subida mesclada na develop do front (86fa6743, outro repositório): D (!106), B (!107, O1 com o WIP de hoje) e E (!108, textos para leigos do Operacional com o O5); promoção à homolog e publicação com o assistente.
- 2026-11-23 16:03: consulta QB (Sem tipo nas horas) rodada pelo dono na homolog, só leitura: D 10,3 por cento das horas em cards cujo último registro coletado não tem type_id; J 5,2 por cento com type_id mas sem categoria (tipo não mapeado na referência); nenhuma hora por coluna antiga, card fora da base ou falha da janela diária. Hipótese da coluna antiga descartada. Próximo passo (K-599, depois das subidas): contar J por type_id para mapear os tipos que faltam na referência e conferir se os cards de D estão sem tipo no próprio BusinessMap.
- 2026-11-23 16:05: consulta QA1 (Acelerato) rodada pelo dono na homolog, só leitura: 6150 chamados; incidentes 2657 (2426 com fluxo, 92 com fluxo múltiplo, 139 sem etapas); requisições 2562; sem natureza 931, dos quais os 368 com workflow fora do domínio. Diagnóstico: os 368 de workflow fora da lista são todos sem natureza e saem com a regra só Incidente (7a), então não é preciso atualizar a lista de workflows; restam 139 incidentes sem etapas (5,2 por cento) que ficam fora do PROC e sem nível de resolução, a medir depois da 7a.
- 2026-11-23 16:06: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-14.md 93dda79f767f24e4cc02d3b055ef254e70c294152d8fc6bfcd90d9fc49ba9ae3
- 2026-11-23 16:06: E13.5 (volta das cores) feita: O15 com 3 cores; borda de 2 px na cor da superfície no empilhado; corNaPosicao sem repetir até a 10ª série; 38 testes verdes. Achado: web/src/app/app.test.tsx:134 espera o cabeçalho Itens concluídos no O4, que sumiu com o O4 empilhado (K-588): o pronto do lote do A deve cair; correção E5.10 ao react-frontend e aviso ao assistente (fila1710).
- 2026-11-23 16:07: publicação da homolog do front (pipeline 192788, homolog 7d0ac80c) com sucesso, mas o nome do bundle não mudou (index-DIQdbvQM.js antes e depois): conferência pedida antes de avisar o dono (fila1711).
- 2026-11-23 16:07: primeira subida NO AR na homolog do front (homolog 7d0ac80c contém 86fa6743; deploy 16:05): textos novos e o O1 com o WIP de hoje conferidos nos pedaços do bundle carregados sob demanda. O aviso do publicar.sh só olhava o bundle principal (o assistente corrige).
- 2026-11-23 16:16: lote do A (O4/O7) caiu só no app.test.tsx do O4 (2255 testes verdes; previsto), parado; roda de novo depois do commit da E5.10. Lote do F (P50) com conflito em termos.ts e operacional/notas.ts contra a develop do front (o E entrou por squash e o F nasceu dos commits dele); merge com o lado do F e conferência do diff pedidos ao assistente (fila1713).
- 2026-11-23 16:21: E5.10 (teste do app do O4) feita: app.test.tsx exige o cabeçalho Categoria e as colunas por tipo, e que Itens concluídos não exista mais; 23 de 23; suíte completa não terminou pela carga (o pronto do lote roda). Commit e novo lote do A pedidos (fila1714).
- 2026-11-23 16:22: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-9.md c691dc9ce081f6a39bcd4e8c515d853de040bb7d2e80c71c69599a30106e3e41
- 2026-11-23 16:22: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-9.md 6e3e17bc8bdc3ff781b2f677acdde7053c3f1f06db8879ee3e86fe454e6d6adf
- 2026-11-23 16:22: aviso do vigia (time parado, primeiro K-235): por ordem do dono as correções do 113 vêm antes; o time segue nelas. Portões do S3 lançados: E14.2 review e E14.3 QA em aeaa41f8 (outro repositório).
- 2026-11-23 16:23: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-10.md cb2474cff914d4ee31a70173f98325c623937ef26604240dc339a6232d135af3
- 2026-11-23 16:24: A com o teste do app commitado (ccfcd436, outro repositório), lote enfileirado depois do F; revalidação do QA E5.11 lançada. G com a volta commitada (9e8916ed) e o A mesclado nela (0068d2bd); revalidações da G depois dos portões do S3.
- 2026-11-23 16:30: E5.11 (revalidação do QA do A) aprovada em ccfcd436 (outro repositório). O4 e O7 verdes nos portões; merge liberado com o lote verde (fila1716).
- 2026-11-23 16:31: correção do dono pelo assistente (~16h25), aba Apontamento: dois modos de recorte que se excluem: por projeto (todos os apontamentos de todas as pessoas que trabalharam no projeto, de qualquer setor ou equipe) ou por setor e equipe (só as pessoas daquele time e os apontamentos delas, em qualquer projeto); ao escolher um modo, os filtros do outro ficam desabilitados ou limpos, com uma frase dizendo por quê; os demais filtros valem para os dois.
- 2026-11-23 16:31: brief selado docs/briefs/113-como-ler-para-leigos-software-architect-5.md e3cf17fd0647c4988f32c139b9baeda3206676291ab9e43633042e922633b736
- 2026-11-23 16:32: E16.1 (arquiteto, plano dos dois modos do Apontamento) aberta na worktree k600-apont. Lote do F com pronto rc 0 às 16:29, e2e rodando; o A vem depois.
- 2026-11-23 16:32: E14.2 (review do S3) aprovado em aeaa41f8 (outro repositório): números só do DTO, frase igual à antiga quando as barras somam o total; A1 e A2 recomendados (caso de teste sem diferença; ramo inútil no teste). Falta o QA E14.3.
- 2026-11-23 16:33: E14.3 (QA do S3) aprovado em aeaa41f8 (outro repositório): 37 testes; casos de barras iguais ao total e mês sem chamados conferidos numa cópia; mutante morto; A1 recomendado (esses casos sem teste no head). S3 verde; MR e lote depois do A pedidos (fila1717). Ficam para revalidar as cores sólidas (G).
- 2026-11-23 16:33: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-10.md 8c91188f4898b888a5b009be487a81b0fcca56ee492c7b082074133ba29ba281
- 2026-11-23 16:34: brief selado docs/briefs/113-como-ler-para-leigos-qa-engineer-11.md 65dba0adbabe54bdcbd905f598cab4184f17cf2a93727d5ea42b4fd585220fca
- 2026-11-23 16:34: brief selado docs/briefs/113-como-ler-para-leigos-ux-designer-6.md 865cbf75de79a21c7aabc0f811928462986b35967f345b5ad5022777910b3512
- 2026-11-23 16:34: revalidações das cores sólidas lançadas no head 0068d2bd (outro repositório): E13.6 review, E13.7 QA, E13.8 UX.
- 2026-11-23 16:36: E16.1 (plano dos dois modos do Apontamento) feito: docs/architecture/113-apontamento-dois-modos.md na worktree k600-apont. Hoje o filtro de equipe e setor olha o card, não a pessoa; a base não guarda a equipe de cada pessoa. Contrato ganha modo opcional (projeto ou equipe); nove lotes, com parecer de segurança antes do banco. Pergunta ao dono P-K600-1 (quem é pessoa da equipe; recomendada V1: responsável por algum card da equipe nos últimos 12 meses).
- 2026-11-23 16:37: brief selado docs/briefs/113-como-ler-para-leigos-react-frontend-15.md 30740ba1201565fbf837c0433aab4903bc4c24b48fcbff899f149c2ed961ecbb
- 2026-11-23 16:37: E13.6 (revalidação do review das cores) segue reprovada em 0068d2bd: o código resolveu O15, borda e cores, mas o teste do O15 não chegou ao commit (A5 bloqueante); A6 e A7 recomendados. Volta E13.9 ao react-frontend (só testes).
- 2026-11-23 16:40: E13.9 (testes das cores) feita: O15 com 3 preenchimentos conferidos pela legenda, corNaPosicao sem repetir até a 9ª, borda var(--superficie) no empilhado; commit pedido (fila1718); revalidação do review depois.
- 2026-11-23 16:42: brief selado docs/briefs/113-como-ler-para-leigos-tech-lead-11.md b771bd83b27c3aa04b242466e6be836c8420f08c607d4fc0784b02cd28e2a765
- 2026-11-23 16:42: testes das cores commitados (ebcc0642, outro repositório; 69 verdes); revalidação E13.10 do review lançada; QA E13.7 ainda rodando.
- 2026-11-23 16:46: E13.10 (segunda revalidação do review das cores) aprovada em ebcc0642 (outro repositório): A5 a A7 resolvidos; mutante do O15 morto. Falta o QA E13.7.
- 2026-11-23 16:47: E13.7 (revalidação do QA das cores) aprovada em ebcc0642 (outro repositório): borda separa os segmentos (contraste com a borda de 3,06 a 8,47); 332 vitest e 45 e2e de a11y. Cores sólidas verdes; MR e lote depois do H pedidos (fila1719). Ordem das subidas: F, A, H, G.
- 2026-11-23 16:48: brief selado docs/briefs/113-como-ler-para-leigos-node-backend-2.md b12bfce3935526fdc8b5cbcde8f798fc7f70bc63db1f0b0f581a9b77d6fb9ff3
- 2026-11-23 16:48: aviso do vigia (time parado, K-235): o K-235 L3 espera o commit do controle.ts na fila do assistente (fila1679, item 4), retomada depois das subidas do 113 por ordem do dono. Para o time não parar, abri o K-597 L1 e L2 (E15.3, node-backend, worktree k597-l1), que não depende do dono.
- 2026-11-23 16:52: F (P50 na mesma régua) mesclado na develop do front (!110, 7eadd322, outro repositório): pronto rc 0, e2e com 183 passados e só a falha conhecida EST-02. Promoção e publicação com o assistente; depois o A, o H e a G.
