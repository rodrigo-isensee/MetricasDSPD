# Pedido 105: fechar as melhorias recomendadas até 16/11

- **Modo:** implementar
- **Objetivo:** fechar os cartões de melhoria recomendados pelas revisões nas operacionais, na Sustentação e no Apontamento, e as branches prontas que só esperam a develop, até 16/11, como o dono pediu.
- **Clareza:** 2 confirmado; 2 técnico; 0 suposição; 0 perguntas
- **Depende de:** nenhum

## Escopo
- E1. Recomendados das métricas operacionais e de dados (K-348 O21, K-352 O16, K-353 O8, K-354 D1a e D1b) · `confirmado`
- E2. Branches prontas do 097 que só esperam a develop e o PR (K-341, K-334, K-344) · `confirmado`
- E3. Demais recomendados de tela e de testes (K-329, K-300, K-298, K-351, K-357, K-361) · `técnico`
- E4. Retrospectiva do pedido · `técnico`
- E5. Fechar os PRs do 099 que voltam do CI (O12, PR 451, e os seguintes), porque o brief do 099 não cabe mais no teto · `técnico`
- E6. Motivos da Sustentação com dado real depois do D1b: D2 (S5, S6, S7), D6 (S11) e D5b (motivo da Pendente no S9), conforme docs da noite do 099 e as decisões L15 a L20 da lista da manhã · `confirmado`

- E7. O15, O18 e O24 com caminho para dado real: O15 pela coluna do card pai na abertura do bug (regra do dono), O18 pelo tipo de vínculo, O24 pelas etiquetas de classe de serviço (decisão do dono); análise e consulta primeiro · `confirmado`

## Fora do escopo
- O14: depende de campos no quadro (WS1, pessoas) · `confirmado`
- O22: sem fonte por privacidade; EI_SUST: cálculo a definir com o dono · `confirmado`

## Critérios de pronto
- Cada cartão com review e QA aprovados, CI verde e PR mesclado na develop · `confirmado`

## Etapas
- E1.1 (node-backend): K-348, K-352 e K-353, recomendados do O21, O16 e O8 numa branch só.
- E1.2 (tech-lead): review da E1.1.
- E1.3 (qa-engineer): QA da E1.1, no mesmo head.
- E1.4 (node-backend): CI vermelho da E1.1 (af433a56): cobertura do contratos e caso b do o16 pg.
- E1.5 (node-backend): superRefine do resultadoO8 alinhado à L24 (a) do K-359.
- E1.6 (node-backend): format:check vermelho em 07c534d6 (dois arquivos do contratos).
- E1.7 (node-backend): Recomendados trazem a develop (com o K-359) e o caso d2 do pg segue a regra por tipo.
- E1.8 (tech-lead): delta do review dos recomendados (91043934).
- E1.9 (qa-engineer): delta do QA dos recomendados (91043934).
- E1.10 (node-backend): Recomendados (PR 457) trazem a develop com o O12.
- E1.11 (node-backend): Recomendados (PR 457) trazem a develop de novo.
- E2.1 (jarvis): K-341, K-334 e K-344 trazem a develop pelas etapas E4.162 a E4.164 do pedido 097, onde já estão os pareceres.
- E3.1 (react-frontend): K-362: teste do destino do item O12 da faixa de atenção.
- E3.2 (tech-lead): review do K-362.
- E3.3 (qa-engineer): QA do K-362.
- E3.4 (react-frontend): K-329: Catálogo com 62 métricas no parágrafo e contador N de 65 linhas (decisão 30a do dono).
- E3.5 (tech-lead): review do K-329.
- E3.6 (qa-engineer): QA do K-329.
- E3.7 (ux-designer): UX: K-357, A1 do QA do K-329 e K-361 (especificações).
- E3.8 (tech-lead): Commit e envio das especificações de UX da E3.7.
- E3.9 (react-frontend): K-361: nota do tipo sem tamanho no O8, pela especificação docs/ux/105-k361-o8-sem-tamanho.md.
- E3.10 (react-frontend): K-329 (PR 458) vermelho no e2e COMP-03: o teste ainda espera "65 de 65 métricas".
- E3.11 (tech-lead): delta do review do K-329 (bc33d5ea).
- E3.12 (qa-engineer): delta do QA do K-329 (bc33d5ea).
- E3.13 (react-frontend): K-362 (PR 456) traz a develop com o O12.
- E3.14 (tech-lead): review do K-361.
- E3.15 (qa-engineer): QA do K-361.
- E3.16 (ux-designer): revisão de UX do K-361.
- E3.17 (react-frontend): K-361 volta 1: A1 bloqueante do QA, R-1 a R-3 do UX e A1 do review.
- E3.18 (tech-lead): delta tech-lead do K-361 (9183853f).
- E3.19 (qa-engineer): delta qa-engineer do K-361 (9183853f).
- E3.20 (ux-designer): delta ux-designer do K-361 (9183853f).
- E3.21 (tech-lead): Commit da atualização do parecer de UX do K-361.
- E3.22 (react-frontend): K-363 (CA-19 instável) e K-364 (legenda de Barras sem série vazia).
- E3.23 (tech-lead): tech-lead do K-363 e K-364.
- E3.24 (qa-engineer): qa-engineer do K-363 e K-364.
- E3.25 (react-frontend): K-364 volta 1: teste da série só com zero (A1 bloqueante do QA) e do padrão recalculado (A2 do review).
- E3.26 (tech-lead): delta tech-lead do K-363 e K-364 (ee8d42c8).
- E3.27 (qa-engineer): delta qa-engineer do K-363 e K-364 (ee8d42c8).
- E3.28 (react-frontend): traz a develop (feature/105-k361-o8-sem-tamanho).
- E3.29 (tech-lead): integração: CHANGELOG das quatro branches.
- E3.30 (node-backend): K-354: recomendados do D1a e do D1b.
- E3.31 (react-frontend): K-351: texto do S1 sobre tempo útil e corrido.
- E3.32 (tech-lead): tech-lead do K-354 (e55be58e).
- E3.33 (qa-engineer): qa-engineer do K-354 (e55be58e).
- E3.34 (node-backend): K-360: consulta do O20 com dois quadros.
- E3.35 (tech-lead): tech-lead do K-351 (8a576277).
- E3.36 (qa-engineer): qa-engineer do K-351 (8a576277).
- E3.37 (ux-designer): revisão de UX do K-351 (8a576277).
- E3.38 (tech-lead): K-363/K-364: traz a develop (CHANGELOG).
- E3.39 (react-frontend): K-351: textos da revisão de UX.
- E3.40 (tech-lead): tech-lead: K-351 revalida o delta (374589e9).
- E3.41 (qa-engineer): qa-engineer: K-351 revalida o delta (374589e9).
- E3.42 (software-architect): K-367: GRANT da view de transição canônica.
- E3.43 (tech-lead): K-351: traz a develop (CHANGELOG).
- E3.44 (ux-designer): K-366: cor das barras quando uma série some.
- E3.45 (node-backend): K-354 item 1: contadores por chamado distinto (decisão A).
- E3.46 (tech-lead): tech-lead do K-354 contadores (6b1ae7b7).
- E3.47 (qa-engineer): qa-engineer do K-354 contadores (6b1ae7b7).
- E3.48 (react-frontend): texto do registro posterior no S1 e no S2 (decisões A e B).
- E3.49 (react-frontend): registro posterior: nota do contrato e S12.
- E3.50 (tech-lead): tech-lead do texto de registro posterior (f78a493b).
- E3.51 (qa-engineer): qa-engineer do texto de registro posterior (f78a493b).
- E3.52 (ux-designer): revisão de UX do texto de registro posterior.
- E3.53 (react-frontend): registro posterior: ressalvas da revisão de UX.
- E3.54 (tech-lead): tech-lead: registro posterior revalida (085b5f0b).
- E3.55 (qa-engineer): qa-engineer: registro posterior revalida (085b5f0b).
- E3.56 (tech-lead): corrige o pedido no frontmatter do parecer de review.
- E3.57 (devops-engineer): K-369: db-backup.sh respeita PG_PORT.
- E3.58 (tech-lead): tech-lead do K-369 (c87f45f8).
- E3.59 (qa-engineer): qa-engineer do K-369 (c87f45f8).
- E3.60 (react-frontend): recomendados de teste da tela (T2 n=20 e texto do S1).
- E3.61 (tech-lead): tech-lead dos testes recomendados da tela (9592ebe2).
- E3.62 (qa-engineer): qa-engineer dos testes recomendados da tela (9592ebe2).
- E3.63 (security-engineer): segurança do K-369 (c87f45f8).
- E3.64 (tech-lead): integração: CHANGELOG dos PRs 471, 473 e 474.
- E4.1 (agile-coach): rascunho da retrospectiva do pedido 105.
- E4.2 (agile-coach): atualiza o rascunho da retrospectiva do pedido 105.
- E5.1 (react-frontend): O12 (PR 451, a3eb8ae3) vermelho no e2e: b12-fluxo.spec.ts:231 B3-002 não acha o link "Ver O12" na faixa de atenção do painel semanal.
- E5.2 (node-backend): K-359 (PR 450) traz a develop.
- E5.3 (tech-lead): delta do review do O12 depois do conserto do e2e (a021a14b).
- E5.4 (qa-engineer): delta do QA do O12 depois do conserto do e2e (a021a14b).
- E5.5 (node-backend): O12 (PR 451) traz a develop com o K-359.
- E5.6 (node-backend): D1b (PR 452) traz a develop.
- E5.7 (tech-lead): promoção develop -> homolog e PR de release.
- E5.8 (devops-engineer): roteiro do dono para a release 105.
- E5.9 (tech-lead): como os chamados antigos ganham o fluxo do D2.
- E5.10 (devops-engineer): roteiro da release 105 com o passo do fluxo.
- E5.11 (devops-engineer): roteiro roda numa pasta própria da main.
- E5.12 (tech-lead): prepara os textos da release 105.
- E5.13 (tech-lead): homolog atrás da main antes da release 105.
- E5.14 (tech-lead): tech-lead da release 105.
- E5.15 (security-engineer): security-engineer da release 105.
- E5.16 (qa-engineer): qa-engineer da release 105.
- E5.17 (devops-engineer): devops-engineer da release 105.
- E5.18 (tech-lead): release 105: CHANGELOG e roteiro pelos achados dos portões.
- E5.19 (devops-engineer): release 105: roteiro pelos achados dos portões.
- E5.20 (tech-lead): review revalida a release 105 depois dos ajustes de texto.
- E5.21 (tech-lead): mescla a release 105 na homolog (PR 472).
- E5.22 (tech-lead): integra o upgrade do Forge 0.47.1.
- E5.23 (security-engineer): security-engineer de forge/upgrade-0.47.1 (0e73cb6e).
- E5.24 (qa-engineer): qa-engineer de forge/upgrade-0.47.1 (0e73cb6e).
- E5.25 (devops-engineer): devops-engineer de forge/upgrade-0.47.1 (0e73cb6e).
- E6.1 (node-backend): D2: S5, S6 e S7 com dado real sobre os domínios do D1b.
- E6.2 (node-backend): D2 com as respostas do dono às P1 a P3.
- E6.3 (tech-lead): review do D2 (S5, S6, S7).
- E6.4 (qa-engineer): QA do D2 (S5, S6, S7).
- E6.5 (node-backend): CI vermelho do D2 (aebccf9b): cobertura do server e paridade do acelerato-l9c pg.
- E6.6 (node-backend): CI do D2 (c0f5d0d7): docs de contratos e fotografias desatualizadas.
- E6.7 (ux-designer): Revisão de UX da tela do D2 (S5, S6, S7).
- E6.8 (node-backend): D2: ajustes do UX (U1 a U6), nota do S3 (A2) e limpeza (A3, A4) numa rodada só.
- E6.9 (tech-lead): delta do review do D2 (8c494dcb).
- E6.10 (qa-engineer): delta do QA do D2 (8c494dcb).
- E6.11 (node-backend): D2 traz a develop (com o D1b mesclado) e corrige o A5 de docs/api.
- E6.12 (tech-lead): D2: revalida o parecer depois da develop.
- E6.13 (qa-engineer): D2: revalida o parecer depois da develop.
- E6.14 (tech-lead): tech-lead: D2 revalida o merge do O18 (3054dbbb).
- E6.15 (qa-engineer): qa-engineer: D2 revalida o merge do O18 (3054dbbb).
- E6.16 (node-backend): D2: comando que preenche o fluxo dos chamados já projetados.
- E6.17 (tech-lead): tech-lead do ac:reprojetar-fluxo (01bcc5c6).
- E6.18 (qa-engineer): qa-engineer do ac:reprojetar-fluxo (01bcc5c6).
- E6.19 (security-engineer): security-engineer do ac:reprojetar-fluxo (01bcc5c6).
- E6.20 (node-backend): ac:reprojetar-fluxo: cobertura e achados do review.
- E6.21 (tech-lead): review revalida o ac:reprojetar-fluxo (ab43b72a).
- E6.24 (node-backend): ac:reprojetar-fluxo traz a develop (assinatura nova do fluxoDoChamado).
- E6.25 (tech-lead): tech-lead: reprojetar-fluxo revalida (ceb86877).
- E6.26 (qa-engineer): qa-engineer: reprojetar-fluxo revalida (ceb86877).
- E6.27 (security-engineer): segurança revalida o reprojetar-fluxo (ceb86877).
- E6.28 (node-backend): D6a: S11 com dado real (Decisão 18b).
- E6.29 (ux-designer): textos do S11 com dado real.
- E6.30 (react-frontend): D6b: tela do S11 com dado real.
- E6.31 (tech-lead): tech-lead do S11 (695848d3).
- E6.32 (qa-engineer): qa-engineer do S11 (695848d3).
- E6.33 (ux-designer): ux-designer do S11 (695848d3).
- E6.34 (react-frontend): S11: ajustes da revisão de tela.
- E6.35 (ux-designer): UX revalida o S11 depois dos ajustes.
- E6.36 (tech-lead): tech-lead: S11 revalida (a793986d).
- E6.37 (qa-engineer): qa-engineer: S11 revalida (a793986d).
- E6.38 (react-frontend): S11: e2e vermelho no PR 476.
- E6.39 (react-frontend): recomendados de texto do S11 e do aviso de etiquetas.
- E6.40 (tech-lead): tech-lead dos recomendados de texto (0fd1187f).
- E6.41 (qa-engineer): qa-engineer dos recomendados de texto (0fd1187f).
- E6.42 (react-frontend): troca os comentários de lugar em origem.ts.
- E6.43 (tech-lead): review revalida os textos (02ee1366).
- E6.44 (qa-engineer): QA revalida os textos (02ee1366).
- E7.1 (node-backend): Análise para O15, O18 e O24: proposta coluna para fase e consulta só leitura de etiquetas e vínculos.
- E7.2 (node-backend): O15: tabela proposta coluna para fase com as colunas reais.
- E7.3 (node-backend): O24: coleta das etiquetas de classe de serviço e O24 real.
- E7.4 (node-backend): O18: entregas com e sem bug pelos vínculos pai e filho e relacionado.
- E7.5 (node-backend): O15 com dado real pela coluna do card da demanda na abertura do bug, com a tabela aprovada pelo dono.
- E7.6 (node-backend): CI do O18 (043842a3): cobertura de ramos do server abaixo de 100%.
- E7.7 (tech-lead): tech-lead do O24 (79b4b442).
- E7.8 (qa-engineer): qa-engineer do O24 (79b4b442).
- E7.9 (security-engineer): security-engineer do O24 (79b4b442).
- E7.10 (ux-designer): ux-designer do O24 (79b4b442).
- E7.11 (ux-designer): UX do cartão O15 com dado real (contagem nula abaixo de 20, bugsSemFase).
- E7.12 (react-frontend): Cartão O15 pela especificação docs/ux/105-o15-cartao.md.
- E7.13 (node-backend): CI do O24 (79b4b442): cobertura do server abaixo de 100%.
- E7.14 (tech-lead): tech-lead do O18 (f7e6a76a).
- E7.15 (qa-engineer): qa-engineer do O18 (f7e6a76a).
- E7.16 (node-backend): CI do O15 (d8803179): cobertura do server e dois testes pg.
- E7.17 (node-backend): traz a develop (feature/105-o18-vinculos).
- E7.18 (react-frontend): O24: textos da revisão de UX.
- E7.19 (security-engineer): O24: parecer de segurança na branch.
- E7.20 (node-backend): CI do O15 (cc422df6): cobertura do web e teste pg da versão.
- E7.21 (ux-designer): O24: revisão de UX do delta de textos.
- E7.22 (tech-lead): O24: versiona o parecer de UX.
- E7.23 (tech-lead): O24: revalida o parecer depois dos textos.
- E7.24 (qa-engineer): O24: revalida o parecer depois dos textos.
- E7.25 (tech-lead): tech-lead do O15 (d7059234).
- E7.26 (qa-engineer): qa-engineer do O15 (d7059234).
- E7.27 (security-engineer): security-engineer do O15 (d7059234).
- E7.28 (ux-designer): revisão de UX do O15 (d7059234).
- E7.29 (tech-lead): O15: versiona o parecer de UX.
- E7.30 (react-frontend): K-365: nota do O15 no estado vazio.
- E7.31 (node-backend): pilha D2, O15 e O24 sobre o O18.
- E7.32 (tech-lead): roteiro das cargas depois dos merges.
- E7.33 (react-frontend): T2: aviso dos 60 dias recomeça (decisão A).
- E7.34 (tech-lead): integração: D2, O15 e O24 trazem a develop com o O18.
- E7.35 (tech-lead): tech-lead revalida O15 na pilha.
- E7.36 (tech-lead): tech-lead revalida O24 na pilha.
- E7.37 (qa-engineer): qa-engineer revalida O15 na pilha.
- E7.38 (qa-engineer): qa-engineer revalida O24 na pilha.
- E7.39 (ux-designer): UX revalida O15 com K-365.
- E7.41 (tech-lead): versiona a revalidação de UX (15).
- E7.40 (ux-designer): UX revalida O24 com o texto do T2.
- E7.42 (tech-lead): versiona a revalidação de UX (24).
- E7.43 (security-engineer): segurança revalida o O24 na pilha.
- E7.44 (security-engineer): segurança regrava o parecer do O24 com autoria.
- E7.45 (tech-lead): traz a develop depois do squash do D2 (feature/105-o15-fase-deteccao).
- E7.46 (tech-lead): traz a develop depois do squash do O15 (feature/105-o24-etiquetas).
- E7.47 (node-backend): recomendados do O24 no servidor (A1 e A2 do review).
- E7.48 (tech-lead): tech-lead dos recomendados do O24 no servidor (a806f3f0).
- E7.49 (qa-engineer): qa-engineer dos recomendados do O24 no servidor (a806f3f0).
- E7.50 (software-architect): plano da noite: O26 e S11 com dado real.
- E7.51 (node-backend): O24: por que nenhum card ganhou classe na carga real.
- E7.52 (node-backend): O24: a coleta conta o mapa de etiquetas de classe e avisa quando sai vazio.
- E7.53 (tech-lead): tech-lead do aviso de mapa de etiquetas vazio (0610c5f4).
- E7.54 (qa-engineer): qa-engineer do aviso de mapa de etiquetas vazio (0610c5f4).
- E7.55 (react-frontend): O26: motivo próprio com a data em que terá dado real.
- E7.60 (software-architect): plano das táticas (FL2) com dado real.
- E7.56 (tech-lead): tech-lead de fix/105-o26-motivo-data (97d972c2).
- E7.57 (qa-engineer): qa-engineer de fix/105-o26-motivo-data (97d972c2).
- E7.58 (ux-designer): ux-designer do texto do O26 (97d972c2).
- E7.61 (software-architect): classe de serviço: etiqueta ou classes_tag do BusinessMap.
- E7.62 (node-backend): T3 e T7: referência ausente nunca vira 0.
- E7.63 (software-architect): plano: classe pela prioridade nativa do BusinessMap.
- E7.64 (node-backend): T11 sazonalidade com dado real.
- E7.65 (node-backend): PR 481: openapi desatualizado.
- E7.66 (software-architect): proposta de divisão do T3 pelo que o BusinessMap tem.
- E7.67 (tech-lead): versiona o parecer de UX do O26 no PR 480.
- E7.68 (node-backend): T9 avanço real e escopo com dado real.
- E7.69 (node-backend): T11: chegada idêntica à do O7 e do T4.
- E7.70 (software-architect): plano do O22 primeiro toque com dado real.
- E7.71 (tech-lead): PR 481: aceite da mudança de contrato do T3 e do T7.
- E7.72 (tech-lead): tech-lead de feature/105-t11-real (b1f9d3aa).
- E7.73 (qa-engineer): qa-engineer de feature/105-t11-real (b1f9d3aa).
- E7.74 (tech-lead): tech-lead de feature/105-t9-real (883747de).
- E7.75 (qa-engineer): qa-engineer de feature/105-t9-real (883747de).
- E7.76 (ux-designer): ux-designer da nota do T9 (883747de).
- E7.77 (node-backend): T10 tempo de terceiros com dado real, total sem fornecedor.
- E7.78 (software-architect): equivalência do tamanho nativo para P, M e G por time.
- E7.79 (react-frontend): PR 483: cobertura de ramos do web no T9.
- E7.80 (software-architect): campo causa raiz existente no BusinessMap: como ligar ao O17.
- E7.81 (software-architect): T3 e prioridade fechados com os números da base real.
- E7.82 (react-frontend): cartão do T10 com o tempo total esperando fornecedores.
- E7.83 (software-architect): régua P/M/G por time com os números reais.
- E7.84 (software-architect): régua de seis faixas por time.
- E7.85 (software-architect): divisão bug interno (BM) x incidente (Acelerato) em outras métricas; causa raiz de incidente.
- E7.86 (node-backend): coleta do campo Causa Raiz do BusinessMap (field 48).
- E7.87 (tech-lead): tech-lead do PR 481 (f86be94a).
- E7.88 (qa-engineer): qa-engineer do PR 481 (f86be94a).
- E7.89 (ux-designer): ux-designer do PR 481 (f86be94a).
- E7.90 (tech-lead): tech-lead de feature/105-t9-real (6b772b00).
- E7.91 (qa-engineer): qa-engineer de feature/105-t9-real (6b772b00).
- E7.92 (ux-designer): ux-designer da nota do T9 (6b772b00).
- E7.93 (node-backend): PR 482: volta 1 do review do T11 (textos do critério).
- E7.94 (software-architect): consulta dos campos do fluxo de Problemas do Acelerato.
- E7.95 (tech-lead): tech-lead da coleta da causa raiz (28b25cf2).
- E7.96 (qa-engineer): qa-engineer da coleta da causa raiz (28b25cf2).
- E7.97 (security-engineer): security-engineer da coleta da causa raiz (28b25cf2).
- E7.98 (react-frontend): T3 e T7 na tela: correção dos achados do PR 481, já na develop.
- E7.99 (tech-lead): revalidação do review do T11 (volta 1).
- E7.100 (node-backend): classe pela prioridade nativa: O6, O24, T1, T2, T4, T6 (L1a e L3).
- E7.101 (node-backend): S11: conversão em Registro de Problema pelo campo Avaliação de Problema.
- E7.102 (node-backend): O8 por tamanho com a régua de seis faixas por time.
- E7.103 (node-backend): PR 484: cobertura do server e teste pg do domínio.
- E7.104 (node-backend): O22: spike B5 e levantamento das contas de automação.
- E7.105 (qa-engineer): revalidação do QA do T11 (volta 1).
- E7.106 (tech-lead): tech-lead do S11 conversão (3b9ead50).
- E7.107 (qa-engineer): qa-engineer do S11 conversão (3b9ead50).
- E7.108 (ux-designer): ux-designer do S11 conversão (3b9ead50).
- E7.109 (tech-lead): tech-lead do T10 (a2e59daa).
- E7.110 (qa-engineer): qa-engineer do T10 (a2e59daa).
- E7.111 (ux-designer): ux-designer do T10 (a2e59daa).
- E7.112 (software-architect): O22: leitura do spike B5 e desenho final.
- E7.113 (tech-lead): PR 482: conflito com a develop.
- E7.114 (node-backend): PR 484: volta 2 (achados do QA e do review).
- E7.115 (node-backend): O22: spike B5b corrigido.
- E7.116 (tech-lead): O8 por tamanho: aceite do enum novo e fechamento do commit.
- E7.117 (react-frontend): PR do T10: volta 1 (review, QA e UX).
- E7.118 (react-frontend): PR 485 (S11 conversão): volta 1 (review, QA e UX).
- E7.119 (react-frontend): PR 483 (T9): volta 1 (QA, review e UX).
- E7.120 (tech-lead): revalidação de tech-lead do PR 484.
- E7.121 (qa-engineer): revalidação de qa-engineer do PR 484.
- E7.122 (security-engineer): revalidação de security-engineer do PR 484.
- E7.123 (security-engineer): segurança do spike B5b do O22 antes de rodar.
- E7.124 (node-backend): K-372 motivo definitivo da causa raiz de incidente e K-375 limite 0 no fallback.
- E7.125 (qa-engineer): revalidação de qa-engineer do PR 483.
- E7.126 (tech-lead): revalidação de tech-lead do PR 483.
- E7.127 (ux-designer): revalidação da UX do T9.
- E7.128 (react-frontend): O8 por tamanho na tela com as seis faixas.
- E7.129 (node-backend): spike B5b do O22: erro http na rodada e A1 da segurança.
- E7.130 (tech-lead): PR 484: conflito com a develop.
- E7.131 (tech-lead): tech-lead do O8 por tamanho (0ccb21ef).
- E7.132 (qa-engineer): qa-engineer do O8 por tamanho (0ccb21ef).
- E7.133 (security-engineer): security-engineer do O8 por tamanho (0ccb21ef).
- E7.134 (ux-designer): ux-designer do O8 por tamanho (0ccb21ef).
- E7.135 (software-architect): O22: leitura do spike válido e lotes do B7.
- E7.136 (software-architect): cartão da causa raiz de bug do BusinessMap: desenho e lote.
- E7.137 (tech-lead): revalidação de tech-lead do T10.
- E7.138 (qa-engineer): revalidação de qa-engineer do T10.
- E7.139 (tech-lead): tech-lead de feature/105-s11-conversao.
- E7.140 (qa-engineer): qa-engineer de feature/105-s11-conversao.
- E7.141 (tech-lead): tech-lead de fix/105-t3-tela-sem-zero.
- E7.142 (qa-engineer): qa-engineer de fix/105-t3-tela-sem-zero.
- E7.143 (ux-designer): ux-designer da tela do T3 e do T7 (6d5137f9).
- E7.144 (software-architect): O22 B6: revisão da ADR 0020 e desenho da coleta do primeiro toque.
- E7.145 (tech-lead): PR 483: conflito com a develop.
- E7.146 (software-architect): motivo do bloqueio: id do BusinessMap não traduzido em fato_bloqueio.
- E7.147 (node-backend): PR 486 (O8 por tamanho): volta 1 de review, QA, segurança e UX.
- E7.148 (tech-lead): O22 B6: versionar a revisão 6 da ADR 0020 e o desenho.

## Decisões

## Decisões do usuário (registro literal)
DECISÃO DO DONO (2026-11-15 10:44): "recibo confirmado: "Computador está livre pra você" (resposta ao recibo das melhorias; pedido literal do dono: "Pode fazer as melhorias a meta é até amanhã tudo acabado")" · atributos: confere=rapido; forge=0.47.0
PERGUNTA AO DONO (2026-11-15 11:05): "P1 (D2): quais valores de fluxo do chamado seguem o PROC (SSVO)? Recomendação: os três de agosto (INCIDENTES -DSPD SSVO, PROBLEMAS - DSPD SSVO, PEQUENAS MELHORIAS - DSPD - SSSC); SSVO - INCIDENTE e DSPD SSVO MELHORIAS/PROJETOS de fora até confirmar."
DECISÃO DO DONO (2026-11-15 11:18): "P1 do D2, dono em 15/11: "B" = os cinco fluxos seguem o PROC: INCIDENTES -DSPD SSVO SUSTENTAÇÃO VENDAS/OPERAÇÕES / SISTEMAS CORPORATIVOS; PROBLEMAS - DSPD SSVO SUSTENTAÇÃO VENDAS/OPERAÇÕES / SISTEMAS CORPORATIVOS; PEQUENAS MELHORIAS - DSPD - SSSC - SUSTENTAÇÃO SISTEMAS CORPORATIVOS; SSVO - INCIDENTE; DSPD SSVO MELHORIAS/PROJETOS." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 11:24): "P2 do D2, dono em 15/11: "A" = de-para dos motivos de encerramento junta só os pares óbvios (caixa e vírgula: Contorno Aplicado, Reclassificado não é incidente, Resolução definitiva, Encerrado sem retorno, Duplicado); Solução Definitiva Validada, Encerrado com Contorno e Plano de Ação e Não é Problema ficam como outro até o dono dizer onde entram." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 11:25): "P3 do D2, dono em 15/11: "A" = no S5 e no S6, motivo preenchido sem par vira uma faixa própria Outro, separada de Não informado; contrato muda sem convivência (como a L22 a)." · atributos: confere=seguro; forge=0.47.0
PERGUNTA AO DONO (2026-11-15 12:01): "Dono em 15/11 sobre o O15: "O de os campos são encontrados e pego da coluna que o card pai está no momento da abertura do bug". Leitura: a fase de detecção do O15 não vem de campo novo; vem da coluna em que estava o card pai do bug no instante em que o bug foi criado. Recibo pendente; falta o de-para coluna -> fase (Desenvolvimento, Revisão de código, Teste interno, Homologação do negócio, Produção)."
DECISÃO DO DONO (2026-11-15 12:30): "O15, dono em 15/11: "O de os campos são encontrados e pego da coluna que o card pai está no momento da abertura do bug" e "O bug e amarado como filho do card da demanda". Regra: a fase de detecção do bug é a coluna em que estava o card da demanda (pai do bug na relação pai e filho do BusinessMap) no instante em que o bug foi criado; sem campo fase_deteccao. Falta o de-para coluna -> fase." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:30): "O24, dono em 15/11: "É uma etiqueta por classe" = a classe de serviço vem de uma etiqueta (tag) do BusinessMap por classe, pelo desenho já pronto (docs/analises/099-classe-por-tag.md: dicionário tag para classe em businessmap-dominio.json, hoje vazio). Falta saber as etiquetas de cada classe." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:31): "O15, dono em 15/11: "A decisão faça sua recomendação" = opção (a): o time propõe a tabela coluna para fase a partir das colunas reais dos quadros e traz para o dono aprovar." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:33): "O24, dono em 15/11: "Urgente, Prioritario, PrazoFixo e Padrao são as etiquetas das clasees de serviço". De-para direto: Urgente = Urgente; PrazoFixo = Prazo fixo; Padrao = Padrão. Prioritario não existe no domínio do projeto (Urgente, Prazo fixo, Padrão, Intangível): pergunta ao dono." · atributos: confere=seguro; forge=0.47.0
PERGUNTA AO DONO (2026-11-15 12:35): "Dono em 15/11, sobre Prioritario: "E a mesma classe pode considerar ambos". Duas leituras: (1) Prioritario e Intangível são a mesma classe; (2) Prioritario e Urgente são a mesma classe. Recibo pendente. K-361: QA reprovou por teste vazio (A1); E3.17 ao autor com A1, R-1 a R-3 do UX e A1 do review."
DECISÃO DO DONO (2026-11-15 12:36): "Classes de serviço, dono em 15/11: "Nenhuma das duas intengivel não é classe considere classe so no que mandei ou as variações das escritas dessas classes" = as classes são só Urgente, Prioritário, Prazo fixo e Padrão (etiquetas Urgente, Prioritario, PrazoFixo, Padrao e variações de grafia); Intangível deixa de ser classe no domínio do projeto. Muda o domínio que veio do briefing (decisão do dono prevalece)." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:37): "O15, dono em 15/11: "A" = publicar o O15 só com os bugs que têm card da demanda (pai) na base (hoje 380 de 3211), com nota de quantos ficaram de fora; abaixo de 20 não publica." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:42): "O18, dono em 15/11: "Os dois" = opção (c): o bug é desta entrega quando ligado a ela por vínculo pai e filho OU relacionado (relative) do BusinessMap; vínculo de bug com bug não conta como entrega." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:49): "O15, dono em 15/11: "A" = aprova a tabela coluna para fase proposta em docs/analises/105-o15-o18-o24.md (branch docs/105-analise-o15-o18-o24, d6e6778a), inclusive as escolhas D-1 a D-9 e as regras P-1 (pai Sprint sem fase), P-2 (pai em backlog sem fase, com nota) e P-3 (Aguardando Gmud em Produção); mínimo de 20 por fase." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 14:39): "2026-11-15 T2: pergunta 'a janela de 60 dias de dados limpos recomeça com a classe por etiqueta? a) sim b) não'; dono: "A" (recomeça na troca de critério 105:classe-por-etiqueta)." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 16:34): "2026-11-15 K-354 item 1: pergunta 'os contadores fluxo_multiplo e sem_agente contam a) chamados distintos ou b) versões do staging no lote?'; dono: "A" (cada chamado conta uma vez só)." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 16:54): "2026-11-15 merges 464 e 465 pelo Chrome: pergunta 'foi você?'; dono: "Fui eu para acelerar". Sem regra nova de quem mescla; a fila do assistente segue conferindo o head antes de cada merge." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 16:54): "2026-11-15 quem mescla na develop: recomendação 'a) daqui para a frente só o assistente mescla, na ordem e com CI verde'; dono: "1 a"." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 16:55): "2026-11-15 registro posterior (A3 da UX do K-351): pergunta 'o que significa: a) chamado aberto depois que o atendimento já aconteceu, b) outra coisa'; dono: "A". Falta: existe no Acelerato o campo que marca isso?" · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 16:56): "2026-11-15 registro posterior, campo no Acelerato: pergunta 'a) marca, com o campo / b) não marca ou não sei: o texto diz que a regra existe mas hoje nenhum chamado é excluído'; dono: "B"." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 18:59): "2026-11-15 noite: dono: "toque tudo". Leitura do Jarvis: seguir a release 105 até o PR da main e tocar em paralelo os cartões recomendados que não dependem de decisão (K-369, K-370, K-366, recomendados abertos), sem decidir regra de negócio." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 20:07): "2026-11-15 quem mescla a release 105 na homolog (PR 472): pergunta do assistente 'o tech-lead / eu mescho'; dono: "O tech-lead"." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 20:10): "2026-11-15 noite: pergunta 1 'mudar o CLAUDE.md para o assistente mesclar a main com tudo verde?'; dono: "nao". Pergunta 2 'as cargas, depois do merge da main, rodadas pelo assistente?'; dono: "sim"." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-16 04:53): "2026-11-16 manhã, decisão 1 de 4 (O24): pergunta 'as quatro etiquetas de classe não existem no BusinessMap; a) criar as quatro etiquetas (Urgente, Prioritário, Prazo fixo, Padrão) e aplicar nos cards; b) a classe já está marcada de outro jeito'; dono: "A". Ação de pessoas (WS1); depois da primeira coleta com etiqueta, o assistente roda o passo 4 (bm:criterios-classe-servico)." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-16 04:54): "2026-11-16 manhã, decisão 2 de 4 (O26): pergunta 'a) guardar o histórico daqui para frente e mostrar sem dado real até 12 semanas; b) tirar o O26'; dono: "A, mostra a partir de qual data ele vai ter dado real e o motivo." Histórico de responsáveis desde 2026-11-09; 12 semanas = 2027-02-01." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-16 04:55): "2026-11-16 manhã, decisão 3 de 4 (S11, P-S11-1): pergunta 'chamado sem fluxo ou com fluxo múltiplo: a) fica fora do cálculo e aparece contado, como no S5 a S7; b) entra pela regra da etapa Causa Raiz'; dono: "A". É o que o código já faz (PR 476)." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-16 04:58): "2026-11-16 manhã, decisão 4 de 4 (S11): pergunta 'encerrado por contorno = chamado com o motivo Contorno Aplicado? a) sim b) outra regra'; dono: "A". É o que o código e o texto já fazem." · atributos: confere=rapido; forge=0.47.0
ORDEM DO DONO (2026-11-16 05:17): Recado do dono pelo assistente (16/11): ao acabar a fila, seguir com as métricas táticas (FL2) com dados reais, sem esperar o dono. → "se o jarvis acabar tudo ele deve continuar fazendo as taticas com dados reais."
DECISÃO DO DONO (2026-11-16 05:28): D-T1 (táticas, pergunta 1 de 9): T1, T2, T4 e T6 ficam sem dado real com motivo próprio 'aguardando a classe de serviço' até haver classe nos cards e 20 itens por classe; nada de faixa Sem classe. → "A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 05:31): T1, T2, T4 e T6 passam a ser separadas pela prioridade nativa do card no BusinessMap (priority: Crítica, Alta, Média, Baixa; padrão Média) em vez da classe de serviço por etiqueta; mudança de critério registrada com data. → "para esses casos use o campo de urgencia do bm, ele tem a criticidade como padroa nao e por classe de servico" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 05:31): A troca vale para tudo: o O24 também passa a usar a prioridade nativa do BusinessMap; o dono não precisa criar as 4 etiquetas (substitui a decisão O24 'A' de criar etiquetas). Antes de ligar, consulta da distribuição de prioridade. → "leitura 2" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 05:38): D-T11 (táticas, pergunta 2 de 9): demanda criada no T11 = story que não é Bug interno (a mesma chegada do T4 e do O7). → "A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 05:41): D-T3b: o T3 mostra só a distribuição realizada entre sustentação, evolução, projetos e dívida técnica; sem acordado, sem desvio e sem selo de meta na tela (o lote do T3 real tira a comparação). → "T3 nao precisa comparar com o combinado a pessoa que ler sabe mostre so como foi dividido" · atributos: confere=seguro; forge=0.47.1
ORDEM DO DONO (2026-11-16 05:42): D-T3a: as quatro naturezas do T3 (sustentação, evolução, projetos, dívida técnica) eram exemplo; o time olha os tipos de card, quadros e fluxos do BusinessMap na base real e propõe uma divisão melhor, para o dono aprovar. → "T3, olhe o bm e faca uma sugestao melhor de divisao. Da analise da metrica era so exemplo"
DECISÃO DO DONO (2026-11-16 05:44): D-T7: o T7 publica sem limite ('limite não definido') até o dono dizer o número. → "T7 - A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 05:44): D-T9 (b, única possível): frente adicionada = frente criada depois do início do projeto; a criada antes e ligada depois conta como original, com nota no cartão. → "T9 A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 05:44): D-T2: o time propõe o prazo de referência de cada prioridade pelo P85 das últimas 12 semanas e o dono aprova; o cartão do T2 explica esse cálculo numa observação. → "t2 - A mas explique esse calculo na metrica como observacao" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 05:52): O dono aceita que o O26 tenha dado real só a partir de 01/02/2027 (12 semanas de histórico de responsáveis); nada a antecipar. → "026 pode ser desde 01/02s em problemas" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 05:54): O22 entra no escopo (ESCOPO+): primeiro toque = primeira atualização de qualquer tipo no card depois da chegada (movimento, comentário, edição), feita por pessoa; a coleta guarda só o horário e se foi pessoa ou automação, sem nome nem texto. Revisão de segurança obrigatória. → "o22, pode ser a primeira atualizacao qualquer no card, e sim uma coleta que guarda só o horário e se foi pessoa" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:07): O 'A' anterior confirmava o O22 (leitura 1); o T12 continua esperando o campo de área (P-075-12 'B'). → "Aqui era A" · atributos: confere=seguro; forge=0.47.1
ORDEM DO DONO (2026-11-16 06:07): Os campos que faltam na fonte vão ao dono um por um; ele diz de onde vem cada dado. → "me traga um a um que vou dizer de onde vem"
DECISÃO DO DONO (2026-11-16 06:08): Fonte 1 de 9, Área solicitante: campo customizado que está sendo criado no BusinessMap; o time liga na coleta quando existir (O14, T12, T5 por área). → "CAmpo, esta endo criado no bm" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:09): Fonte 2 de 9, Sistema afetado: campo customizado sendo criado no BusinessMap (T5 por sistema, O14 por sistema). → "esta sendo criado" · atributos: confere=seguro; forge=0.47.1
ORDEM DO DONO (2026-11-16 06:11): Fonte 3 de 9, Origem da demanda: o dono cria o campo no BusinessMap (opções da seção 4.4 do briefing mais a sugestão 'Demanda nova (não veio de falha)') e passa os nomes dos campos criados (área, sistema, origem). → "assim que criar te passo"
DECISÃO DO DONO (2026-11-16 06:12): Fonte 4 de 9, Fornecedor: vem do motivo de bloqueio do BusinessMap (a confirmar se há um motivo por fornecedor). → "motivo de bloqueio" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:13): Fornecedor: há um motivo de bloqueio só ('Aguardando fornecedor'); o nome fica no texto livre, que não entra na base. Sem separação por fornecedor por ora. → "B" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:14): T10 publica já o tempo total esperando fornecedores (bloqueio com motivo 'Aguardando fornecedor'), sem separar por fornecedor; a separação entra se houver um motivo por fornecedor. Substitui P-075-11 'B'. → "A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:15): Fonte 5 de 9, Tamanho declarado: campo nativo size do BusinessMap (já coletado, allow-list.ts:18); a divisão do O8 por tamanho lê dele. → "campo nativo" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:16): Tamanho: cada time usa a própria escala no campo nativo size; o time propõe uma equivalência para P, M e G por time (sem comparar times) e traz ao dono para aprovar. → "Cada time tem sua regua, voce pode criar uma equivalente" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:19): Fonte 6 de 9, Responsabilidade do atraso: campo novo no BusinessMap que o dono cria (Interno, Solicitante, Terceiro, preenchido no vencimento). → "campo novo, me de o nome do campo e as opcoes" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:20): Fonte 7 de 9, Causa raiz do bug: já existe um campo 'causa raiz' no BusinessMap; o time confere nome, id e opções e liga na coleta (parte de causa raiz do O17). → "tenho um campo causa raiz" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:22): Fonte 8 de 9, Time responsável: vem do quadro do BusinessMap em que o card está (T14). → "pelo quadro" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:25): Tamanho: a régua equivalente por time usa seis faixas (PP, P, M, G, GG, XG) em vez de P, M e G; vale para a divisão do O8. → "use a regra pp,p,m,g,gg e xg" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:26): Causa raiz (D1 do plano-causa-raiz): duas métricas separadas, nunca misturadas: causa raiz de bug interno do BusinessMap (campo causa raiz do BM) e causa raiz de incidente do Acelerato (o O17 atual por sistema, cuja parte de causa raiz segue sem fonte no Acelerato até haver campo). → "vamos ter dois, caisa raiz de bug interno vindo do Bm e causa raiz de incidente vindo do acelerato." · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:29): Opções do campo 48 Causa Raiz do BusinessMap (dropdown); a descrição de 'Outros' é texto livre e nunca entra na base (só a opção). → "opcoes causa raiz bm: 1. Requisito mal definido 2. Requisito alterado 3. Erro de lógica / codificação 4. Falha de integração 5. Dados / massa de teste 6. Configuração de ambiente 7. Efeito colateral 8. Dependência externa 9. Teste insuficiente 10. Layout / interface 11. Não é bug 12. Outros (com descrição obrigatória em um campo de texto)" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:29): Prioridade nula: os times deveriam usar o campo; o dono pede o preenchimento; o painel mostra uma faixa 'Sem prioridade' visível e contada enquanto isso (nunca vira Média por omissão). → "sobre a pertunda da prioridade resposta A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:32): Régua de seis faixas: a faixa sem entrega num time aparece com 'sem entregas neste tamanho'; as seis faixas sempre aparecem na mesma ordem. → "A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:35): Divisão P1: causa raiz de incidente contada por Registro de Problema e por sistema, por campo de lista fechada no fluxo de Problemas do Acelerato; primeiro, consulta só de nomes de campo para ver se o campo existe. → "A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:40): T3 pela opção 1 da proposta-t3.md: fatias pelo tipo de card: Produto, Habilitador (Enabler), Correção em produção, Saúde técnica e de processo (Débito técnico + Melhoria); sem comparar com acordado; setor só como filtro. → "divisao do t3 aprovada" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:40): Prioridade (plano-prioridade.md): P-1 a O24 usa a fila da prioridade Média no lugar da classe Padrão; P-3 card sem prioridade fica fora da separação, numa faixa Sem prioridade visível e contada, nunca Média por omissão; P-4 o O6 também passa à prioridade na mesma versão de critério; P-5 os 60 dias de dado limpo do SLE recomeçam na troca; P-7 T1, T2, T4 e T6 ligam já com dado real. → "2- sim faca sua recomendacao" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:41): 3: o cartão de causa raiz do BusinessMap conta Bug interno e Defeito em produção, lado a lado (se o campo só existir no Bug interno, só ele). 4: a conversão do S11 usa o campo 'Avaliação de Problema' ('Aberto' = Registro de Problema aberto), só nos fluxos do PROC, com nota no cartão e versão de critério. 5: a régua de tamanho de seis faixas dos 7 times (plano-tamanho.md, seção 2a) aprovada; faixa sem entrega mostra 'sem entregas neste tamanho'; demais times 'sem tamanho registrado'. → "3,4 e 5 faca suas recomendacoes" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:43): Fonte 9 de 9, Objetivo estratégico: campo novo no BusinessMap como lista de opções (objetivos do ciclo, mais 'Sem objetivo estratégico'), em iniciativas e projetos, preenchido na aprovação; o dono cria e passa o nome e as opções. → "A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:45): Causa raiz de incidente: o campo 'Causa raiz' do fluxo de Problemas do Acelerato vira lista de opções (ou campo novo de lista); enquanto isso o cartão mostra os Problemas por 'Domínio ou sistema afetado'. Jarvis passa sugestão de opções. → "causa raiz de incidentes:A" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:46): O22, contas de automação (D4): o time faz o levantamento das contas suspeitas de automação (muitas ações por dia, horário de madrugada) lendo a lista de usuários do BusinessMap; o resultado com nomes vai só ao dono para confirmar; nada de nome entra na base. → "B" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 06:51): Dito ao assistente (16/11): o campo 'Causa raiz' do fluxo de Problemas do Acelerato fica texto livre; substitui o 'A' anterior. A causa raiz de incidente fica sem dado real com motivo definitivo (registrada em texto livre no Acelerato, não contabilizada), sem data de virada; a causa raiz de bug interno segue pelo campo 48 do BusinessMap (PR 484). → "Deixa como texto" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 07:05): Dito ao assistente (16/11), O22 D4/D5: não há contas próprias de automação; as regras rodam sob contas de pessoas; toda atualização com autor conta como toque. Consequência registrada: automação sob conta de pessoa não é separável; o cartão do O22 diz isso. O spike B5b segue por dentro só para medir a forma da resposta (o primeiro não mediu as revisões). → "acho que sao usados as contas das pessoas mesmo para automacao, entao pode considerar que nao tem conta de automacao e vale o que esta la" · atributos: confere=seguro; forge=0.47.1
DECISÃO DO DONO (2026-11-16 07:07): O22: carregar o passado das últimas 12 semanas (cerca de 7 h de API em uma ou duas noites); comentário recebido por e-mail de alguém de fora não conta como toque. → "faca suas recomendacoes" · atributos: confere=seguro; forge=0.47.1

## Histórico
- 2026-11-15 10:40: pedido aberto pelo Jarvis para as melhorias recomendadas, separado do 099 (o brief do 099 não cabe mais no teto de 10000 caracteres).
- 2026-11-15 10:45: brief selado docs/briefs/105-melhorias-15-11-node-backend-1.md 11bd79860626a6a7a1c6b66458c9613a7e17c78b926cdaad460a9700dd6483b5
- 2026-11-15 10:45: Onda 1 disparada: E1.1 (K-348, K-352, K-353; node-backend, 041), e no pedido 097 as E4.162 a E4.164 (K-341, K-334, K-344 trazem a develop; react-frontend em 041b, 052d e 052h). D1b aprovado no delta; PR em rascunho pedido ao assistente.
- 2026-11-15 10:47: brief selado docs/briefs/105-melhorias-15-11-react-frontend-1.md cc8c7af129ac7f390cc88385398f26028185565d2aa34ad710b73101dc439d7c
- 2026-11-15 10:47: PR 451 (O12) vermelho no e2e B3-002; E5.1 delegado. 448 (K-350) liberado ao assistente (fila7-448-CLEAN.txt). K-344 trouxe a develop (fd23547e), só CHANGELOG; forge-check pr acusa só a conferência. D1b aberto como PR 452 em rascunho.
- 2026-11-15 10:53: entrega conferida af433a562577a0ff181b79ee283dc0fbdbf6e671
- 2026-11-15 10:53: brief selado docs/briefs/105-melhorias-15-11-node-backend-2.md d80bc3064ef61e8fd29e151724c858dfd7b35c73706f6e0010aed8a6e8482863
- 2026-11-15 10:54: brief selado docs/briefs/105-melhorias-15-11-tech-lead-1.md c649f9d4d21f2bd5e84cd1bcdecb93c223fc46707fca0d3ffb66bb618420f977
- 2026-11-15 10:54: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-1.md 89b42fe0157026764ada0eae7fc9735ecc047e1b0fd40ad7825b3170d3ce54b7
- 2026-11-15 10:54: E1.1 entregue (af433a56) e conferido; review E1.2 e QA E1.3 selados com o ponto do superRefine contra o K-359. E5.1 (O12 e2e) entregue (a021a14b): teste velho, tela certa; pareceres do O12 pedem delta (e2e mudou). E5.2 K-359 traz a develop. Deltas do K-341 e do K-334 (097 E4.165 a E4.168) em andamento. 448 (K-350) mesclado.
- 2026-11-15 10:57: brief selado docs/briefs/105-melhorias-15-11-node-backend-3.md 9baac13f6d8d7cd31dc22b93f9b99d70095ac590293f8af7c8ba3289899213ee
- 2026-11-15 10:57: E1.1 vermelho no CI (af433a56): cobertura 100% do contratos (superRefine sem teste no pacote) e caso b do o16 pg (guarda de laço não vazio sem entregas); E1.4 delegada ao autor.
- 2026-11-15 10:59: brief selado docs/briefs/105-melhorias-15-11-node-backend-4.md c7b1a46019cc2fb227ab51719508af66e6456b9cd1df8a8de4b8e90d2ed5de4e
- 2026-11-15 10:59: E1.4 entregue (76b39ab2): cobertura do contratos em 100% e caso b do o16 pg. O autor confirmou que o superRefine novo recusaria o resultado do K-359 (L24 a do dono); E1.5 delegada: motivo obrigatório só quando nenhum tipo publica.
- 2026-11-15 11:00: entrega conferida 07c534d6a0002eaadbc314df540d3a52dfccabec
- 2026-11-15 11:03: brief selado docs/briefs/105-melhorias-15-11-node-backend-5.md 150eb6b9573c522de4a400d54224460528b3f8551203dadbf49f73f882b899e8
- 2026-11-15 11:03: E6.1 D2 (S5, S6, S7) delegado ao node-backend na branch feature/099-d2-motivos-sust, criada da feature/099-d1b-dominios (PR 452), worktree 052c.
- 2026-11-15 11:05: E6.1 D2 parou antes de codar: faltam regras do dono. Perguntas ao dono, uma a uma: P1 quais fluxos são SSVO (PROC); P2 de-para dos motivos de encerramento duvidosos; P3 L11, valor sem par vira outro. O time decide (técnico): S5 risco de estouro n=0 com nota; base só SSVO com nota dos fora; S7 sem separar Não de vazio, com nota. ERRO-JARVIS: o brief citou L15 a L20 como se L10 e L11 estivessem respondidas.
- 2026-11-15 11:08: brief selado docs/briefs/105-melhorias-15-11-tech-lead-2.md 037933993d12be34666233745d20a0ab93a1b2582e44da29fa1b6e2bd9b64233
- 2026-11-15 11:08: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-2.md f45ccf0f9d1bf2201b54fac36dfade8b4e583d78ccd852502b33902ced63227f
- 2026-11-15 11:09: brief selado docs/briefs/105-melhorias-15-11-node-backend-6.md f302c39c8641350ce998743193b358822a3422a35ff084ac4bda7b7bbfda9541
- 2026-11-15 11:10: E1.6 parou: o cabeçalho Depende de (099, 097, escrito como contexto) virou bloqueio no forge-check proximo; corrigido para nenhum e E1.6 relançada. ERRO-JARVIS: dependência de contexto escrita como bloqueio no cabeçalho do pedido.
- 2026-11-15 11:11: entrega conferida e7bd8dfa34d20440c6f63764d7df1d4fea590046
- 2026-11-15 11:16: O12: review (d35a9fff) e QA (b26e3368) aprovados em a021a14b; A6/A3 viram K-362. Pedido ao assistente: update-branch do 451.
- 2026-11-15 11:17: 451 atualizado pelo assistente (b9debb2b), CI em vigia. Dado para a retrospectiva (assistente): três vezes hoje (K-314 F1, S1, O12) um teste de tela ou de lista quebrou porque a métrica saiu de mock para dado real.
- 2026-11-15 11:17: 450 (K-359) CLEAN em d43c1795, CI verde com e2e; liberado ao assistente (fila8-450-CLEAN.txt).
- 2026-11-15 11:21: brief selado docs/briefs/105-melhorias-15-11-react-frontend-2.md d1cecae0ac8b833ac680df752350db858c11f25dd044f22fad791485c45563a6
- 2026-11-15 11:21: 450 (K-359) mesclado. Disparados: K-344 traz a develop (097 E4.170, 041b) e E3.1 K-362 (052d).
- 2026-11-15 11:22: entrega conferida b95bf1f9c758ed6c3f7c29f5ac851400fc9fd472
- 2026-11-15 11:25: brief selado docs/briefs/105-melhorias-15-11-node-backend-7.md 2a206668f21d568a9074ad5e6c75606c08bb74d27000d53e0da301e8a51b7b0e
- 2026-11-15 11:25: E6.2 D2 relançado ao node-backend com as respostas do dono (P1 B, P2 A, P3 A) e as decisões técnicas do time.
- 2026-11-15 11:29: brief selado docs/briefs/105-melhorias-15-11-node-backend-8.md 897f6c6cf27ec1e968a8224f6f3139f55fc8db3a8cfa59edad0fdb83c20eabdb
- 2026-11-15 11:29: E1.2 review (3e7416b2) e E1.3 QA (76c87ee2) aprovados em e7bd8dfa; o contrato aceita o resultado do K-359. E1.7: traz a develop e ajusta o d2 do pg (A1, A2); PR com teto: excedido, 179 linhas (reindentação do schema).
- 2026-11-15 11:30: brief selado docs/briefs/105-melhorias-15-11-node-backend-9.md 7076095ea32513d7a8f9fb01d531dc646f69bcecffbad54de5422b5be878808e
- 2026-11-15 11:30: 451 (O12) DIRTY depois do 450: E5.5 traz a develop. 453 e 454 BEHIND, aprovados: update-branch pedido ao assistente. K-341 CI verde em 89868fa6.
- 2026-11-15 11:31: brief selado docs/briefs/105-melhorias-15-11-tech-lead-3.md 59c5e23f25b73e9ec168be7c585f7d31e9e8f3659f1b985260416afcd81e3be5
- 2026-11-15 11:32: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-3.md c3e6add8f8b0db644ee5a3b074ab6031e5df86ba1c2b23afa2d714b9ec13ba0e
- 2026-11-15 11:32: 453 (45b821de) e 454 (cb37ac38) atualizados pelo assistente; 455 (K-344) aberto. K-362 CI verde em b95bf1f9; E3.2 e E3.3 disparados.
- 2026-11-15 11:33: brief selado docs/briefs/105-melhorias-15-11-tech-lead-4.md 8ee573df266dc2095d944de91eb6a95068d9bea771a4d4cbcd37b7760826cf51
- 2026-11-15 11:33: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-4.md 7f00595ef6ced936c72e623e3f7f112a6d917aaa45ace5633aa0b6bd68df5e7b
- 2026-11-15 11:33: E5.5 O12 trouxe a develop (6e9e7a79), só CHANGELOG; forge-check pr acusa só a conferência; CI em vigia para liberar o 451. E1.7 recomendados trouxeram a develop (91043934) com o d2 por tipo; deltas E1.8/E1.9 selados.
- 2026-11-15 11:34: K-362: review (a439de9f) e QA (d414d491) aprovados em b95bf1f9; PR pedido ao assistente (k362-abrir-pr.txt).
- 2026-11-15 11:39: brief selado docs/briefs/105-melhorias-15-11-react-frontend-3.md 9963b2f1e2b268683c7ff6f35dcead64829d2e7a997995468aa15ccaa7d6474a
- 2026-11-15 11:39: E3.4 K-329 (Catálogo, decisão 30a do dono) delegado ao react-frontend (041b).
- 2026-11-15 11:41: entrega conferida 62d39db6db49b4cf71a303e1fca0a8393ea6ab67
- 2026-11-15 11:41: brief selado docs/briefs/105-melhorias-15-11-tech-lead-5.md e36af5b27f6ad2655778364ca346a13aaabb6b5d0058e6594d91e746fcaf27a0
- 2026-11-15 11:41: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-5.md b3b817e7d13ffb8ea1f7b30a64f57369c4b51b3e0d7d68f62741026e79810a0f
- 2026-11-15 11:41: K-329 entregue (62d39db6) e conferido; decisão 30a bate com o catálogo (65 linhas, 62 códigos). E3.5 e E3.6 selados, esperam o CI.
- 2026-11-15 11:44: entrega conferida aebccf9b99a495914904fa6553636da8be0c448c
- 2026-11-15 11:45: brief selado docs/briefs/105-melhorias-15-11-tech-lead-6.md 582674ac9e1235dfcab1882c63a25a5009f3736f28cc076759ee66cd2d4438d8
- 2026-11-15 11:45: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-6.md 8353832f87d4aaa2f7908e34e31a299c6844d033190d2e7d440cd011ea0963de
- 2026-11-15 11:45: Recomendados: review (af832fd4) e QA (5f1b2d70) revalidados em 91043934; PR pedido ao assistente (recomendados-abrir-pr.txt). E6.2 D2 entregue (aebccf9b) e conferido, classe N; E6.3 e E6.4 selados, esperam o CI; três escolhas do autor vão ao review (fluxo_proc no JSON do domínio, nota excecao-sla desacoplada, S3 sem a nota Não igual a vazio).
- 2026-11-15 11:50: brief selado docs/briefs/105-melhorias-15-11-node-backend-10.md 5e8a8128d00209f4a43a75d3186651950e6fb046b433252c5e247da797ad2443
- 2026-11-15 11:50: D2 vermelho no CI (aebccf9b): cobertura do server e paridade do l9c pg (constante de ajuste agora verdadeira); E6.5 ao autor. 455 (K-344) CLEAN, liberado ao assistente (fila9-455-CLEAN.txt).
- 2026-11-15 11:56: K-329: review (74212997) e QA (00c55989) aprovados; PR pedido. 451 (O12) CI verde em 6e9e7a79, liberado com update-branch e CI verde (fila11-451.txt). D2 corrigido (c0f5d0d7): cobertura do server 100% e paridade do l9c; CI em vigia. K-341 traz a develop de novo (097 E4.171).
- 2026-11-15 11:57: 454 (K-341) vermelho no e2e em cb37ac38: sustentacao-no-operacional.spec.ts:314, cada asserção recebe o título da aba seguinte (navegação por posição?). Assistente suspeita de gatilho de outro PR. Investigação depois do merge da develop em curso (E4.171). Quarta quebra de teste de tela por estado ou ordem antiga hoje (retrospectiva).
- 2026-11-15 12:06: brief selado docs/briefs/105-melhorias-15-11-ux-designer-1.md 733d509937ed67caf46bc3c181d474c7c76925b6275e1be658dae668ea17bd82
- 2026-11-15 12:06: E3.7 UX (K-357, A1 do QA do K-329, K-361) delegado ao ux-designer na branch docs/105-ux-ajustes (052h), sem commit; o tech-lead commita depois.
- 2026-11-15 12:07: brief selado docs/briefs/105-melhorias-15-11-node-backend-11.md df79cdb3de5f2b19886f35542cf8a76e52e24d909e4137489b6c579d945abdf2
- 2026-11-15 12:07: D2 vermelho de novo (c0f5d0d7): docs-contratos (páginas geradas e fotografias; mudança incompatível sem registro); E6.6 ao autor. E3.7 UX entregue na worktree 052h sem commit: K-357 corrigido, CA-1/CA-2 do Catálogo atualizados à decisão 30a (com frase proposta para explicar 62 métricas e 65 linhas, a validar pelo dono na tela), especificação nova docs/ux/105-k361-o8-sem-tamanho.md (CA-1 a CA-7). Falta commitar (tech-lead) e implementar o K-361 e a frase do Catálogo.
- 2026-11-15 12:11: brief selado docs/briefs/105-melhorias-15-11-tech-lead-7.md 07f18bf0b6440de38e7ab5b70104932a4c535f948e9dd5d04b76a414f24afb61
- 2026-11-15 12:12: brief selado docs/briefs/105-melhorias-15-11-react-frontend-4.md 204916b55e5c73343555efba827062f10e0af15493ac3a2214f4a2a05c54c2cb
- 2026-11-15 12:13: E3.8 especificações de UX commitadas (docs/105-ux-ajustes, 81dbeb2a). E3.9 K-361 delegado ao react-frontend (feature/105-k361-o8-sem-tamanho, 052f).
- 2026-11-15 12:16: brief selado docs/briefs/105-melhorias-15-11-react-frontend-5.md 9408aa4eaf37229bbdab0ee8cb57e8e04426657e19cd7c756e060e6b11d493ee
- 2026-11-15 12:16: 451 (O12) mesclado pelo assistente (update-branch, CI verde em 715dd10c); develop dcd1a3fb. Do 099 sobram os motivos (S5, S6, S7 no D2; S11 no D6) e o D5b. 458 (K-329) vermelho no e2e COMP-03 (teste espera métricas, tela diz linhas pela decisão 30a); E3.10 ao autor. Retrospectiva: quinta quebra de teste por texto ou estado antigo hoje; proposta: procurar os testes que afirmam o texto antigo antes de abrir o PR.
- 2026-11-15 12:19: brief selado docs/briefs/105-melhorias-15-11-tech-lead-8.md bfc5d74e92174be89fdd3be4dcd33ef5aaa73998252f73440cb95671794249ab
- 2026-11-15 12:19: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-7.md 73f64610a50c13d3ec087af3b8d67582616c16b3b06d6ca065a98e4e78755268
- 2026-11-15 12:19: E3.10 K-329: testes do Catálogo (COMP-03, LV-14, TT-16, catalogo.test) derivam o total e dizem linhas (bc33d5ea); deltas E3.11/E3.12 selados, esperam o CI. E3.9 K-361 entregue (9bc48a00); conferência acusa só os docs de UX da base empilhada; portões depois do CI.
- 2026-11-15 12:20: K-341 CI verde em 91bd3784 (o CA-19 passou: instabilidade, cartão K-363); 454 segue pela regra do fila10 (update-branch, CI, merge). D2 CI verde em 03ad3399; E6.3 e E6.4 disparados.
- 2026-11-15 12:24: brief selado docs/briefs/105-melhorias-15-11-react-frontend-6.md 0dfb889f77ca9aee9cd131c107d925a06acb77bd8915d47e93c24b7e187f7b51
- 2026-11-15 12:24: brief selado docs/briefs/105-melhorias-15-11-node-backend-12.md a173af4321868095d294830fed6a2d94877fcae99feb11f65ef9cc5871564842
- 2026-11-15 12:24: D2 QA aprovado (ceece92d), A1 recomendado: nota do S3 por coerência com o S7; A2: UX da linha nova. 456 (K-362) e 457 (recomendados) DIRTY depois do O12: E3.13 e E1.10 trazem a develop.
- 2026-11-15 12:26: brief selado docs/briefs/105-melhorias-15-11-ux-designer-2.md 6b5eb2c56b174f8f98ba37d600f34d730545d9eaf37e4904deeb49ee1ac197c4
- 2026-11-15 12:26: D2 review aprovado (8636ed59, head 7b4ddb00): decisões do dono conferidas; A1 texto de fora do fluxo (UX), A2 nota do S3, A3/A4 limpeza; teto excedido (801 linhas). E6.7 revisão de UX disparada. K-362 trouxe a develop (6587e0b3), CI em vigia.
- 2026-11-15 12:27: brief selado docs/briefs/105-melhorias-15-11-node-backend-13.md ffb7da289f9892085e4d49a69e7bb1961de0debeaa51664ec4df4e5535c87f3e
- 2026-11-15 12:27: E6.7 UX do D2: aprovado com ajustes (U1 a U6; nota do S3). E6.8 delegada: aplicar U1 a U6 (U3 só a primeira frase; a segunda é decisão do dono e fica de fora), A2 nota do S3, A3 e A4; commitar o parecer de UX. 457 (recomendados) trouxe a develop (75df1e98), CI em vigia.
- 2026-11-15 12:28: brief selado docs/briefs/105-melhorias-15-11-tech-lead-9.md 14225f9821e8fcc22d831b077a8a586b08ec0459e8320fd6f09dab06283446b6
- 2026-11-15 12:29: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-8.md c5496b49dffcb6247434f8644b5e97c05bc410458cc6341f385119a2d36223c4
- 2026-11-15 12:29: brief selado docs/briefs/105-melhorias-15-11-ux-designer-3.md 20086ecf6a6b408ee2af2428815ec2883ce1e8955ba5a9027a5db434eef0ded3
- 2026-11-15 12:31: brief selado docs/briefs/105-melhorias-15-11-node-backend-14.md bdb5d73fac09a67e9ddf727398c77b12297fbde1ccc927766378dfe915537b48
- 2026-11-15 12:31: E7 aberto (O15, O18, O24 com as regras do dono); E7.1 análise e consulta delegadas (052d). K-361: review aprovado (b80ee749, A1 recomendado); UX aprovado com ressalvas (R-1 título do gráfico por tamanho, médio; R-2 a R-4 baixos), parecer sem commit em 052f; QA em andamento.
- 2026-11-15 12:34: brief selado docs/briefs/105-melhorias-15-11-react-frontend-7.md 5958f61aa335199d3616e259e4735167c0e362b5689e03cc819271b9a23492b3
- 2026-11-15 12:35: E7.1 análise entregue (docs/105-analise-o15-o18-o24, 7f31b197): O15 tem pai (card_pai) e histórico; falta de-para coluna para fase (proposta por papel e nome; 3 perguntas: pai Sprint, pai em backlog, Aguardando Gmud). O18: vínculos no staging, falta projetar e escolher o tipo. O24: as etiquetas não são coletadas (tag_ids fora do EXPAND); precisa de código. Consulta só leitura pedida ao assistente.
- 2026-11-15 12:36: brief selado docs/briefs/105-melhorias-15-11-tech-lead-10.md 7d969d68d24f6183100e271464369fd48b824a8fa1a536f53a8dad6c7c5c2a34
- 2026-11-15 12:36: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-9.md 6d5bea972250d5e56beec9dff0768e5686e00032240f54133e2c8935ce513b0d
- 2026-11-15 12:36: E6.8 D2 ajustado (8c494dcb): U1, U2, U3 parcial, U5, U6, nota do S3, A3, A4; U4 não aplicado (o texto seria falso). Mudança incompatível do enum de notas do S3 registrada. Deltas E6.9 e E6.10 selados, esperam o CI. Consulta O15, O18, O24 pedida ao assistente.
- 2026-11-15 12:39: E3.17 K-361 volta 1 entregue (9183853f): A1 do QA (vi.mock de Barras, mutante cai), R-1 título, R-2, R-3, A1 do review; parecer de UX commitado. CI em vigia; depois, deltas de review, QA e UX.
- 2026-11-15 12:40: brief selado docs/briefs/105-melhorias-15-11-node-backend-15.md f85e7baf4999b252314ef1fec2acd62d8c8939e64e131f6df56f3997dbe25149
- 2026-11-15 12:40: brief selado docs/briefs/105-melhorias-15-11-node-backend-16.md 63fca879d82fba84d56edd6bdc677cf6bc4af6908387fd2752fa43037055b2ff
- 2026-11-15 12:40: Consulta O15, O18, O24 rodada pelo assistente (resultado-o15-o18-o24.txt): o24-a 0 linhas (etiquetas não coletadas); o18-a relative 595, parent/child 246; o15-a 3211 bugs, 380 com pai na base, 28 com pai entregue antes. Dono: O15 = A (só bugs com pai, com nota). Disparados E7.2 (tabela proposta do O15, 052d) e E7.3 (O24 pelas etiquetas, 052h). Pergunta do O18 (tipo de vínculo) aberta ao dono.
- 2026-11-15 12:42: brief selado docs/briefs/105-melhorias-15-11-node-backend-17.md d5eb753b010dc448fa0cc0b48c0fdf6d272b089bc792643bceee08909f735fd4
- 2026-11-15 12:42: E7.4 O18 delegado ao node-backend (feature/105-o18-vinculos, 056) com a decisão do dono (pai e filho ou relacionado).
- 2026-11-15 12:44: 456 (K-362) CLEAN em 6587e0b3, CI verde, forge-check pr aprovado; liberado (fila12-456-CLEAN.txt). D2 CI verde em 8c494dcb; deltas E6.9/E6.10 disparados. K-329 review do delta aprovado (638615f5).
- 2026-11-15 12:44: K-329 QA do delta aprovado (e5ef7bfe); 458 liberado pela regra do fila10 (fila13-458.txt).
- 2026-11-15 12:48: brief selado docs/briefs/105-melhorias-15-11-node-backend-18.md 293d436ca54d37f93330cb992683dd7325cf13a31cd8a81bccc862d732ac648a
- 2026-11-15 12:48: D2 aprovado nas duas revalidações (review 650c7868, QA 57ca6081); A5 de docs/api fica para o merge da develop. D1b (452) DIRTY: E5.6 traz a develop; depois o D2 traz a develop com o D1b e o A5. E7.2 tabela do O15 pronta (d6e6778a): pergunta de aprovação ao dono.
- 2026-11-15 12:48: brief selado docs/briefs/105-melhorias-15-11-tech-lead-11.md 300d2742267141c0a82cbe628ff669cc888336b6931bdf9252605bbc8860cdb2
- 2026-11-15 12:49: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-10.md e76963af48f09fd52c32469418fa4801efd2242d57cf4966f9e4b17027c95e79
- 2026-11-15 12:49: brief selado docs/briefs/105-melhorias-15-11-ux-designer-4.md 0244cdfb65b88d75a63efb77552e5bb981d44051caec2268dba24d1a7232524f
- 2026-11-15 12:49: brief selado docs/briefs/105-melhorias-15-11-node-backend-19.md fd2d7ec13054c801c6639ac8a4d72f2681efa5fe3c17b3c7518304e93b7a6ee4
- 2026-11-15 12:50: Dono aprovou a tabela do O15 (A); E7.5 O15 delegado (feature/105-o15-fase-deteccao, 052d). D1b trouxe a develop (40673366), CI em vigia. K-361 UX do delta: R-1 a R-3 resolvidos, R-4 baixo (legenda Sem tamanho sem barra) fica como cartão.
- 2026-11-15 12:51: entrega conferida 043842a34d11074ce50565155c51e12db6d3f051
- 2026-11-15 12:51: E7.4 O18 entregue (043842a3): origem_bug pelo vínculo parent ou relative do lado do bug; bug conta pelo tipo (ehBug exigia fase_deteccao, nula); versão de critério. A dúvida do autor (vínculo gravado só do lado da entrega) é respondida pelo o18-a: os vínculos aparecem dos dois lados com a mesma contagem; não vai ao dono. Atenção para o O15: o teste web de origem passou a usar o O15 como exemplo de sem dado real; conflita quando o O15 ficar real.
- 2026-11-15 12:52: brief selado docs/briefs/105-melhorias-15-11-tech-lead-12.md 3204be74fb2011a565edf9db1ac0d8bfae389d92258db9572534fe7f43f57769
- 2026-11-15 12:52: K-361: review (7fd9860d) e QA (1097e211, 5d779a73) aprovados no delta; UX resolve R-1 a R-3; R-4 vira K-364. Commit do parecer de UX atualizado (E3.21) antes do PR.
- 2026-11-15 12:58: brief selado docs/briefs/105-melhorias-15-11-react-frontend-8.md 37bc074b89a4932c1b2e132508e3bf205cf6d0786bae0b0576aadf54286f1116
- 2026-11-15 12:58: E3.22 K-363 e K-364 delegados ao react-frontend (fix/105-k363-k364, 041). 456 (K-362) mesclado; 453 e 458 em atualização pelo assistente.
- 2026-11-15 13:00: brief selado docs/briefs/105-melhorias-15-11-node-backend-20.md 8a892febaafaef3f71432dec08099c19ecd821683aa508cec3c475fcbdfea7af
- 2026-11-15 13:00: O18 vermelho no CI (043842a3): cobertura de ramos do server 99,95%; E7.6 ao autor.
- 2026-11-15 13:02: entrega conferida 24a8117ad145e1edf6b8b7589243f6e006dd70f8
- 2026-11-15 13:06: brief selado docs/briefs/105-melhorias-15-11-tech-lead-13.md 6693fc1bc40787085904da27097191e4458c6ee87dc0fadc715178e2a7d119bc
- 2026-11-15 13:07: brief selado docs/briefs/105-melhorias-15-11-security-engineer-1.md e39d15a36b9365e04f6ffa065aeade23abd4fd959fa284b70100df8242babac5
- 2026-11-15 13:07: brief selado docs/briefs/105-melhorias-15-11-ux-designer-5.md 59d7bb3b4ee7d92a5a41f846ebcd7f87b6e36d0f59882730a309eaf4d481b233
- 2026-11-15 13:07: E7.3 O24 entregue (79b4b442) e conferido (o e2e b12 fora do escopo declarado, necessário pela classe Prioritário); classe N com gatilho de segurança (server/package.json). Portões E7.7 a E7.10 (review, QA com regravação do hash do mock, segurança, UX) selados, esperam o CI. Tarefas do dono depois do merge: leitura completa do BusinessMap e bm:criterios-classe-servico. O18 cobertura em 100% (f7e6a76a), CI em vigia.
- 2026-11-15 13:07: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-11.md 6989a2f41fc1d56782b4640c62c144d37bc55cf6bdf25805d5ff0444f732a5ae
- 2026-11-15 13:08: entrega conferida 248e81556881cb3a771c4a3907444d0c3ef393eb
- 2026-11-15 13:08: brief selado docs/briefs/105-melhorias-15-11-ux-designer-6.md 2228e2b4cb68699cd05b724117d6f39803945d90b0680834762c78e2bfbc16bc
- 2026-11-15 13:08: E7.5 O15 entregue (248e8155) e conferido: tabela aprovada no domínio, projeção de fase_deteccao sem sobrescrever histórico, contagem nula abaixo de 20, bugsSemFase; contrato incompatível registrado (ratificar no review). Decisão técnica do time: bug aberto antes da primeira transição do pai usa a coluna inicial do pai (segue a regra do dono). Conflito previsto com o O18 nos testes de exemplo de sem dado real (O15 e O18 trocados): resolver no merge com O14. E7.11 UX do cartão O15 disparado. Tarefas do dono depois do merge: bm:ref-sync e bm:projetar.
- 2026-11-15 13:09: D1b CI verde em 40673366; 452 liberado ao assistente (fila14-452.txt: ready, update-branch, CI verde, merge travado).
- 2026-11-15 13:09: brief selado docs/briefs/105-melhorias-15-11-tech-lead-14.md 98b891a4916cf45495a7a822e00265bf86bdbfa5c00920dbf02166193fc82710
- 2026-11-15 13:10: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-12.md 941c04767723d5c8d93ade817a36da80473e4904b797100d8a99652b4bd7a974
- 2026-11-15 13:10: brief selado docs/briefs/105-melhorias-15-11-react-frontend-9.md bd2f21fb91c85202008dfa3564e18b4360c16756b860dafdd65938c2bda8246b
- 2026-11-15 13:10: K-363/K-364 CI verde; E3.23 e E3.24 disparados. E7.11 UX do cartão O15 entregue (CA-1 a CA-11); E7.12 cartão O15 delegado ao react-frontend na mesma branch.
- 2026-11-15 13:12: brief selado docs/briefs/105-melhorias-15-11-node-backend-21.md 94272309e908a472d4c955531731967c8e716e72e01b9e1944e71d569597f4b7
- 2026-11-15 13:12: O24 vermelho no CI (79b4b442): cobertura do server (E7.13 ao autor) e gate do e2e pelo hash do mock (fica com o QA no E7.8).
- 2026-11-15 13:18: brief selado docs/briefs/105-melhorias-15-11-tech-lead-15.md 8b89e60973d8ea46ca98acc21633341dc7df63495178ecb0f9223afcb1de5336
- 2026-11-15 13:18: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-13.md d750684199265cc848df0a1635a5270d3908556bf3d5e94519abb0e2bbba7a54
- 2026-11-15 13:18: O18 CI verde em f7e6a76a; E7.14 e E7.15 disparados. 458 (K-329) e 456 (K-362) mesclados; 452 no CI depois do update-branch.
- 2026-11-15 13:20: E7.12 cartão O15 entregue (d8803179): CA-1 a CA-11; caso base.n = 0 cai no vazio geral (K-365). A1 do review do K-364 vira K-366. CI do O15 em vigia; depois, review, QA e UX.
- 2026-11-15 13:21: brief selado docs/briefs/105-melhorias-15-11-react-frontend-10.md 0794fc3ff269ec9740774ecd0f17889d6897e62b3b4f0d4a526a8646ab77fbe2
- 2026-11-15 13:21: K-363/K-364: QA reprovou por falta de teste da série só com zero (A1); E3.25 ao autor com A1 e A2 do review. O24 cobertura em 100% (5ccf4239), CI em vigia para os quatro portões. O18 review aprovado (8e77dae4), A1 e A2 recomendados (A2: trocar o exemplo do teste web para O14 no merge com o O15).
- 2026-11-15 13:22: O18 QA aprovado (80d9a364, ponta 882d7e63): mutantes mortos; entra na rodada de merge da develop e PR.
- 2026-11-15 13:23: brief selado docs/briefs/105-melhorias-15-11-tech-lead-16.md 7883df4577bc33d51adca65ef3ee7553930d06a2db6c8638f43a40d5d319f0d0
- 2026-11-15 13:23: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-14.md c492828ad9b787baa3bb7cabd4caa0bb2a94c1063ecafbb40c09c452f0d9aa80
- 2026-11-15 13:27: brief selado docs/briefs/105-melhorias-15-11-node-backend-22.md daa9c3c8d7cbf2030c208da9594a80a21584ca63d03953f5b8112461095f3d35
- 2026-11-15 13:27: brief selado docs/briefs/105-melhorias-15-11-node-backend-23.md c314d0b73a7ca084ceba7bd21c2b54bc76d54b3ce1a2c94aa9af25501c2cf88a
- 2026-11-15 13:28: 452 (D1b) mesclado pelo assistente (beece234); develop ad243395. E6.11 D2 traz a develop com o A5 (041); E1.11 recomendados trazem a develop (052c).
- 2026-11-15 13:28: brief selado docs/briefs/105-melhorias-15-11-node-backend-24.md af4be8e1527541088d4f155952c45df995b6689d94ea7cc4deef0646ca84ab8c
- 2026-11-15 13:28: O15 vermelho no CI (d8803179): cobertura do server e dois testes pg (contagem do ref-sync com a tabela nova; caso da fase de detecção); E7.16 ao autor.
- 2026-11-15 13:30: E1.11 recomendados trouxeram a develop (939bce16), só CHANGELOG; forge-check pr só com a conferência; 457 liberado pela regra do fila10 (fila15-457.txt).
- 2026-11-15 13:34: E7.16 O15 corrigido (cc422df6): cobertura, contagem do ref-sync derivada do arquivo (357 linhas) e erro real na projeção (tipo do parâmetro no INSERT de dim_card_versao). CI em vigia; depois, review, QA e UX. K-364: review do delta aprovado (fd7bf6be). O24: segurança aprovada (A1 recomendado), UX aprovado com ressalvas (pergunta do T2 ao dono).
- 2026-11-15 13:34: brief selado docs/briefs/105-melhorias-15-11-react-frontend-11.md be0b1bf81681490b1eca75afd371cbb862ac2b9d71151774966ea6f351b5c1b8
- 2026-11-15 13:34: brief selado docs/briefs/105-melhorias-15-11-node-backend-25.md 5b3c01963caa5ed911bb6373ba729e8bf5418e37cc35534e48a198c17aff837e
- 2026-11-15 13:36: 2026-11-15: E6.11 D2 trouxe a develop e corrigiu A5 (bc27eae6, CI rodando). E3.27 K-363/K-364 QA delta aprovado (docs/qa/105-k363-k364.md), head 59b90142 em CI. O24 review aprovado (docs/reviews/105-o24.md, 8bff4a92), achados recomendados A1-A5; QA rodando. E3.28 K-361 e E7.17 O18 trazendo a develop.
- 2026-11-15 13:37: brief selado docs/briefs/105-melhorias-15-11-react-frontend-12.md 853d9f9dac78ee7292461377a0ac7340d29679a2fcd3b8f066ebdb0d3c8589c9
- 2026-11-15 13:38: brief selado docs/briefs/105-melhorias-15-11-security-engineer-2.md 99f31264c6c966d19cf04c282d4cb1171ffd915499d7197ee62be876013ce03c
- 2026-11-15 13:42: brief selado docs/briefs/105-melhorias-15-11-node-backend-26.md 64a1a4d753e718980d939551ce7d6e04582e01dc82289868b5788b3eb2eba2ac
- 2026-11-15 13:44: brief selado docs/briefs/105-melhorias-15-11-ux-designer-7.md d1ffc853a53e2cbddd65b919c3ca646f0a7262e4f4637045adfd06f584c23144
- 2026-11-15 13:45: brief selado docs/briefs/105-melhorias-15-11-tech-lead-17.md f5d47ececb440ff98f3671c2d816f48592146427329d1682799385abcf2b08b6
- 2026-11-15 13:48: brief selado docs/briefs/105-melhorias-15-11-tech-lead-18.md 9c644bb0798448d0bb30185c6df026762d412d55554a72a7ef95eb05cf7872d2
- 2026-11-15 13:48: 2026-11-15: K-361 (43d1faac) e K-363/K-364 (59b90142) com CI verde e portões aprovados: PRs pedidos ao assistente (k361-k364-abrir-pr.txt), merge liberado pela regra do fila10. O24: segurança (3e39317b) e UX (a5cd560e) versionados na branch; CI do head rodando. D2 (bc27eae6) CI verde; review e QA revalidam o delta do merge da develop (E6.12, E6.13). O15: E7.20 corrige o CI (cobertura do web e versão O15/O16).
- 2026-11-15 13:50: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-15.md fc074f668bf7b264155bc44e98d4d62690ebaff308b43fe9e604bc1c27670db0
- 2026-11-15 13:56: brief selado docs/briefs/105-melhorias-15-11-tech-lead-19.md f3eb46246ecec4282278610ea6014d2d1009b5cedaddba1c2f09226722b7ecc0
- 2026-11-15 13:58: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-16.md 2d1c2165f28f4bf3b67e515d55e3aaa38c1930c2d4fcd7b162858f91e153135e
- 2026-11-15 14:02: brief selado docs/briefs/105-melhorias-15-11-tech-lead-20.md 89387eb38aca6dacb1c5343471403134cd1c3213b3e1ed65557baedf3cea3fbb
- 2026-11-15 14:06: brief selado docs/briefs/105-melhorias-15-11-node-backend-27.md 0b4e806c83fa12c513ecfee2f1580bc76a57fec06deab9c1711d21a5dd8eb359
- 2026-11-15 14:07: 2026-11-15: E3.29 CHANGELOG das quatro branches resolvido (K-361 0fbcffa8, O18 79493687, D2 60fbd652, O24 d2527c89), sem conflito entre si no CHANGELOG. Conflitos de código entre O18, D2 e O24 (origem.ts, criterios.ts, normalizador/projetor, qa-f6-painel): ordem K-361, O18, depois D2 e O24 trazem a develop pelo time (fila16). Dado de retro: CHANGELOG único gera conflito em toda fila paralela; prettier do CHANGELOG já falha na develop. K-354 iniciado (E3.30).
- 2026-11-15 14:09: brief selado docs/briefs/105-melhorias-15-11-tech-lead-21.md d030e748fe2d05f12b0ed9058c84d780769ee5d802d0bc2925de99f3a069720a
- 2026-11-15 14:10: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-17.md e25e77997f2eecff62a407fc3b8cb1b4ba310f009a5b7f34a510bd4855bdcb7e
- 2026-11-15 14:10: brief selado docs/briefs/105-melhorias-15-11-security-engineer-3.md ed502fbd23f4f2091a6a19ddf665860cbdb0b48e3e9d45b0a00bfc549c9880c8
- 2026-11-15 14:10: brief selado docs/briefs/105-melhorias-15-11-ux-designer-8.md eb83d8f16fd0966dd848a641dc818520d35eadf9e512cf6e34e9c95ff7dad356
- 2026-11-15 14:13: 2026-11-15: O15 (d7059234): review aprovado (docs/reviews/105-o15.md, d54a5cc1; A1 recomendado projetor.ts:294 tabela vazia deixa fase velha; PR com teto excedido). UX aprovado com ressalvas (docs/ux/105-revisao-o15.md na worktree 041, sem commit): médio 1 = K-365, nota o15-fora no vazio, tratado como aplicação da decisão A do dono (publicar com nota). QA e segurança rodando.
- 2026-11-15 14:16: brief selado docs/briefs/105-melhorias-15-11-tech-lead-22.md 2775ac37458d4cbdf0fd0b7e910c69ad0f5089bc73725340adcaadca22dc0267
- 2026-11-15 14:17: 2026-11-15: K-354 (E3.30, e55be58e): itens 2 a 5 feitos (só testes e CHANGELOG). Item 1 parado: PERGUNTA ao dono: o contador fluxo_multiplo (e sem_agente) conta chamados distintos ou versões do staging no lote (hoje versões; textos dizem chamado)? Fila depois do T2. O15: QA (e5c2ae20) e segurança aprovados; todos os portões aprovados.
- 2026-11-15 14:20: brief selado docs/briefs/105-melhorias-15-11-react-frontend-13.md 038b73ce5ba301aa075323ad62e740f3f2b695aed5716435cd35e886e4f204f5
- 2026-11-15 14:25: brief selado docs/briefs/105-melhorias-15-11-react-frontend-14.md 7de2e542d2a31747225e6e6d443c2abc4bed5ed2481223b22484433c8cfea51b
- 2026-11-15 14:27: brief selado docs/briefs/105-melhorias-15-11-tech-lead-23.md 3fc92088d682bb3ebc2a97cbeae8d233dd672fda79bb35290d8acfade0d589d8
- 2026-11-15 14:27: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-18.md ac29cce858d024301dc92f3dc4ce5cbc76296636cee7b8db91c8a40ed8b0ffce
- 2026-11-15 14:28: 2026-11-15: K-351 (E3.31, 8a576277): texto do S1 diz P1 e primeiro atendimento do P2 em horas corridas, o resto em horas úteis; código confere. Dado de retro: o agente tentou git stash (proibido), falhou no sandbox sem dano. K-354: review e QA rodando (E3.32, E3.33).
- 2026-11-15 14:31: 2026-11-15: K-354 PR 463 aberto (d7f3247b), fila depois do 461. K-365 (E7.30, e7da347c, branch saída do O15): nota o15-fora no vazio do O15, só para o O15; CI rodando. Plano: depois do O18 na develop, a branch do O15 recebe a develop e o K-365 juntos e passa por uma revalidação única (review, QA, UX) antes do PR.
- 2026-11-15 14:34: brief selado docs/briefs/105-melhorias-15-11-node-backend-28.md 16996deeecb1faf8710e3a662cab7d18b486f6699c8b837f39e7709a5cf0f42a
- 2026-11-15 14:39: 2026-11-15: K-360 pronto sem código: consulta na base real vazia (cada uma das 50 equipes está em um quadro só). Achados da consulta: K-367 (vw_transicao_canonica sem GRANT) e K-368 (140 colunas com tipo_coluna nulo, apoio ao WS1).
- 2026-11-15 14:39: brief selado docs/briefs/105-melhorias-15-11-tech-lead-24.md 54757f076f068d29f1929682cf5b464ba66fccba8914f2029913ef036f8eb696
- 2026-11-15 14:39: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-19.md 47e53bf10556c9797c07f1293fe09d5c1e2a0ba727bbf72c1c204e206e68b7d5
- 2026-11-15 14:39: brief selado docs/briefs/105-melhorias-15-11-ux-designer-9.md de4ca6b1c1a8b1ff1b11d18a716d4e7de417b71e355044ca27bde55139698065
- 2026-11-15 14:42: brief selado docs/briefs/105-melhorias-15-11-tech-lead-25.md d9b8f70fa455129a6801b95d75bb0ce0ec110eae90b434176d20202fbebc41b9
- 2026-11-15 14:42: brief selado docs/briefs/105-melhorias-15-11-react-frontend-15.md 9ed34387217c933a841b179620c134c24b7e353780eed18d364e14b5708dfb9d
- 2026-11-15 14:44: brief selado docs/briefs/105-melhorias-15-11-tech-lead-26.md 48ecb75c8edc4984dc6f5a9f93074d68c7d7769cea9fe8910824227b4c68d376
- 2026-11-15 14:44: 2026-11-15: K-351 E3.39 (374589e9): A1 e A2 da UX aplicados no S1; A3 parado. PERGUNTA ao dono (baixa, na fila): o que 'registro posterior' quer dizer na exceção de SLA (excecao_sla_registro_posterior), para o texto do S1 e do S2? K-364 (b71d289d) com a develop, fila depois do 463.
- 2026-11-15 14:45: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-20.md a0a8f3453b7051becadd6ba5e5cd2544275f12dbc58ca363187a777879ae446d
- 2026-11-15 14:47: brief selado docs/briefs/105-melhorias-15-11-software-architect-1.md 91a729fdb475791d7987f7c91f3ad91f915d2e0d94f8d97565cb6c76e22fc003
- 2026-11-15 14:51: 2026-11-15: K-367 fechado sem código: falso alarme (dspd_api lê a view; a sonda via information_schema rodou como dspd_coletor). Dado de retro: conferência de GRANT por information_schema dá falso negativo; usar has_table_privilege ou pg_class.relacl. K-351 PR 464 aberto (aafcbee0).
- 2026-11-15 14:54: 2026-11-15: K-368 fechado sem código: as 140 colunas sem tipo são todas colunas-mãe, sem tipo por desenho; configuração do BM completa. Dado de retro: achado de consulta sem cruzar com eh_folha virou cartão (dois falsos alarmes no dia: K-367 e K-368).
- 2026-11-15 14:59: brief selado docs/briefs/105-melhorias-15-11-node-backend-29.md d013d6ee7cbd6f63eff2d7cb73bbe66959adab6479ac97c2e72b4f713eb5191f
- 2026-11-15 15:08: brief selado docs/briefs/105-melhorias-15-11-tech-lead-27.md 55a1c7af00f35d2bb98158c45587ad10713ba6ad78780698dc61f6a1be4004f5
- 2026-11-15 15:27: brief selado docs/briefs/105-melhorias-15-11-tech-lead-28.md cd23831b262f99568aa8710188e909ab71df9f1557c6ab6d61c5f6b46e0cdbe4
- 2026-11-15 15:28: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-21.md acb1fda2834701ec533069547e148baac1e4cec86aa85f7edb11bb35be71aae6
- 2026-11-15 15:30: 2026-11-15: E7.31 pilha feita: D2 3054dbbb (com O18), O15 132e19a2 (com K-365 e D2), O24 c67adf98 (com O15). Conflitos por união, sem decisão de comportamento. Depois do O18 na develop (461, c145c18f): D2 sem conflito; O15 e O24 só no CHANGELOG. Próximo: revalidações do D2 (E6.14, E6.15), O15 (com K-365, também UX) e O24 (mais texto do T2 pela decisão A).
- 2026-11-15 15:30: brief selado docs/briefs/105-melhorias-15-11-react-frontend-16.md 4320fb483c6e7521a1cacbec814044328aa9f3cdc47ac78eaf1c4737dc564dab
- 2026-11-15 15:34: brief selado docs/briefs/105-melhorias-15-11-tech-lead-29.md 5b6152fa68365e7051b678f9e8d072f9e68eb4ebb0d0d262ab32942c9f346c87
- 2026-11-15 15:35: 2026-11-15: D2 revalidado por review (55bc6ff6) e QA (b101b788) no código 3054dbbb. Mas o O18 entrou na develop por squash e a pilha volta a conflitar com a develop nos mesmos 4 arquivos (sem ancestralidade). E7.34: tech-lead traz a develop em cascata para D2, O15 e O24. Dado de retro: empilhar sobre branch que entra por squash não evita o conflito; empilhar só depois do merge, ou integrar pela develop.
- 2026-11-15 15:43: brief selado docs/briefs/105-melhorias-15-11-tech-lead-30.md 5f0f6831ade88453c4d69b6125c7803a778b241e68ebee78f0bebdb747e94bc3
- 2026-11-15 15:43: brief selado docs/briefs/105-melhorias-15-11-tech-lead-31.md 44313c17ef869353ae61ff0f63ab41539895c1be3dfcbd60215b2912fefc6af8
- 2026-11-15 15:43: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-22.md 84c084ec0b54c0bab63b3a41f886da88396484f0c63d03b70b74aaae0e3ca834
- 2026-11-15 15:43: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-23.md 83624eef3538a1d792274f6c4c84905ab49712bb66286749c1671c85c355d9ea
- 2026-11-15 15:51: brief selado docs/briefs/105-melhorias-15-11-ux-designer-10.md 87b978139c25ae824d2be61c67b723b6e0425f2796b5cd12ddbce4f3b0363bea
- 2026-11-15 15:52: brief selado docs/briefs/105-melhorias-15-11-tech-lead-32.md 29c71f053e9638913613a3b956e99dc3ea1e18e29f49dc2db0f45015c4237e9d
- 2026-11-15 15:52: brief selado docs/briefs/105-melhorias-15-11-tech-lead-33.md 6bd3c729de6c8c234e7e103f1c7fd999de50bc25a612e95cecfed110fe6c6ae1
- 2026-11-15 15:53: brief selado docs/briefs/105-melhorias-15-11-ux-designer-11.md b2feae502c439e7a9bf8387e63c4d40f3a516f966939fb8639ba82807c3097a4
- 2026-11-15 15:54: brief selado docs/briefs/105-melhorias-15-11-tech-lead-34.md 5aca68a5f00ee72fefd55e43ff8e82129cbbf67b92deec395aeec7bb95b3ad4e
- 2026-11-15 15:56: brief selado docs/briefs/105-melhorias-15-11-security-engineer-4.md 47b99f33af44beebb503434a30f6ab82bfbfa4a5819036fe0fbd6b6485155db9
- 2026-11-15 15:59: brief selado docs/briefs/105-melhorias-15-11-security-engineer-5.md bc6470222b9a1f33fec6a1ca8dbae4a138f8648f3488850a58f5b985d32918f4
- 2026-11-15 16:20: brief selado docs/briefs/105-melhorias-15-11-tech-lead-35.md 96ab01964756751771257d9f7c104adf44f2bd142bb95fa27b2a28251365f993
- 2026-11-15 16:34: brief selado docs/briefs/105-melhorias-15-11-node-backend-30.md 2fe7d350c4b66008efda6783251e9217e8ec9a3b5dd210503399dd6cd853a271
- 2026-11-15 16:38: brief selado docs/briefs/105-melhorias-15-11-tech-lead-36.md d1596ffb7d591a926f702acbbcf3010eaa2f101bc6e6f34b13e0c2a0cd8d5940
- 2026-11-15 16:38: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-24.md d405626f4003faf010d1f3414916a07f1914d9c5932dd8ca1d174b7eabf84312
- 2026-11-15 16:43: 2026-11-15 19:40: PRs 464 (K-351, e2e3f07d, verde) e 465 (O15) mesclados na develop pela conta do dono, de outra sessão (Chrome), fora da fila do assistente. O 465 entrou em d8956a30 (= 78661e9a aprovado + merge da develop com o K-351, sem mudança de código do O15) com CI ainda rodando. Vigia no CI da develop 157b50e0. O24 (466) parado até o CI fechar.
- 2026-11-15 16:45: brief selado docs/briefs/105-melhorias-15-11-tech-lead-37.md 95ee58a16262a61a7427c3b84a9b0cfdc5ec97c41c8ab9742b35a634ffdc8d2b
- 2026-11-15 16:49: 2026-11-15: CI da develop 157b50e0 (com o O15) todo verde. PR 467 (contadores do K-354, 28899260) aberto. 466 (O24) com a develop em a0344938; o assistente resolveu os mesmos conflitos numa worktree própria, a pedido do dono, sem push, e o resultado nos 11 arquivos em conflito é idêntico byte a byte (prova independente). Fila: 467 e 466, o que ficar verde primeiro.
- 2026-11-15 16:53: brief selado docs/briefs/105-melhorias-15-11-agile-coach-1.md 8f4ca850b954099a902a87223eea952a0401499f9267f2430ce5fcaed63702e5
- 2026-11-15 16:57: brief selado docs/briefs/105-melhorias-15-11-react-frontend-17.md b6b57583b4c484453f6761c7e416293f61ddc27df918e9943508bcaa1751a87d
- 2026-11-15 16:59: brief selado docs/briefs/105-melhorias-15-11-react-frontend-18.md 5fe029cf756dfa3845430bcd292b4cc72755ef9c58e40730a5f512fadd21d7f2
- 2026-11-15 17:04: brief selado docs/briefs/105-melhorias-15-11-tech-lead-38.md 077f6fcd39ce44fca04e5f27cadc59bce19e86eb74fee620f05d2d6f4729135c
- 2026-11-15 17:04: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-25.md a1e6b1eb20e21111cc1ea71143ff9c3210e1f48d4cc5772408fee95cd1ec18c3
- 2026-11-15 17:07: 2026-11-15: 466 (O24) mesclado (a0344938, todos os checks verdes). As quatro branches das cargas (O18, D2, O15, O24) estão na develop 0358e417. 467 (contadores) em update-branch 4638019c. Próximo: promoção develop -> homolog pelo tech-lead e PR de release para o dono; roteiro de cargas roda depois do merge na main.
- 2026-11-15 17:13: brief selado docs/briefs/105-melhorias-15-11-devops-engineer-1.md e64d55f4e3a18e79bff1e953cb3e7bc08629c48553ea1031fd44d2e4164f9fa5
- 2026-11-15 17:16: brief selado docs/briefs/105-melhorias-15-11-tech-lead-39.md e2b56bf2ef32ffe01a1288379b4761265f3a8df212cd07994a27e09b3ee64b61
- 2026-11-15 17:17: brief selado docs/briefs/105-melhorias-15-11-node-backend-31.md 436895f0786b27132de3ea4f12b37e5b87d07bd2a704ae7884f7be75cc6e4d9d
- 2026-11-15 17:17: 2026-11-15: roteiro da release (docs/devops/105-roteiro-dono.md, docs/105-release d0ba45d3): falta migração 0038 no rascunho; e os chamados já projetados ficariam com dim_chamado.fluxo nulo (projetor só trata staging não projetado; nenhum comando preenche). E6.16: comando ac:reprojetar-fluxo antes da release.
- 2026-11-15 17:19: 2026-11-15: medição do assistente na base real: migração 0038 não aplicada (última aplicada 0037; dim_chamado.fluxo não existe); dim_chamado com 5144 chamados, todos ficam com fluxo nulo depois do db:migrate: o ac:reprojetar-fluxo cobre 100% da base. Ordem das cargas: db:migrate -> ac:reprojetar-fluxo -> roteiro (o roteiro do devops já traz db:migrate no passo 0.2).
- 2026-11-15 17:21: brief selado docs/briefs/105-melhorias-15-11-ux-designer-12.md 2a8d1c7902a25368a6dd7d1bec550fd4a70a81a7a5deb5f430b859a37440819c
- 2026-11-15 17:22: brief selado docs/briefs/105-melhorias-15-11-react-frontend-19.md fa699e142d10071d3dbb7e3b8edf9333f162e894c6a4a8b4a307f99a1f74045d
- 2026-11-15 17:25: brief selado docs/briefs/105-melhorias-15-11-tech-lead-40.md 19689b1aeec24e3959e00cbbbb87c28ed3dcf546330cc7eee849567403b524b6
- 2026-11-15 17:26: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-26.md ec73127d789828f5eb32bbadf3ba34be2f7b7402d9508e433792bea82105199e
- 2026-11-15 17:28: brief selado docs/briefs/105-melhorias-15-11-tech-lead-41.md f1e119ccf1bb3e2b34b36ef112ba2e5a288b9a0f32d5ce7aa5ef55cf746aa7c5
- 2026-11-15 17:29: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-27.md 37d487888fc6a77b261625f52e9acd89b49b5a62710d541ea5a7aeb97dcd7560
- 2026-11-15 17:29: brief selado docs/briefs/105-melhorias-15-11-security-engineer-6.md c3d822d4265587e4f588499575185ea7b790cf7d0c4c94c5aa05b721f8b6b8d5
- 2026-11-15 17:35: brief selado docs/briefs/105-melhorias-15-11-node-backend-32.md df091aca8c652c03d25ae7018e29b5e2a01e509e7a0041ec7de1db3967a966f4
- 2026-11-15 17:38: brief selado docs/briefs/105-melhorias-15-11-tech-lead-42.md a7e3841d6be78504d7e95db68de6b0a3fac7373b76f22dac4d1fa81317e8e386
- 2026-11-15 17:40: 2026-11-15 ERRO-JARVIS: pus dois agentes na mesma worktree 041b ao mesmo tempo (QA E3.55 do registro posterior e re-review E6.21 do reprojetar-fluxo); o QA recuperou por cherry-pick, sem sujar a branch. Dado de retro: uma worktree por agente ativo.
- 2026-11-15 17:40: brief selado docs/briefs/105-melhorias-15-11-tech-lead-43.md 4f08889d739f54ac5b9481084556312e56ca62b33c9dfeaea858457a72617da2
- 2026-11-15 17:50: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-28.md 507a5550d65f73b48e3d39f8ce692bbc68a32a415f1c8498e6cf5c648b166ac4
- 2026-11-15 17:51: brief selado docs/briefs/105-melhorias-15-11-security-engineer-7.md f6f6a0e01653c311f93f6192022784b9d6499e01fa6712257e1fe07229547b7f
- 2026-11-15 17:54: brief selado docs/briefs/105-melhorias-15-11-devops-engineer-2.md 8d6810b810865dfcc5563a9f58da2838cff1add2e0f49d662bf7b7bad2b0fda4
- 2026-11-15 17:58: brief selado docs/briefs/105-melhorias-15-11-node-backend-33.md 7566e779ad543ad6f5aef79009d4fa67547dfee8e2c7dd32711ad90059c2379e
- 2026-11-15 18:00: brief selado docs/briefs/105-melhorias-15-11-devops-engineer-3.md 5eedef22d01e72134ec32cdda587d439bc4892f56fd78141d48f9926f10a9aa4
- 2026-11-15 18:01: brief selado docs/briefs/105-melhorias-15-11-tech-lead-44.md ac2acb9de9821de97d3b5c15c597f3bea1c3b4f1093f5dbd15770fc3dc839f90
- 2026-11-15 18:01: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-29.md 7aba52a636eb9b52730c0d4420686868e16fa08b7778917ab3bcc5336c71f9dc
- 2026-11-15 18:10: brief selado docs/briefs/105-melhorias-15-11-tech-lead-45.md 290820923ba3bf601a2adb700e3607785d54f01fca0513c20b3c251d87512018
- 2026-11-15 18:11: brief selado docs/briefs/105-melhorias-15-11-security-engineer-8.md 6abcf90bb5dc39a5efc9fc848451513d8323f3b21e9e785423451e24246b57ad
- 2026-11-15 18:14: brief selado docs/briefs/105-melhorias-15-11-tech-lead-46.md 5ad8fb8581a9cc53203a60c6ff06f0fafb376fe2b86dee15b1f92fadc1a2b600
- 2026-11-15 18:18: brief selado docs/briefs/105-melhorias-15-11-tech-lead-47.md 41fca2a72cbbc5294d05dc5b4a7fb24828358d5c29defda253bee44605b6c208
- 2026-11-15 18:18: brief selado docs/briefs/105-melhorias-15-11-security-engineer-9.md 0a8a00df66d2f91a5ef810cd8d725f9083ba5524537bfa9fa3bd601ede2f6809
- 2026-11-15 18:19: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-30.md 5b007e36cd27bad4ecab9dffd557b573522a60c1755ebe65c2016c06050d6b98
- 2026-11-15 18:19: brief selado docs/briefs/105-melhorias-15-11-devops-engineer-4.md d61ea319e3752a7ad1d541d61c80af6aa31d03cae235c25679849d7af6c00d77
- 2026-11-15 18:41: 2026-11-15: devops da release 105 aprovado (docs/devops/105-release.md, 9d2cea77): ensaio do roteiro num Compose descartável (migrate até 0038, down e migrate de novo, ac:reprojetar-fluxo rc=0). Recomendados: A1 rollback da 0038 no roteiro; A2 referências velhas (branch e ponta) no passo 0.3. Achado: scripts/db-backup.sh lê PGPORT e ignora PG_PORT; no ensaio apontou para a base real 5432 (só leitura, falhou sem pg_dump): cartão para corrigir.
- 2026-11-15 18:43: brief selado docs/briefs/105-melhorias-15-11-tech-lead-48.md f2cf99ba7e7029f81ee0227d21df6ad77fa28afbf5c53eb93aa01ea1407de59c
- 2026-11-15 18:43: brief selado docs/briefs/105-melhorias-15-11-devops-engineer-5.md a9fde518ab68193179505f1f4b65bd8313239eaca74a00807548eddc2f3c232d
- 2026-11-15 18:46: brief selado docs/briefs/105-melhorias-15-11-tech-lead-49.md 7f01d2e6fa4354dcde4a7c27f7743eeb826d16d09ca293f4cdc1f734a1d2ffcf
- 2026-11-15 18:59: brief selado docs/briefs/105-melhorias-15-11-devops-engineer-6.md bd067945fabc09126910c7368b4adf71e2ec763ccc191ab3eeede5cecc860c04
- 2026-11-15 19:01: brief selado docs/briefs/105-melhorias-15-11-tech-lead-50.md d07ba901c9dee0c18ef0ea79e532a224475de73835dcdca1d5cc63fa8839b075
- 2026-11-15 19:01: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-31.md 64565280fb6fb25e2c5cec1998715e0e01c39f5d8bd44d58128b4d01c9bb5a7d
- 2026-11-15 19:05: brief selado docs/briefs/105-melhorias-15-11-node-backend-34.md 4114f902e43fca8f6ec5b9d58c20316eff1d11546515dc7e81de5c829ce8bd73
- 2026-11-15 19:05: brief selado docs/briefs/105-melhorias-15-11-react-frontend-20.md 1c63fb91080d9b04dd5ff6b996547a9296ed88288db9e65e970924e8f6de0480
- 2026-11-15 19:08: brief selado docs/briefs/105-melhorias-15-11-tech-lead-51.md 6194f47ff40608bf78f9bd6fc7420bc9d94ab41d24f750fc474a953c1cbb80b3
- 2026-11-15 19:08: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-32.md f7da121475caff2d807a409074be38f613779bd7e4860fc87e639470a447bcd3
- 2026-11-15 19:09: brief selado docs/briefs/105-melhorias-15-11-security-engineer-10.md 0534ee4aee60de12dc40df019df3873d6771f68d1b50794ddccf3211659976d6
- 2026-11-15 19:13: brief selado docs/briefs/105-melhorias-15-11-tech-lead-52.md 2a80e17bb14177ce02740cfafcddc730561cae1138aacfad3a882639cbbbdddb
- 2026-11-15 19:13: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-33.md dc475284d738f66c58d775215443d4e308fec21b6e396cc75d71516039b6dbac
- 2026-11-15 19:21: brief selado docs/briefs/105-melhorias-15-11-tech-lead-53.md afff099dd9d6f4a3790e88c35759d87705ffe4640fd686e86b21b7c44f13ee32
- 2026-11-15 19:33: brief selado docs/briefs/105-melhorias-15-11-agile-coach-2.md 109785fd5c599d71add71abfe794bc34fa2b93303afcaed5c01ae98c37b0048c
- 2026-11-15 20:07: brief selado docs/briefs/105-melhorias-15-11-tech-lead-54.md 87b67cae26543a7f3d6c21a33ba2762182777b183bbc2509a755cdfd08ee2a57
- 2026-11-15 20:09: 2026-11-15 noite: o assistente repassou autorização do dono para mesclar até a main e rodar as cargas. Jarvis manteve a regra inviolável do CLAUDE.md (main só pelo usuário): PR homolog -> main será aberto, não mesclado. PERGUNTA para a manhã: mudar a regra para o assistente mesclar a main com tudo verde? E rodar as cargas pelo assistente logo depois do merge da main?
- 2026-11-15 20:13: brief selado docs/briefs/105-melhorias-15-11-software-architect-2.md 5c3cc4ca602fde8fdb88965a6d898349467e2374e1d7c8ab70001d16b617c345
- 2026-11-15 20:20: brief selado docs/briefs/105-melhorias-15-11-node-backend-35.md 79b9c8a9d9766c2daaeae6a24b454b08e93abe27463396a0a077ca44a4b2bcde
- 2026-11-15 20:21: 2026-11-15 noite: consultas do assistente. O26: há dado; 281 pares com mudança no conjunto de responsáveis em novembro (91 entre conjuntos não vazios) sobre 31262 pares; 15703 de 18879 cards com responsáveis; histórico de responsáveis só desde 2026-11-09 (corrige a medida antiga Q-RO-4b/4c). S11: consulta parou em c.fluxo (0038 não aplicada); fluxo_proc não carregado em ref_dominio (ac:ref-sync); etapa Causa Raiz em 187 chamados. O S11 só mostra número depois das cargas do dono.
- 2026-11-15 20:25: 2026-11-15 23:08: release 105 na homolog (PR 472, merge commit ff1163dd, pelo tech-lead); portão da homolog verde (run 43773145615) e CI (43773145610). PASSO 3 mandado: o assistente só abre o PR homolog -> main; o dono mescla.
- 2026-11-15 20:36: 2026-11-15 noite: assistente adiantou o passo 0.1 das cargas (worktree ~/Metricas/MetricasDSPD-main em b01a9d6a, pnpm install rc=0); espera o PR 475 MERGED pelo dono. Achado para o roteiro da próxima release: pnpm não está no PATH de shell não interativo (fica em ~/.nvm/versions/node/v24.22.1/bin). 473 na develop (cade5734); 474 em 6df4bcaf.
- 2026-11-15 20:44: brief selado docs/briefs/105-melhorias-15-11-react-frontend-21.md ad6090cbb9eb3e4940c2bba1ff470ff5b27dd4d23a1614156c7c0a0e9572cf6d
- 2026-11-15 20:59: brief selado docs/briefs/105-melhorias-15-11-tech-lead-55.md b5913344f6f3d32f4390ab50d28fef28a0a89eaa5868bafdd5332cd553363a17
- 2026-11-15 20:59: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-34.md c56bf0dcddf59295b8b61531da43a07ff94cb8f65b271e35918d4a0836429876
- 2026-11-15 20:59: brief selado docs/briefs/105-melhorias-15-11-ux-designer-13.md 9a34e51e1565b9db0ce277e978ee9b5b7baab7e2e9cf7858aedac2998ea1ce7b
- 2026-11-15 21:12: 2026-11-16 00:07 UTC: dono mesclou o PR 475 (release 105) na main (58609c15). Cargas pelo assistente: backup do dia ok; db:migrate aplicou a 0038; ac:reprojetar-fluxo lidos 5144, preenchidos 4680, múltiplo 167, sem fluxo 297; ac:ref-sync (fluxo_proc 5, etapa_fluxo 114); bm:ref-sync (ref_dominio BM 10 -> 357); bm:coleta carga-inicial --projetar rodando. S11: review reprovou só pelo hash do mock (QA regrava).
- 2026-11-15 21:13: brief selado docs/briefs/105-melhorias-15-11-react-frontend-22.md 8b1f8485a0fd1ff6905485ee7e0bc2984f2089e73ef24430ec783318f87c6f47
- 2026-11-15 21:14: 2026-11-16 noite: passo 3 das cargas (bm:coleta carga-inicial --projetar) caiu em 20 s por SIGHUP (rc 129) ao fechar a sessão do WSL; relançado em tmux carga105. Lição para o roteiro da próxima release: comando longo disparado por agente pelo WSL roda em tmux ou systemd-run, não só nohup.
- 2026-11-15 21:25: brief selado docs/briefs/105-melhorias-15-11-node-backend-36.md 057595f175933159327554b42933e18fefb980f95a183e40f7fdb457e3b50f7b
- 2026-11-15 21:26: 2026-11-16 noite: passo 5 recusou com parametros-mudaram (fluxo_sha256, vocabulario_sha256) por causa do ac:ref-sync da própria noite (D2); Jarvis deu a ordem do --reconhecer-mudanca uma vez. Passo 4 (data do critério da classe) pendente até uma coleta trazer etiqueta; diagnóstico das etiquetas com o node-backend.
- 2026-11-15 21:29: 2026-11-16 noite: cargas da release 105 concluídas (resultado-cargas-105.txt): reconhecimento rc 0; dim_card 18983 (classe 0 em apuração, origem_bug 842, fase_deteccao 229); dim_chamado fluxo 4680 de 5144; ref_dominio BM 357; fluxo_proc 5, etapa_fluxo 114. Pendentes: passo 4 e a causa do O24 zero (diagnóstico pronto, assistente rodando).
- 2026-11-15 21:37: 2026-11-16 noite: diagnóstico das etiquetas fechado (resultado-diagnostico-tags.txt): 96 etiquetas no BM, nenhuma é Urgente, Prioritario, Prazo fixo ou Padrao (só 1 quase-casamento com Prazo fixo); 5746 cards com alguma etiqueta, 0 com classe; stickers e cardTypes também sem classe. PERGUNTA para a manhã: as quatro etiquetas de classe não existem no BusinessMap; criar (WS1) ou a classe está marcada de outro jeito? Passo 4 segue sem rodar.
- 2026-11-15 21:38: brief selado docs/briefs/105-melhorias-15-11-node-backend-37.md 211c58ff160ee1ecb148e669e61847feaa2ede3edd480a547fb8b8af17d0ef93
- 2026-11-15 21:43: brief selado docs/briefs/105-melhorias-15-11-tech-lead-56.md c22466524d4a83686e78fbabdcebc91ec24957747662530ca8574209220997c9
- 2026-11-15 21:43: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-35.md 6b185562413b1d69f4fbde9f4d359cdfb3d580f893690f8eb5abce97a0808e46
- 2026-11-15 21:44: brief selado docs/briefs/105-melhorias-15-11-ux-designer-14.md 11687a3d4c47d286093997829187ac079529260649dcb13fd67896558da6a193
- 2026-11-15 21:45: brief selado docs/briefs/105-melhorias-15-11-tech-lead-57.md af46ef346b2c17a9eda08a80dd22620a2549cffa993a6ed23f0846f7a40abce0
- 2026-11-15 21:45: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-36.md 4b249106e1f7cb1bb71254ac2b625d9e3e7454083fd430a9aa1e52f2f79cb854
- 2026-11-15 22:12: brief selado docs/briefs/105-melhorias-15-11-react-frontend-23.md bfa07bc362e9b67844405945b83f634ffcc592767e893ae7c1f21875008ffe44
- 2026-11-15 22:13: 2026-11-16 madrugada: PR 476 (S11) vermelho no e2e: e2e/tests/complementares.spec.ts:8 ainda lista S11 em MOCK. Sexta vez no dia do padrão teste velho afirmando mock quando a métrica vira real; o e2e só roda em pull_request, então o autor não vê antes do PR. Candidata para a retro: o autor rodar o e2e afetado (ou um grep do id da métrica em e2e/) antes de pedir PR.
- 2026-11-15 22:14: 2026-11-16 madrugada: E6.38 tirou S11 do conjunto MOCK do e2e (b9bfcfc2, só teste; COMP-01 e COMP-13 verdes local). 476 liberado nesse head com CI do PR verde.
- 2026-11-15 22:38: 2026-11-16 madrugada: PR 476 (S11, Decisão 18b) e 477 (aviso de etiquetas) na develop (81d35af7), para a próxima release; e2e verde. Fila zerada. Pendente para o dono: validar a interface da 105; criar as etiquetas de classe no BusinessMap e depois o passo 4; O26, P-S11-1, texto do contorno, O14, O22, EI_SUST.
- 2026-11-15 22:47: brief selado docs/briefs/105-melhorias-15-11-react-frontend-24.md 8dcce4499eb8c456da97f327e8a72699dbdb9cb5eca93143308f40b5f083d7b1
- 2026-11-15 22:52: brief selado docs/briefs/105-melhorias-15-11-tech-lead-58.md cbb6383422442290bb57857c37bf0cdad4060bd2270ca4ba27cc483f392363e1
- 2026-11-15 22:52: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-37.md a2bfbee83a07d3163ce225a22c699c08b1ab155f72fe342d9b50710fecd8c793
- 2026-11-15 23:08: brief selado docs/briefs/105-melhorias-15-11-react-frontend-25.md c4a0f8c2686a11e861a02caf9bf64f84b7b029328f0db7bcda053aa41b21329d
- 2026-11-15 23:11: brief selado docs/briefs/105-melhorias-15-11-tech-lead-59.md 08911c14d90b9d142e0c1dd0655fac7d0e5baa3a5ee88c996750a04cae72a2b9
- 2026-11-15 23:19: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-38.md 9b4b0ea9276dc9ac3d3231f82dfec652762d653ee2cd186941d72ee8cfe4de87
- 2026-11-15 23:43: 2026-11-16 madrugada: PR 478 (textos do S11 e do aviso) na develop (ffc59d8a). Fila zerada. Na develop para a próxima release: S11 (476), aviso de etiquetas (477), textos (478). Resto depende da lista da manhã do dono.
- 2026-11-16 05:13: brief selado docs/briefs/105-melhorias-15-11-react-frontend-26.md 2d603e12667c89d4aac152118c9831ba557903e36e01827575316fb845439c6c
- 2026-11-16 05:16: brief selado docs/briefs/105-melhorias-15-11-tech-lead-60.md 7ad29027ddb7201f06fba26d9bf1e42cbac66295d8cfa44492068f63aabfd8ec
- 2026-11-16 05:17: brief selado docs/briefs/105-melhorias-15-11-software-architect-3.md 91db56bb0140259509cc5f4a289404be9a747ab2a048c305116b6e3e78b29d64
- 2026-11-16 05:19: E5.22: review do upgrade Forge 0.47.1 aprovado (docs/reviews/105-forge-0471.md, head 0e73cb6ebcdd94e0c22d68aa222eb59fc1f36523); classe C pelo forge-check (faltam segurança, QA e devops depois do CI); PR pedido ao assistente sem merge liberado. A1: .githooks/pre-push.local não é chamado pelo pre-push do projeto, cartão K-371.
- 2026-11-16 05:20: entrega conferida 97d972c2fc1bc993844b91488a014e093c4ff62f
- 2026-11-16 05:20: E7.55: O26 motivo com data entregue (97d972c2fc1bc993844b91488a014e093c4ff62f, entrega conferida); classe N (review e QA) + UX do texto; PR pedido ao assistente sem merge liberado.
- 2026-11-16 05:21: brief selado docs/briefs/105-melhorias-15-11-security-engineer-11.md 053d920a71ab223b83c3a8b87171ab21466a34beebb42f41350f60fd29338ca7
- 2026-11-16 05:22: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-39.md 11597c3aa322cbddb8190c7b7c6eb5d102ec55a777c95c1ecfd1e1a3cf217483
- 2026-11-16 05:22: brief selado docs/briefs/105-melhorias-15-11-devops-engineer-7.md 9c2c49148d5649b04878e88667f127e10abac6fb9f07d4be53a2ebccef0e6eee
- 2026-11-16 05:22: brief selado docs/briefs/105-melhorias-15-11-tech-lead-61.md c960552a4a9ad23a29e4c04ddd50be1afeb6d9c1114f87023558d99fd7578b2c
- 2026-11-16 05:22: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-40.md f0c16cc2858139a6d04fd1ee0548d1dec15e7792c8a64a155bcba1fb70626dbb
- 2026-11-16 05:22: brief selado docs/briefs/105-melhorias-15-11-ux-designer-15.md ab3fd0d7b05ac731669c41b0bec5798308d705a967cbfa3b05e064dc92cc9d1e
- 2026-11-16 05:23: E7.60: plano das táticas (FL2) gravado em /home/rodrigoisensee/pedidos-assistente/plano-taticas.md: lote 0 consulta (pedida ao assistente), lote 1 T11/T7/avanço do T9, lote 2 T3 e motivo de classe, lote 3 escopo do T9 pelas revisões, lote 4 T1/T2/T4/T6 depois das etiquetas; T5, T10, T12, T14 esperam a WS1. Defeitos achados: T3 acordado ausente vira 0 (t3.ts:49), T7 limite ausente vira 0 (mapa.ts:119), T9 adicionadas sempre false (projetor.ts:271). 9 dúvidas do dono pendentes (D-T1, D-T2, D-T3a, D-T3b, D-T7, D-T9, D-T8, D-T13, D-T11), seção 2 do plano.
- 2026-11-16 05:27: brief selado docs/briefs/105-melhorias-15-11-software-architect-4.md 4174c0e548bc6b9a95f2a5476e34174c5f6ebd48c7d3eedefca4ab49849da453
- 2026-11-16 05:27: brief selado docs/briefs/105-melhorias-15-11-node-backend-38.md d292b67d4ffa32bb8d6880c72844f8c7c72cfc05ace4d6486bdc4908c2de44e7
- 2026-11-16 05:27: Consulta das táticas rodada pelo assistente (resultado-consulta-taticas.txt e -ACHADOS.md): stg_revision só tem posição (sem vínculo nem data de vínculo), então a alternativa a do D-T9 não é implementável e T13/T8 perdem o antes e depois; classes_tag no payload do card, vazio em 18.813 cards (arquiteto confere, E7.61, antes de o dono criar as etiquetas); referências ref_sle, ref_alocacao_acordada, ref_limite_frentes vazias; T11 com 25 meses; 521 frentes, 108 entregues em 12 semanas; 13 projetos ativos com frente filha. E7.62: node-backend corrige o 0 falso do T3 e do T7 (fix/105-taticas-nulo).
- 2026-11-16 05:29: E7.61: classes_tag não é campo do BusinessMap; é a chave que o nosso coletor grava a partir das etiquetas (allow-list.ts:163-165; normalizador.ts:122-129). Decisão O24 'A' (criar as 4 etiquetas) segue valendo, sem mudança no código; o diagnóstico de tags já mostrou que o quadro não usa sticker nem tipo para classe. Resposta em /home/rodrigoisensee/pedidos-assistente/classe-servico-bm.md.
- 2026-11-16 05:32: brief selado docs/briefs/105-melhorias-15-11-software-architect-5.md 9d1ba7be06ea4cd0b6f49b2796666720752dad0ceac46fb2286beac4ae41b187
- 2026-11-16 05:37: E7.62: nulo do T3 e do T7 entregue (94c3c33517d33c31c060d9be1cd38f6aa37e5ecb); conferência não cumpriu só por escopo: packages/metricas/ (t3.ts, t7.ts, modelo.ts) fora do declarado. ERRO-JARVIS: o brief declarou packages/contratos, server, web, e2e e esqueceu packages/metricas, onde o próprio Entregar apontava t3.ts e t7.ts. Segue pela regra 27a (CI verde + portões aprovados no mesmo código); classe N.
- 2026-11-16 05:38: UX do O26: primeira instância parou porque a worktree 056d estava em s11-rv (ERRO-JARVIS: não conferi a worktree antes de delegar); posta em 97d972c2 e relançada.
- 2026-11-16 05:39: brief selado docs/briefs/105-melhorias-15-11-node-backend-39.md 1ba67fbb9c72978aa4261c21decbb6162f30643514ec5a6bb4caf95cf5571e81
- 2026-11-16 05:41: brief selado docs/briefs/105-melhorias-15-11-node-backend-40.md 73b6b91c3a12ce559290b3e0fe87540e04b6db9796eec9e1c1920ddacccfc741
- 2026-11-16 05:42: PR 479: review, QA, devops e segurança aprovados (código b49f5254); head final e7308ee49ea28d31e57e56d017d1227fd16952b5 só com pareceres; conferência de entrega não se aplica (upgrade do dono, sem brief de código): merge liberado pela regra 27a (CI verde + portões aprovados no mesmo código). PR 480: review aprovado (5a094278), UX aprovado (parecer na 056d, sem commit), QA em curso. PR 481: openapi desatualizado, node-backend corrigindo (E7.65).
- 2026-11-16 05:42: brief selado docs/briefs/105-melhorias-15-11-software-architect-6.md e9738c9fbbeae367068db7b7afd11df2f91e482bead0f4c9e164716ec9458162
- 2026-11-16 05:43: E7.63: plano da prioridade em /home/rodrigoisensee/pedidos-assistente/plano-prioridade.md: reaproveita a coluna severidade (priority já projetado para todo card, com histórico em dim_card_versao), versão de critério 105:classe-pela-prioridade para O6, O24, T1, T2, T4, T6; lotes L0 consulta (pedida ao assistente), L1a/L1b, L2 reprojeção, L3 ligar, L4 limpeza das etiquetas. Perguntas ao dono P-1 a P-6 pendentes, depois da consulta.
- 2026-11-16 05:45: brief selado docs/briefs/105-melhorias-15-11-tech-lead-62.md 756e167e0e72a14b4af61a66d56135567a612de4d0a3c4727b92eaa0c35eaf58
- 2026-11-16 05:45: PR 480: QA aprovado (ce476956; mutantes mortos). Review, QA e UX aprovados no código 97d972c2; tech-lead versiona o parecer de UX (E7.67) e devolve o head para o merge. Worktree 052e tem 17 arquivos staged de feature/083-pre-push-lint (trabalho antigo; não mexer).
- 2026-11-16 05:46: brief selado docs/briefs/105-melhorias-15-11-node-backend-41.md 9d0f3f75e04a9bc6079b0e6f9c6688431116f1c3f87b1caefc70a390105ad58b
- 2026-11-16 05:46: E7.66: proposta do T3 em /home/rodrigoisensee/pedidos-assistente/proposta-t3.md (opções A hierarquia, B tipo, C tipo e depois hierarquia, recomendada); na divisão de exemplo, 1481 de 1485 cards de Evolução são de tipo fora da lista; consulta-t3.sql pedida ao assistente. E7.68: node-backend no T9 (feature/105-t9-real, regra do criado_em).
- 2026-11-16 05:54: brief selado docs/briefs/105-melhorias-15-11-node-backend-42.md 68235a10a5b71c90aa04c371e6a71a839a491dc36288bc72b69d18e8fad2d7af
- 2026-11-16 05:54: E7.64: T11 real entregue (51ff98f9485f3dd272ade9f54e0081a556ca1abd); conferência não cumpriu por escopo (docs/api/metricas.md fora do declarado). ERRO-JARVIS: o brief dizia 'arquivados e excluídos incluídos, como o O7', mas o O7 deixa os excluídos fora; contradiz a decisão do dono (mesma chegada do T4 e do O7). E7.69: node-backend alinha o T11 à regra do O7 na mesma branch.
- 2026-11-16 05:55: brief selado docs/briefs/105-melhorias-15-11-software-architect-7.md 24f4b167ac9c33ceb73eba48add761e48cbbefad823a4f9e9b434f920a94a5d7
- 2026-11-16 06:07: entrega conferida b1f9d3aa1908ba8f4ee57420385c1bce5e9b90c2
- 2026-11-16 06:07: brief selado docs/briefs/105-melhorias-15-11-tech-lead-63.md 0474147e322d61a6fcccbae855a6ba568fc8ec9ee95ddfb77b12a55a871a538d
- 2026-11-16 06:07: E7.65: openapi do 481 regenerado (99269275); check testes vermelho pela fotografia de contrato (campos anuláveis pedem aceite, politica-de-mudanca.md); E7.71 tech-lead decide o aceite e executa o fluxo. E7.69: T11 alinhado ao O7 (b1f9d3aa, entrega conferida); PR pedido. E7.70: plano do O22 em /home/rodrigoisensee/pedidos-assistente/plano-o22.md (lotes B5 a B8, 8 dúvidas do dono; D4 contas de automação e D5 regra automática travam o B7); consulta-o22.sql pedida.
- 2026-11-16 06:08: E7.68: T9 real entregue (883747dee91da85dba9e96e8d3048cac010b3366); conferência não cumpriu só por escopo (docs/contratos/ fora do declarado). ERRO-JARVIS (terceira vez hoje): os briefs de código declaram as pastas à mão e esquecem as que o trabalho exige (packages/metricas, docs/api, docs/contratos); candidata para a retro: lista padrão de pastas para mudança de métrica. Segue pela regra 27a; PR pedido; portões review, QA e UX da nota.
- 2026-11-16 06:09: PR 479 mesclado na develop (202d03d1). PR 480 com update-branch (3635ed20b8b8a5c4b601e1a79a7f77573e966a80, só a develop entrou): merge liberado no head novo. PRs 482 (T11, b1f9d3aa) e 483 (T9, 883747de) abertos. Consulta do O22 rodada: dim_card_versao só existe desde 10/11; o plano do O22 lê as revisões direto da API (histórico desde a criação), a confirmar no spike B5.
- 2026-11-16 06:10: brief selado docs/briefs/105-melhorias-15-11-tech-lead-64.md 4394c7ad043f880749df2f2a4def9344848615dd86003b922356c0288fb070cc
- 2026-11-16 06:10: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-41.md 2f3be65d79d32dbc3a4a28fef5572f08e82d296d612d30d2742163d060591045
- 2026-11-16 06:10: brief selado docs/briefs/105-melhorias-15-11-tech-lead-65.md 1b71232d11b35deecd58a2699d07dfdfd55bfc22929db923e7d93434b57e1a4e
- 2026-11-16 06:10: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-42.md 6950c1530660781c6982b8a0f071dfc468c01cc4d1a983fbb154238aeab96552
- 2026-11-16 06:10: brief selado docs/briefs/105-melhorias-15-11-ux-designer-16.md eab42bc37897e84cf506aaabba7c77bd034e3786a1267339daf1fba0a2fdd2e6
- 2026-11-16 06:14: brief selado docs/briefs/105-melhorias-15-11-node-backend-43.md 0da038936c0d52d127a47d7fab4bdca6d238f6e9399baf089b8d4195840642c9
- 2026-11-16 06:17: brief selado docs/briefs/105-melhorias-15-11-software-architect-8.md ec4c1241fcaa7dd04fbff2fcb85cbe8e488c579bd4cf831009efaec552368fc4
- 2026-11-16 06:20: brief selado docs/briefs/105-melhorias-15-11-react-frontend-27.md 7393479bf93db74fb0ddf08c5f1804a092a3e22d5a04ca80b10ca63746affd20
- 2026-11-16 06:20: PR 483 (T9): check testes vermelho só por cobertura de ramos do web (5708 de 5710); E7.79 react-frontend cobre os dois ramos na mesma branch; portões do 483 esperam o head novo. Campo 6 de 9 (responsabilidade do atraso): o dono cria; nome e opções passados (Interno, Solicitante, Terceiro, com critério escrito).
- 2026-11-16 06:21: brief selado docs/briefs/105-melhorias-15-11-software-architect-9.md cb8bea6d504026915daf0a5fe0afb833d2272088198506591c478870f5482783
- 2026-11-16 06:21: PR 480 (O26) mesclado na develop (ba45668f), CI verde, CLEAN, --match-head-commit 3635ed20.
- 2026-11-16 06:22: brief selado docs/briefs/105-melhorias-15-11-software-architect-10.md d45d27240d78f2929463d4259b7ab0757d64925e0d0c5de4db747cd6ce4bac4e
- 2026-11-16 06:22: Consultas da prioridade e do T3 voltaram (resultado-prioridade-t3-ACHADOS.md): as 4 prioridades passam de 20 entregues em 12 semanas; prioridade nula cresce (47% em 11/2026); prioridade quase nunca muda (P-2 pelo dado: atual); T3: Enabler 428 dentro de Trabalho de produto, Melhoria só 6, projeto acima ~311 de ~2180. E7.78 plano do tamanho pronto (consulta-tamanho pedida). E7.81 arquiteto fecha T3 e prioridade com os números.
- 2026-11-16 06:23: brief selado docs/briefs/105-melhorias-15-11-react-frontend-28.md 7097f6900e207c31c9a54083e302c11856a6acb10379b876aa69557db0a57db4
- 2026-11-16 06:23: E7.77: back-end do T10 real entregue (05fea1d71ddfa47cb9226337082d416cb7a04616; contrato compatível, campos novos opcionais); E7.82 react-frontend faz o cartão e ajusta web e e2e na mesma branch.
- 2026-11-16 06:24: brief selado docs/briefs/105-melhorias-15-11-software-architect-11.md 4e7ac0e4853d3d5907d453389b0829359d6d515a0629ff326782b8e893e6913c
- 2026-11-16 06:24: Consulta do tamanho voltou (resultado-tamanho-ACHADOS.md): size nulo em 81%, escalas incompatíveis entre times, só 7 times com 20 ou mais entregas com tamanho em 12 semanas; E7.83 arquiteto monta a régua desses 7.
- 2026-11-16 06:24: E7.80: plano da causa raiz (plano-causa-raiz.md): o O17 hoje é do Acelerato (regras.ts:514); ligar o campo do BusinessMap ao O17 misturaria fontes; pergunta D1 ao dono: O17 volta ao BusinessMap (A, recomendada) ou cartão novo (B). Correção do registro anterior: a decisão de 06:20 dizia 'parte de causa raiz do O17', o que contraria a regra de fontes; vale a pergunta D1. Consulta e bm:diagnostico pedidos ao assistente.
- 2026-11-16 06:26: brief selado docs/briefs/105-melhorias-15-11-software-architect-12.md 80603d21f7ed021e1170791f1f070e460c61c58c8fa5d66b1f91f3885f7ebd5c
- 2026-11-16 06:27: E7.81: proposta do T3 refeita com números reais (proposta-t3.md, opção 1 recomendada: Produto 1451, Habilitador 428, Correção em produção 265, Saúde técnica e de processo 36; setor só como filtro, não fatia, para não comparar times); plano da prioridade atualizado (P-2 e P-6 resolvidas pelo dado; ficam P-1, P-3, P-4, P-5, P-7); consulta-prioridade-nula pedida ao assistente.
- 2026-11-16 06:27: Causa raiz do BusinessMap: field_id 48 'Causa Raiz', dropdown (lista fechada), ainda fora da coleta (mapa vazio); 571 bugs encerrados em 12 semanas. Diagnóstico também mostrou campos 44 Complexidade (number), 45 Esforço (number), 47 Setor (dropdown), 22 a 24 estimativas (number), todos fora da coleta. Falta o dono passar as opções do campo 48.
- 2026-11-16 06:28: brief selado docs/briefs/105-melhorias-15-11-software-architect-13.md 03b2ba3b60712c99decf2ef05d4b64efb55947593ba3d52bd758435eed155bc1
- 2026-11-16 06:28: Consulta da prioridade nula: o BusinessMap manda priority null explícito; a nula chega à entrega (34% dos entregues em 11/2026); concentrada no quadro 31 (Ciência de Dados, 54,8% em 10/2026) e 79 (Marketing e Vendas, 61,7% em 11/2026) e no tipo Enabler. Perguntas ao dono: esses times usam o campo? Enabler nasce sem prioridade? painel mostra faixa 'sem prioridade'? E7.85 arquiteto: divisão BM x Acelerato em outras métricas e causa raiz de incidente pelo Registro de Problema (PROC 30.000.010).
- 2026-11-16 06:29: brief selado docs/briefs/105-melhorias-15-11-node-backend-44.md cb332122535b02b5a99afa1f7f876833869d7ed71f239cf3f80be274918b5a7d
- 2026-11-16 06:30: brief selado docs/briefs/105-melhorias-15-11-tech-lead-66.md de5adaf45ce14042e178934da678c82a8def234e5c66244162164a126762f288
- 2026-11-16 06:30: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-43.md 688482069dab95277f6aa4169b627e632b2a5f1e50bc7a672f7b36e9930bc7ec
- 2026-11-16 06:31: brief selado docs/briefs/105-melhorias-15-11-ux-designer-17.md d7f4dff2785010895d271d30b298ec44428e4d77c48d6d358bf49b7d51866d0f
- 2026-11-16 06:31: E7.65 e E7.71 no 481: openapi regenerado e aceite de contrato do T3 e do T7 pela política (f86be94a2b06404248ecdc419e1900988809a5df), CI verde; conferência não cumpriu só por escopo; portões review, QA e UX disparados (E7.87 a E7.89). E7.84: régua de seis faixas montada (plano-tamanho.md): no time sozinho só 10 das 42 faixas publicam; no consolidado as seis publicam; faixa sem valor fica sem valor no time. Prioridade nula: dono escolheu A (faixa Sem prioridade visível).
- 2026-11-16 06:32: brief selado docs/briefs/105-melhorias-15-11-tech-lead-67.md 03f644463161850b0f116c85b41795f45131ba8c8c7b56547a8568ad9038756f
- 2026-11-16 06:32: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-44.md 0951b7ee9a997f43217467bdc5aa69683026cc96ef1444377ce6468ecba60dce
- 2026-11-16 06:32: brief selado docs/briefs/105-melhorias-15-11-ux-designer-18.md cd93b392eeebdfec64e3ceaba1d411c22c46d69e5cce2372854235052b62d7c2
- 2026-11-16 06:32: PR 482 (T11): review reprovado (A1 bloqueante: descrição da versão de critério diz excluídos incluídos, criterios.ts:279; A2 a A4 recomendados); volta ao node-backend. PR 481: UX ajustar (T3 mostra 'desvio 0,0 p.p.' com acordado nulo, CartaoT3.tsx:109; leitura falsa de menos de 20; T7 'Sem meta numérica'); espera review e QA para o brief único. E7.85 análise da divisão BM x Acelerato em divisao-bm-acelerato.md (5 perguntas).
- 2026-11-16 06:34: brief selado docs/briefs/105-melhorias-15-11-node-backend-45.md 567dca4840303c826614ca0693cedc55991a644a750a21af1418765beeb0a12e
- 2026-11-16 06:34: PR 482: QA aprovado (03620546); E7.93 node-backend corrige A1 a A4 do review. PR 483: UX aprovado com ressalvas (parecer na 056d sem commit; T9-1 nota some no estado vazio, T9-2 crescimento 0% sem frente original, baixos de texto, risco E5); review e QA em curso; os ajustes da UX vão no brief único depois do review e QA.
- 2026-11-16 06:35: brief selado docs/briefs/105-melhorias-15-11-software-architect-14.md f2de9d2eebf9cdd3aed6e7104bec2ebdd259191480fa55bf55c63adaccd6a03f
- 2026-11-16 06:36: Correção do CLAUDE.md sobre o Acelerato: não precisa; a develop e a main já dizem 'lido somente pela tabela MySQL do time de ciência de dados, em transação só de leitura (ADR 0023)' desde o PR 203. O arquiteto leu a cópia antiga da branch do quadro (docs/jarvis-2026-10-23).
- 2026-11-16 06:36: brief selado docs/briefs/105-melhorias-15-11-tech-lead-68.md 317184b8555f815be578b37516846cae5a494ffdc7f4c5f6191876673375bcbf
- 2026-11-16 06:37: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-45.md 636877644d57240cfddffdf6eb684ff7e1cd5c24fcec65ed9698415dc3f4da4e
- 2026-11-16 06:37: brief selado docs/briefs/105-melhorias-15-11-security-engineer-12.md 26f5aa63c0eb84c7afc67e6f9a8a0daeac91f143d700f96c92174b50cdcba40d
- 2026-11-16 06:38: brief selado docs/briefs/105-melhorias-15-11-react-frontend-29.md 33125c0d4ad974814bf82e5ec88cacce2384fba2cc072b4ba187ba05e9df60e0
- 2026-11-16 06:38: brief selado docs/briefs/105-melhorias-15-11-tech-lead-69.md 973e41482d1944a3811d21fa9615d4dbcac540700088f500c547c0c74b08064e
- 2026-11-16 06:38: ALERTA: PR 481 mesclado na develop (2c56d33bc166010ae4d1e066e7ecaf7641c80bea, 09:31:26Z, conta rodrigo-isensee, head 17f19b8f) sem merge liberado pelo Jarvis e antes do fim dos portões; review reprovado (A1 'desvio 0 p.p.' na tela do T3, A2 leitura falsa) e UX ajustar. Correção em PR novo: E7.98 react-frontend (fix/105-t3-tela-sem-zero). Perguntado ao assistente quem mesclou. PR 484 aberto (coleta da causa raiz); portões E7.95 a E7.97 disparados. E7.99 revalidação do review do T11 (c620fc9b).
- 2026-11-16 06:38: PR 481: QA aprovado em f86be94a (mutantes: 7 mortos, 3 sobreviventes por falta de teste; A2 recomendado: limite_frentes 0 em BASE_BM_VAZIA, servico.ts:66, vira cartão). E7.94: consulta-problemas-campos.sql pronta (MySQL do Acelerato), pedida ao assistente.
- 2026-11-16 06:39: PR 481: o dono confirmou 'foi eu que mesclei' (pelo navegador). Correção dos achados do T3 segue em PR novo (E7.98).
- 2026-11-16 06:41: brief selado docs/briefs/105-melhorias-15-11-node-backend-46.md 62114c08acdc287c831b1ff5db28edfb3b11d66284e9edec5d6ffa8a00035ed0
- 2026-11-16 06:41: brief selado docs/briefs/105-melhorias-15-11-node-backend-47.md 04f2c7ded51af65b34c100f06c9f877481bc8592047899368c6f00d2b6181ea8
- 2026-11-16 06:41: brief selado docs/briefs/105-melhorias-15-11-node-backend-48.md d95243852e2efc209a6c76c9d536cb21d08a632cde48567707fcf0ff5f89e14c
- 2026-11-16 06:42: Consulta do fluxo de Problemas (MySQL do Acelerato, só leitura): 'Causa raiz' existe mas é TEXT (texto livre, não entra pela ADR 0020 4d); campos de lista no mesmo fluxo: Metodologia de análise, Tipo de tratativa, Resultado da verificação, Domínio ou sistema afetado (14 de 18 preenchidos); 'Avaliação de Problema' tem só 'Não aplicável e com justificativa' (13), nenhum 'Aberto'. E7.100 prioridade (node-backend), E7.101 conversão do S11, E7.102 O8 pela régua de tamanho disparados.
- 2026-11-16 06:46: brief selado docs/briefs/105-melhorias-15-11-node-backend-49.md 359fb86d3f81b2fb87d1fa821d8d8177e5362c4f5d35bed0c95910a057c92168
- 2026-11-16 06:46: PR 484: vermelho em testes (cobertura do server 99,9% de ramos) e banco (dominio-businessmap.pg.test.ts espera o arquivo antigo, sem campos); E7.103 node-backend corrige na mesma branch.
- 2026-11-16 06:47: brief selado docs/briefs/105-melhorias-15-11-node-backend-50.md a20697bd49c89200a9461974db60e5a97579ce626fc29d84c1048f82af5e2b2a
- 2026-11-16 06:47: E7.104: node-backend faz o spike B5 do O22 (só GET) com o levantamento das contas de automação; saída com nomes só para o dono, fora do repositório; security-engineer revisa depois.
- 2026-11-16 06:47: PR 483 (T9): QA reprovado (ee5978e5; A1 bloqueante: falta teste da fronteira frente criada no mesmo instante do início; A2 recomendado: e5.ts:36 lê adicionado_apos_inicio_pai, vira cartão). Espera o review para o brief único junto com as ressalvas da UX.
- 2026-11-16 06:50: PR 484: QA reprovado (06551f5f): A1 teste pg desatualizado (já em correção E7.103); A2 recomendado: mutante da descrição de Outros vazando pelo fallback via comment sobrevive (falta teste); A3 comentário dominio-businessmap.ts:33 cita O15; arquivo do bug docs/qa/bugs/105-001 ficou sem commit na worktree do QA (041b). A2 e A3 vão na próxima volta do autor.
- 2026-11-16 06:53: entrega conferida 4dcd96a63dcb186a92c0a6007dd9a53d92869027
- 2026-11-16 06:54: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-46.md 225d5a1295aed12d7f8032593c096c30ecd5f97fc85d4b0870a4ec2199fa877c
- 2026-11-16 06:54: entrega conferida 3b9ead5097ab321a2cb566febd0715f3ebe9de2a
- 2026-11-16 06:55: brief selado docs/briefs/105-melhorias-15-11-tech-lead-70.md a7a3811aab6860cf75a9833e9f079eeeb75bec4c5c6eb81ea948924903d6e2f6
- 2026-11-16 06:55: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-47.md c3280517f8bed87cdd4f2979edbcd4656cd48f54a97ac85203275d3a3d7b8b96
- 2026-11-16 06:56: brief selado docs/briefs/105-melhorias-15-11-ux-designer-19.md 31ed27946f50d0bd41b3fe585558cf3eafed8d550d31dd29c23e2ae6a282127c
- 2026-11-16 06:56: entrega conferida a2e59daa65009fee8eae3254eab3199433421e08
- 2026-11-16 06:57: brief selado docs/briefs/105-melhorias-15-11-tech-lead-71.md 323efa85e3cd269920361d9bf79e020d95bc669c4f47b954616d59eb3da0c4a5
- 2026-11-16 06:57: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-48.md b6e9681b59049e4fe84eb6760dc91bed9cd8290932c1df820c3378f18451d38f
- 2026-11-16 06:57: brief selado docs/briefs/105-melhorias-15-11-ux-designer-20.md 6bba366f8c5eeb184f422c0d1fe43bdb40e89fbba8c99caae4b666f719f75b01
- 2026-11-16 06:58: PR 482 (T11): review e QA revalidados e aprovados; forge-check pr aprovado no head 8982ef0d36e9379eed369f1e20f75f32eedd5f45; merge liberado ao assistente (update-branch antes). PR 485 aberto (S11 conversão, 3b9ead50); UX aprovado com ressalvas (3 médios de texto). Portões do T10 disparados (E7.109 a E7.111). Spike do O22 rodado pelo assistente antes da revisão de segurança prevista (só GET; saída com nomes só ao dono); ERRO-JARVIS: o brief do spike mandou o autor escrever o pedido de execução em pedidos-assistente, que o assistente leu como ordem; o pedido de execução é do Jarvis.
- 2026-11-16 06:59: brief selado docs/briefs/105-melhorias-15-11-software-architect-15.md bc21a1ef4b554978acfcd87f337e6e3f42c9475ce3f54f265a31a7583e8d2b00
- 2026-11-16 06:59: Spike do O22 rodado (sem erro): 21 cards em 7 quadros, 504 revisões todas com user_id, 487 de 487 pares iguais nos campos visíveis, 11 comentários, 3 contas, 0 suspeitas de automação; relatório com nomes só do dono em /home/rodrigoisensee/pedidos-assistente/o22-spike-resultado-DONO.md; E7.112 arquiteto lê o resultado e fecha o desenho do B7. PR do T10: UX aprovado com ressalvas (médios de texto).
- 2026-11-16 06:59: brief selado docs/briefs/105-melhorias-15-11-tech-lead-72.md 2cd8f169280bf7a8cdb58149c470879fc3b5ea2a278dc1e36d85269dc4edf218
- 2026-11-16 07:00: PR 482 DIRTY contra a develop (o 481 mexeu nos mesmos arquivos); E7.113 tech-lead integra. ERRO-JARVIS: o brief do spike do O22 mandou o autor escrever o pedido de execução em pedidos-assistente; ele saiu com cabeçalho JARVIS -> ASSISTENTE e o assistente rodou antes da revisão de segurança; regra: só o Jarvis escreve pedidos ao assistente. Cópia do .env na worktree 063 apagada pelo assistente.
- 2026-11-16 07:01: brief selado docs/briefs/105-melhorias-15-11-node-backend-51.md 65d539eda33117ddb49e145c644264d09035f5ec55d0c49a8693b146c1e6ecf6
- 2026-11-16 07:01: E7.103: PR 484 com cobertura do server em 100% e teste pg atualizado (2c6a33ee2fa1b2572ecffe95386d9088692fa9ec). ERRO-JARVIS (repetido): dei a worktree 058 ao arquiteto do O22 (E7.112) enquanto o node-backend do 484 ainda trabalhava nela; conferi só arquivos sujos, não os agentes ativos; o autor recuperou por cherry-pick. Regra: worktree só volta à fila quando o agente dela termina. E7.114 volta 2 do 484 (QA A2 e A3, review A1 e A2) em worktree nova (065).
- 2026-11-16 07:04: brief selado docs/briefs/105-melhorias-15-11-node-backend-52.md 82ba44ced4d22eff7ac1a39980e3eb0a48c6245801491a413c5ce46e9538c2da
- 2026-11-16 07:04: CORREÇÃO do registro das 06:59: o spike do O22 não mediu as revisões (a lista traz só revision, user_id e replaced_at; o script comparava e contava errado); '504 revisões todas com user_id' e '0 suspeitas' não valem; as 3 contas vieram só dos comentários. E7.112: desenho final do B7 em plano-o22.md (revisões + comentários em lote; pessoa = user_id fora de ref_conta_automacao; trava até o dono confirmar a lista; 11 perguntas P1 a P11). E7.115: spike B5b corrigido, amostra 60, sem pedido de execução até a segurança revisar. PR do T10: QA reprovado (A1: qa-f6-painel.test.ts:108 e :110 sem o T10 real); espera o review para o brief único.
- 2026-11-16 07:06: PR 485 (S11 conversão): review reprovado (25a1f8cd; A1 bloqueante: cobertura de ramos do web 99,94%, sustentacao.tsx:303-307 sem teste; regra conferida e certa; A2 e A3 recomendados; teto excedido, 180 linhas). Espera o QA para o brief único com as ressalvas da UX.
- 2026-11-16 07:08: brief selado docs/briefs/105-melhorias-15-11-react-frontend-30.md 4258974cf2d5d075140acf4f935349fab6b646db36db6dfc20b79119edf9d76a
- 2026-11-16 07:08: brief selado docs/briefs/105-melhorias-15-11-react-frontend-31.md b0bf1cd597a304da82016a1cfcc02927e6f8e7684b73ee5c3991ae36c5df0856
- 2026-11-16 07:09: brief selado docs/briefs/105-melhorias-15-11-react-frontend-32.md 1479d174685afb6241b9183349306841785fdc1cabdd532c5425eda98fa04d9e
- 2026-11-16 07:13: brief selado docs/briefs/105-melhorias-15-11-tech-lead-74.md ab802454e0b32cd6300dcf5e68125fccfdc73375a61e11ea6defd45a33cbd295
- 2026-11-16 07:13: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-49.md cc758068afa71c76ff2ca89df176f607e66d6c50bb4b00d79052d9afa7e5a234
- 2026-11-16 07:13: brief selado docs/briefs/105-melhorias-15-11-security-engineer-13.md 9b42f1045a64c0b8df11a975f86f88f2b64c613ffb37f40b851f57dc67de5cb4
- 2026-11-16 07:14: PR 482: tech-lead integrou a develop (72aa5c5b29e7f16a87eebc146ea34f8497bfd76f, só o CHANGELOG em conflito); forge-check pr aprovado; merge liberado. PR 483: review aprovado (4956eb53); E7.119 volta única (QA A1 e UX). PR 484: volta 2 (43f5bd9c); revalidações E7.120 a E7.122. PR do T10 e 485: voltas E7.117 e E7.118. E7.115: spike B5b corrigido (a6297bbc), espera segurança. O8 tamanho: autor parou no aceite do enum novo sem commit; branch pedida ao assistente para o brief do tech-lead.
- 2026-11-16 07:15: brief selado docs/briefs/105-melhorias-15-11-security-engineer-14.md 0e12d042b9497433d6c4f0cdb3b5b6e98701dc9c6cd1f5782d59c71d1e559a2d
- 2026-11-16 07:16: brief selado docs/briefs/105-melhorias-15-11-tech-lead-75.md e5a34671a6fadd517dd4a86fa78bb09054ac0150a0dbf8457036260ce17dddfc
- 2026-11-16 07:16: Branch feature/105-tamanho-regua criada no remoto pelo assistente (na base 2c56d33b); E7.116 tech-lead decide o aceite do enum do O8 e fecha o commit. Corpos dos PRs 483 e 485 com a linha de teto excedido. E7.123 segurança revisa o spike do O22 antes de rodar de novo.
- 2026-11-16 07:20: brief selado docs/briefs/105-melhorias-15-11-node-backend-53.md 0906f7c6feeb2ec1a84f192de7fc164fae8b0d8fcee884d7166281a57fe89b4b
- 2026-11-16 07:21: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-50.md 2afd824b9072d04a9ac3f75be1fedb3363d706b6274f0e3b596e3f916f5b5f9b
- 2026-11-16 07:21: brief selado docs/briefs/105-melhorias-15-11-tech-lead-76.md 985060ba51772ec09feebdfcab9cc5847698965b837148885c34eb92d89a4a07
- 2026-11-16 07:22: brief selado docs/briefs/105-melhorias-15-11-ux-designer-21.md 643e3cded8fc689eddcc2403d505ced7fe8083341dbe7e6e5310c47a50c974ea
- 2026-11-16 07:22: E7.123: segurança do spike B5b reprovado para merge (A1: /cards/comments na lista de produção sem exigir card_ids), mas liberado para rodar a amostra 60; pedido de execução ao assistente (fila38), com a saída inválida da primeira rodada apagada. PR 483: volta 1 (f7164507); revalidações E7.125 a E7.127. E7.124 node-backend: K-372 e K-375. Cartões K-372 a K-376 abertos.
- 2026-11-16 07:23: brief selado docs/briefs/105-melhorias-15-11-react-frontend-33.md 283e4445992f18dc3c7e4cadc825c5b66d8742a508f6c707d67fdd38af4f129a
- 2026-11-16 07:23: E7.116: aceite do enum de seis faixas do O8 pela política (d5eb82dc7cd8aa9dbcccd6449ac2e138b3047456); a régua dos 7 times já está no arquivo de domínio; E7.128 react-frontend faz a tela (L2b) na mesma branch antes do PR. PR 484: segurança revalidada e aprovada (9693e1f9), CI do head verde. PR 483: UX revalidada e aprovada (parecer atualizado na 052c sem commit; T9-7 ordenação do projeto sem frente original fica em observação).
- 2026-11-16 07:24: brief selado docs/briefs/105-melhorias-15-11-node-backend-54.md 7a24cec7bee776d03e0721ec8b6a3a441c33f3861904b9843f117d57e0469565
- 2026-11-16 07:25: Spike B5b do O22 falhou na rodada (código 1, 'falhou: http', sem arquivo do dono); a saída inválida da primeira rodada foi apagada antes, por ordem do Jarvis (ERRO-JARVIS: apagar a velha só depois de gravar a nova; e o pedido não explicou que o 'reprovado' da segurança era para o merge). E7.129 node-backend: etapa e código HTTP na tela, causa provável e A1 da segurança. PR 484: QA revalidado e aprovado (09800083).
- 2026-11-16 07:25: PR 484: review revalidado e aprovado (4c68d2583a062f3c7c73111ef9d627c7b1a6c5c7; A6 recomendado: a carga-inicial só relê bugs arquivados dos últimos 12 meses; janela vai ao dono). Conferência de entrega não cumpriu só por escopo (docs/architecture fora do declarado no brief); merge liberado pela regra 27a (portões aprovados no mesmo código, CI do head pedido verde).
- 2026-11-16 07:28: E7.129: spike do O22 com etapa e código HTTP no erro, data com hora na listagem, A1 e A2 da segurança (d49dce72a2d723dfa43ff7618d9f2e1423a8933c); nova rodada pedida ao assistente (fila42). Para a retro: o autor montou a marca do git em código para não disparar o hook de conformidade em comandos; avaliar se é contorno.
- 2026-11-16 07:28: PR 482 (T11 sazonalidade com dado real) mesclado na develop (369cb3d7, squash, 10:27:32Z) depois do CI todo verde no head 72aa5c5b; o assistente disparou o script de merge duas vezes (a primeira cópia mesclou, a segunda parou); registro para a retro.
- 2026-11-16 07:30: brief selado docs/briefs/105-melhorias-15-11-tech-lead-77.md f618ddc90c0d31d1117ea1c40dc4809b483d323bdc2e6ad849c089d29c5ff3c1
- 2026-11-16 07:31: entrega conferida 0ccb21ef34646f49bb4e8085b38d053c77fb567b
- 2026-11-16 07:31: brief selado docs/briefs/105-melhorias-15-11-tech-lead-78.md 2c374580d743ff0f3b1d445fe2a2cdad25b2b807e56e321c2f8bd2edded40e32
- 2026-11-16 07:32: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-51.md cd7d75a1dcab191c3a188b40f21ed1f8014a4083d79ddbb2bad883970d156644
- 2026-11-16 07:32: brief selado docs/briefs/105-melhorias-15-11-security-engineer-15.md 55529958ffcd38b5b5b2f3570d5d7f897907e955bc0985181b1fa4ff09c8cdc2
- 2026-11-16 07:32: brief selado docs/briefs/105-melhorias-15-11-ux-designer-22.md f0ce8139a051346162f8626ebc13554ccaf6d90df53fdf134e0daa7e6f6dd70c
- 2026-11-16 07:33: PR 484 DIRTY depois do merge do 482; E7.130 tech-lead integra. O8 por tamanho completo (0ccb21ef34646f49bb4e8085b38d053c77fb567b, tela com seis faixas, entrega conferida); PR pedido ao assistente; portões E7.131 a E7.134 (review, QA, segurança, UX) disparados.
- 2026-11-16 07:34: brief selado docs/briefs/105-melhorias-15-11-software-architect-16.md e9e2743146103519a7ea44498210dc79290dde90326c6ad5045a0738bd6dc16e
- 2026-11-16 07:34: Spike B5b do O22 rodou (60 de 1590 cards, 7 quadros): revisões trazem só replaced_at, revision e user_id; 52 contas, 5 com suspeita de automação (contas de pessoas, conforme o dono); revisões lidas nunca batem com o contador da listagem (0 de 60). E7.135 arquiteto fecha o B7. PR 486 aberto (O8 por tamanho); UX aprovado com ressalvas (R-1 médio de texto). PR 483: QA revalidado e aprovado (e6694be3).
- 2026-11-16 07:38: brief selado docs/briefs/105-melhorias-15-11-software-architect-17.md 9390f8963c95362aa51ccec48bbfc73f4a50c102be3a850127d9022d1a770cae
- 2026-11-16 07:38: E7.130: tech-lead integrou a develop no 484 (ad35f084bf2d012fbdbf34e65f7c271bc0992cc5, só o CHANGELOG em conflito, nenhum código mudou); merge liberado no head novo. E7.136 arquiteto desenha o cartão da causa raiz de bug do BusinessMap.
- 2026-11-16 07:39: brief selado docs/briefs/105-melhorias-15-11-tech-lead-79.md ce84abe26a147952bceda24de744eee8db8180952086c551bceb6b3378e6923b
- 2026-11-16 07:39: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-52.md 3a51ea24e9280b3fd0fcfd65b0add82b46b8ba1622e4cadc941e1152f5da86d9
- 2026-11-16 07:40: brief selado docs/briefs/105-melhorias-15-11-tech-lead-80.md b74c82c916a26eeb4313fd79264c30d7b4c37108bcc3fed282d7e3277672209c
- 2026-11-16 07:40: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-53.md 3b546db3315b1d5814ab662172d66d071796a3d21409a78475a5342665e845f3
- 2026-11-16 07:41: brief selado docs/briefs/105-melhorias-15-11-tech-lead-81.md 7e5da0e560b150358df556300a9e5fff6d51b1e7b30ca24b34edbcab0d442bea
- 2026-11-16 07:41: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-54.md bf12efceacfc579fe49da72da8c2bff4872772660b0b2721a3975320b9527024
- 2026-11-16 07:41: brief selado docs/briefs/105-melhorias-15-11-ux-designer-23.md ada4b30939c8b257b05c128ce1c3b427e330912b7c803daca3c1b4805bdb2896
- 2026-11-16 07:42: PR 483 (T9): review e QA revalidados e aprovados (ff514dcb1244ef7f7a630468f064ade5bb688d36), UX aprovada; conferência não cumpriu só por escopo; merge liberado pela regra 27a, depois do 484. PR do T10 não tinha sido aberto (pedido de novo, head 4a49d5fd); revalidações E7.137 e E7.138. PR 485 (S11): volta 1 (6a9e092a); revalidações E7.139 e E7.140. Tela do T3 (6d5137f9): PR pedido; portões E7.141 a E7.143. E7.135: plano do O22 versão 3 (B6, B7a com segurança, B7b com portão de carga, B7c, B8); a dúvida da lista de revisões ficou explicada (revision menos 1).
- 2026-11-16 07:42: brief selado docs/briefs/105-melhorias-15-11-software-architect-18.md 90963dfee09ba5ffe9a1546a3fcc1098e0a048450f73335e9db95a509d5cd730
- 2026-11-16 07:43: E7.136: plano do cartão O27 'Causa raiz dos bugs' (BusinessMap, painel operacional; Bug interno e Defeito em produção lado a lado; 5 perguntas D1 a D5 ao dono). E7.133: segurança do O8 por tamanho aprovada (d295045c; A1 recomendado: linha da régua com time inexistente descartada em silêncio). Tela do T3: UX aprovada com ressalvas (3 baixos; parecer na 069 sem commit). E7.144 arquiteto faz o B6 do O22.
- 2026-11-16 07:43: brief selado docs/briefs/105-melhorias-15-11-tech-lead-82.md 90fccf56c169f255a4485057188515a698f54e8298cf90bed0e60429360ae2ad
- 2026-11-16 07:43: PRs 487 (T10, 4a49d5fd) e 488 (tela do T3, 6d5137f9) abertos. PR 483 DIRTY depois do 482; E7.145 tech-lead integra.
- 2026-11-16 07:45: PR 486 (O8 por tamanho): review reprovado (68dae939; A1 bloqueante: documentação de arquitetura ainda diz P, M e G e tamanho nulo até a WS1; A2 a A5 recomendados; código correto). Espera o QA para o brief único com UX R-1 a R-3 e segurança A1.
- 2026-11-16 07:45: brief selado docs/briefs/105-melhorias-15-11-software-architect-19.md 506e590de5da30ba1c3cc06fb8bd814327475b7141bf6534c6076a6d336664c1
- 2026-11-16 07:46: ACHADO do assistente na base real: fato_bloqueio tem só o motivo 'não classificado' (198 bloqueios); o block_reason_id do card chega com 10 valores mas não é traduzido; o T10 (PR 487) publicaria n=0. PR 487 parado. E7.146 arquiteto investiga a tradução e as métricas afetadas (BLOQUEADOS, O5, O19).
- 2026-11-16 07:47: brief selado docs/briefs/105-melhorias-15-11-node-backend-55.md 35e73b1f5b0eaf82b2ff1effe4384222980e5d2bcd848119ee241d13fa01bdc3
- 2026-11-16 07:48: PR 486: QA aprovado (42202be0; A1 e A2 recomendados). E7.147 node-backend faz a volta única (review A1 e A2, QA A1 e A2, segurança A1, UX R-1 a R-3).
- 2026-11-16 07:49: E7.146: causa do 'não classificado': o mapa motivo_bloqueio do domínio está vazio de propósito (P-075-3, o mapa é das pessoas) e ninguém pediu ao dono para preencher; afeta BLOQUEADOS, O2, O19 e o T10; reclassificar o passado pede só ref-sync e projetar. Plano em plano-motivo-bloqueio.md (L0 a L5, P1 a P5 ao dono); leitura dos nomes pedida ao assistente (fila47). E7.144: B6 do O22 escrito na 059 sem commit; branch remota pedida ao assistente para o tech-lead versionar.
- 2026-11-16 07:50: PR 487 (T10): review e QA revalidados e aprovados (fa918ac6); merge segue parado até o mapa motivo_bloqueio ser preenchido pelo dono (sem ele o T10 publicaria n=0).
