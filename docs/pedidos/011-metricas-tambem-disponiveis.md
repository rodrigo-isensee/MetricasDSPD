# Pedido 011 — Métricas "Também disponíveis" da proposta original

- **Data:** 2026-10-14
- **Pedido do usuário:** "senti falta de várias métricas estratégicas que estavam no levantamento inicial". Decisão: opção B, discovery das 17 de uma vez.
- **Contexto:** o briefing (fonte da verdade) ficou só com o catálogo principal. As tabelas "Também disponíveis neste nível" da proposta (`docs/proposta-metricas-ageis.md`, linhas ~242, ~342 e ~399) nunca entraram no catálogo e não foram implementadas, com exceção da Percepção de valor (PV1).
- **Escopo (17):**
  - **Operacional (8):** bloqueios por causa; diagrama de fluxo cumulativo; matriz de transição e fluxo reverso; tempo até o primeiro toque; estoque parado dentro do WIP; aderência à ordem de chegada; taxa e custo do descarte; passagens de mão por demanda.
  - **Tático (5):** SLA real de terceiros por fornecedor; retrabalho e reincidência; sazonalidade da chegada; qualidade da entrada por área; densidade de dependências entre quadros.
  - **Estratégico (4):** previsibilidade do portfólio; custo por demanda e por sistema; concentração de conhecimento; envelhecimento de iniciativas paradas.
- **Restrições:**
  - Regras invioláveis do CLAUDE.md. Concentração de conhecimento e passagens de mão nunca identificam pessoa; só contagem agregada.
  - BusinessMap × Acelerato nunca misturados.
  - Cálculo pela biblioteca compartilhada.
  - Mock primeiro, como as demais.
- **Fluxo:** discovery (ux-designer + software-architect) → validação do usuário → desenvolvimento. Primeiro conferir quais já estão cobertas em parte por métricas existentes.
- **Responsáveis:** ux-designer e software-architect, um agente por vez, por pedido do usuário.

## Decisões do usuário
- 2026-10-14 — **D-8 = A**: "ida e volta" na qualidade da entrada (T12) = bloqueio "Falta de informação no chamado" antes do início, ou retorno do card da coluna de compromisso para o backlog.
- 2026-10-14 — **D-5' = B**: passagem de mão (O26) conta só quando alguém sai e outro entra, ou o conjunto de responsáveis é substituído; incluir co-responsável sem ninguém sair não conta.
- 2026-10-14 — **D-6' = A**: ordem de chegada (O24) comparada dentro da fila de cada equipe (quadro), só classe Padrão e mesmo tipo.
- 2026-10-14 — **R-1 = A**: custo da ultrapassagem (O24) = dias úteis entre o início do primeiro item que passou na frente e o início do ultrapassado; texto "esperaram, depois de ultrapassados, X dias úteis até começar".
- 2026-10-14 — **D-1' = A** (usuário: "das duas faça suas recomendações"): custo de capacidade = custo total do DSPD no período, rateado pela participação por sistema (entregas, D-2); "por demanda" = custo do sistema ÷ entregas do sistema; aviso "Rateio do custo total do DSPD, não esforço medido"; valor e periodicidade como configuração versionada (T2.6). Horas apontadas não entram (regra 7.1 mantida; a proposta do usuário de usar horas apontadas foi sinalizada e não adotada).
- 2026-10-14 — **T14 nova = A** (usuário): visão por time "quanto deste projeto não é do meu time", métrica nova e separada no Tático, ao lado do T13 (o T13 segue por vínculos, P:348). Medida pela quantidade de cards do projeto com o meu time no campo de time responsável; os outros times sempre somados em "outros times", nunca listados nem ordenados (regra de comparação entre times). Motivo: o time é cobrado por entregas de projetos com pouca atuação. O escopo do pedido 011 passa a 17 métricas. Pendente: D-14' e R-4 do T13.
- 2026-10-14 — **T14, triagem do Jarvis (R-DECISAO):**
  - Q-T14-1, fonte do time: o usuário já disse que "os cards têm campo de time responsável", o que aponta para um campo customizado (opção B). Falta o nome exato e se é de escolha única ou múltipla. É uma pergunta de fato, feita ao usuário.
  - Suposições do time, cada uma com a recomendação do arquiteto e a base no plano §9:
    - Q-T14-2: story por padrão, com seletor para frente;
    - Q-T14-3: entram os cards não descartados;
    - Q-T14-4: o projeto inteiro, com o período escolhendo os projetos;
    - Q-T14-7: o card sem time entra no n como "sem time informado";
    - Q-T14-8: vale o time na entrega;
    - Q-T14-9: se houver múltiplos times, conta se o meu estiver entre eles.
  - Decisões com o usuário, uma por vez, depois da D-14':
    - Q-T14-5: quais projetos aparecem;
    - Q-T14-6: publicar "outros times" quando há um único outro time.
  - D-15 a D-17 do UX coincidem com Q-T14-3/4, Q-T14-7 e o filtro "meu time". Ficam conciliadas com as suposições acima.
- 2026-10-14 — **Q-T14-1 = B** (usuário): a fonte é o campo customizado do card, nome provisório "Time responsável"; nome exato e cardinalidade (único ou múltiplo) ficam para confirmar na integração com o BusinessMap. Até lá vale a Q-T14-9 = A (se múltiplo, conta quando o meu time estiver entre os marcados), que funciona nos dois casos. Consequência: T14 vai para a fase 3 (coleta nova), com mock antes.
- 2026-10-14 — **D-14' = A** (usuário): o T13 conta só vínculo `predecessor` com card de outro quadro. **R-4 = sim**, apresentada junto com a recomendação e aceita com o A: vínculo vigente em algum momento antes da entrega conta. Depende de a API registrar a mudança de vínculo nas revisões, a confirmar na integração.
- 2026-10-14 — **Q-T14-5 = D** (usuário): na T14 aparecem os projetos ligados a um sistema do meu time (`ConfigBM.equipes[].sistemas`, inclusive com 0% de atuação) e também qualquer projeto com pelo menos 1 card do meu time.
- 2026-10-14 — **Q-T14-6 = A** (usuário): "outros times" é publicado mesmo quando o projeto tem um único outro time, sempre sem nome, sem tempo, sem vazão e sem ranking. Entendimento registrado: participação de cards no projeto não é comparação de desempenho entre times (regra 7.1). Removida a frase "nenhum time é identificado", que seria falsa nesse caso.
- 2026-10-14 — **D-10 = A** (usuário): o T10 sai sem prazo contratado, mostrando só o praticado (P50/P85) por fornecedor com a linha "Prazo contratado não informado". O cadastro versionado (B, com R-7 = P85) entra quando os contratos forem informados.
- 2026-10-14 — **R-2' = A** (usuário): no O25, descartado é o card com estado nativo `discarded` do BusinessMap, e também o card excluído. O instante é o `discarded_at`; no excluído, é o instante da exclusão ou, sem ele, a última revisão, marcada como aproximada. Motivo preenchido sem descarte nem exclusão vira aviso de preenchimento e fica fora da taxa.
- 2026-10-14 — **Motivos de descarte (O25) = A** (usuário): o domínio é o catálogo nativo do BusinessMap (`/discardReasons`, `reason_id`), com mudanças versionadas (T2.6). O `discard_comment` nunca entra. Até a integração ler o catálogo, o O25 publica só taxa e tempo consumido (`porMotivo = null`).
- 2026-10-14 — **Protótipo validado pelo usuário: aprovado** (ponto de compromisso). Escopo: 17 métricas (O19–O26, T10–T14, E6–E9), conforme 02-especificacao.md e 04-decisoes.md de 2026-10-14.
- 2026-10-14 — **Prioridade = A** (usuário): o back do 011 (biblioteca, contratos e mock) começa já, em paralelo; o front segue a ordem K-074 → K-075 → 011. Antes, revisão do desenho técnico pelo tech-lead com o architect.
- 2026-10-14 21:10 — O usuário foi dormir ("toque tudo que puder"). Pendências não bloqueantes da fase 1 viram **suposições provisórias**, que o usuário confirma na volta (R-DECISAO):
  - P-1: **decidida pelo usuário = A** (21:15): a R-2' vale em todas as métricas; registrar como mudança de critério com data (T2.6). Só afeta `descartado.ts` na coleta real.
  - Q-a: 1 passagem.
  - Q-b: conta.
  - Q-E7-1: pró-rata por dias corridos, só na fase 2.
- 2026-10-14 21:30 — **Review de segurança da ADR 0020: aprovado com ressalvas.** O parecer está em `docs/security/adr-0020-protecao-de-pessoa.md`. M-1 a M-4 entram na ADR antes da fase 3. Os ajustes de código (M-1: a `stg_card` grava o payload inteiro; M-2: o webhook grava o corpo bruto) viram o cartão K-084 do node-backend, antes da fase 3.
  - **Para o usuário na volta, R-1 (reidentificação):** num time pequeno, o E8 com a lista "1 pessoa" por sistema e a T14 com um único outro time de uma pessoa só podem apontar quem é a pessoa. Opções: confirmar sabendo do risco, mostrar a lista só para a coordenação, mostrar só a contagem sem nomes de sistema, ou ajustar o texto. Não bloqueia a fase 1.
- 2026-10-14 22:00 — A ADR 0020 incorporou M-1 a M-4 e B-1 a B-5. Ela vale para a fase 2. M-1 a M-4 são pré-condição da fase 3, e o security-engineer relê a ADR antes dela.
  - **Para o usuário na volta, R-2:** de onde vem `fato_transicao.usuario`, já que o `user_id` sai da staging. Opções:
    - (a) gravar da memória do coletor, com cobertura parcial;
    - (b) desativar a coluna, que nenhuma métrica lê (recomendação do architect);
    - (c) abrir exceção na staging, contra o parecer de segurança.
    Até a resposta, a coluna fica nula. Não bloqueia.
- 2026-10-15 03:00 — **Para o usuário na volta, O19-pct:** o percentual de cada causa do O19 é calculado sobre o número de bloqueios ou sobre os dias úteis bloqueados? A "Leitura" da especificação ("64 dias úteis … 38% do total") sugere dias. Implementado provisoriamente sobre bloqueios (R6 do review), com o mínimo de 20 valendo sobre bloqueios. Se for sobre dias, é preciso definir sobre o que vale o mínimo de 20.
- B3 (69e98e0): os ids O19 e T10 existem na API, mas as entradas do catálogo de cartões ficam para o cartão do front. O aceite do `docs:check` do VISAO_GERAL precisa ser ratificado pelo architect e pelo tech-lead.
- 2026-10-15 04:20 — **B6 (O25)**, decisões tomadas na implementação:
  - **(a) Resolvida pelo documento:** o P50/P85 do tempo consumido sai por tipo de demanda (regra geral 7 da especificação). Ajuste mandado ao node-backend.
  - **(b) Para o usuário na volta:** card entregue e depois excluído conta como descarte? Está implementado como descarte, pela leitura literal da R-2'. Recomendação do Jarvis: **não**. A entrega é um evento real; a exclusão posterior é limpeza do quadro. Não ocorre no mock.
  - **(c) No review do tech-lead:** card com motivo preenchido e sem descarte sai da taxa inteira, como manda a R-2'. O aviso ignora o período.
- 2026-10-15 08:00 — **K-084 (allow-list do coletor) pronto** (5352a67, branch `fix/coletor-allow-list`). Review de segurança em andamento.
  - **Para o usuário na volta, dados antigos:** o código anterior gravava o payload inteiro do BusinessMap. Qualquer `stg_card`, `stg_webhook_evento` ou `stg_revision` já coletada em dev ou homologação pode conter `discard_comment`, ids e texto livre. Nada foi apagado.
  - Decisão do usuário: fazer o levantamento e o expurgo nos ambientes em que o coletor rodou.
  - Falta o artigo de webhooks do BusinessMap para confirmar o formato do payload.
- 2026-10-15 16:00 — Review do lote B2 a B10: 8 cartões aprovados; B3 e B5 com ajustes; 6 itens bloqueiam o QA. O node-backend corrige. Decisão do tech-lead: o B11a (mock da fase 1, com alvos por métrica) vem antes do front e do QA.
  - **Para o usuário na volta, T10-janela:** os percentis do tempo de terceiros por fornecedor usam a janela móvel de 12 semanas da regra inviolável (A). A alternativa é uma exceção de 12 meses só para fornecedor (B), porque a nota da especificação sugere 12 meses. Vale A até a resposta. Recomendação: A, porque a regra é inviolável e a B exigiria mudar a regra.
- 2026-10-15 16:20 — **Para o usuário na volta, O20-destaque:** o Backlog pode ser a faixa em destaque, ou seja, "a etapa que mais acumulou"? Opções:
  - **(A)** o destaque considera só as filas a partir do compromisso; o Backlog continua desenhado, mas não é destacado. Recomendação do UX.
  - **(B)** o Backlog entra no destaque, como o código faz hoje.
  - **(C)** o Backlog entra, mas a frase também cita a maior fila depois do compromisso.
  Vale B até a resposta. O alvo do mock no "Todas" depende dessa resposta.
- 2026-10-16 — **O20-destaque = A** (usuário): o destaque considera só as filas a partir do compromisso. O Backlog continua desenhado como faixa, mas nunca é o destaque. Ajustar o cálculo, o CA (UX) e o alvo do mock `destaqueDoTodasAceito`.
- 2026-10-16 — **T10-janela = A** (usuário): os percentis ficam na janela móvel de 12 semanas (regra inviolável), e a contagem segue o período. Já é o que está implementado.
- 2026-10-16 — **O19-pct = B** (usuário): o percentual de cada causa é calculado sobre os **dias úteis bloqueados**. O mínimo de 20 continua valendo sobre o número de bloqueios da causa. A implementação atual (por bloqueios) precisa mudar: node-backend, junto com o ajuste do O20.
- 2026-10-16 — **O25(b) = B** (usuário): card entregue e depois excluído **não** conta como descarte; continua como entrega na vazão e no ciclo. Ajuste no `descartado.ts`/O25 (node-backend), com teste.
- 2026-10-16 — **Q-a = 1 passagem, Q-b = conta (1 passagem), Q-E7-1 = pró-rata por dias corridos**: o usuário confirmou as sugestões ("faça sua sugestão"). Deixam de ser provisórias.
- 2026-10-16 — **R-1 = B** (usuário): o E8 mostra só a **contagem** de sistemas com 1 pessoa, sem nomear os sistemas. Na T14, "outros times" fica oculto quando somar menos de 2 pessoas (mostra só "meu time: k de n"). Ajustar spec (UX), contrato e cálculo (fase 2 do E8 e T14), e a ADR 0020 (architect).
- 2026-10-16 — **R-2 = B** (usuário): a coluna `fato_transicao.usuario` é desativada (revê a decisão de 2026-10-10). Nenhuma métrica a lê. Ajuste: migração e data-model (node-backend e architect), ADR 0020.
- 2026-10-16 — **Dados antigos = A** (usuário): o time levanta nos bancos local e de homologação local (contagem e chaves, sem ler conteúdo) se há payload antigo nas stg_. Se achar dado de pessoa, recria o ambiente. Dono: node-backend, com parecer do security-engineer.
- 2026-10-16 — **Para o usuário na volta, B11-001 (T10):** o nome do fornecedor deve ignorar maiúsculas e minúsculas? Hoje "Totvs", "TOTVS" e "totvs" viram 3 linhas. Recomendação: sim, normalizar caixa e espaços (é o mesmo fornecedor). Se o campo for de domínio fechado na WS1, o problema some. Não bloqueia.

## Retomada 2026-10-17 (sessão Forge 0.16.0)
- **Modo:** implementar (já validado pelo usuário no protótipo; a fase 1 do back está na main desde o release #96).
- **Prioridade do usuário (2026-10-16):** o front do 011 primeiro; depois K-074 e K-075.

### Escopo
- **E1:** back da fase 2 em mock: E6 (`datasProjeto`), T13 (`vinculos`), O22 (`primeiroToque`), O26 (`passagens`, Q-a = 1 passagem, Q-b = conta) e E7 com R$ por fixture (D-1' = A, Q-E7-1 = pró-rata por dias corridos). Plano §2, §4 e §5 "Fase 2".
- **E2:** back da fase 2 em mock: E8 (`conhecimentoSistema`) e T14 (`equipeResponsavel`), já com a decisão **R-1 = B** (2026-10-16): o E8 mostra só a contagem de sistemas com 1 pessoa, sem nomear os sistemas; na T14, "outros times" fica oculto quando somar menos de 2 pessoas.
- **E3:** documentação da R-1 = B e das decisões de 2026-10-16 na ADR 0020, no plano (§2 E8 e T14, §4, pendências de `REGRAS_METRICA`) e na especificação (CAs do E8, da T14 e do destaque do O20 = A).
- (O antigo E4, o front, passou para o pedido 021 em 2026-10-17.)

### Etapas
- E1.1 (forge:node-backend): implementar E1 na worktree `-011-fase2`, branch `feature/011-fase2-back`.
- E2.1 (forge:node-backend): implementar E2 depois de E3.1.
- E3.1 (forge:software-architect): ADR 0020 e plano.
- E3.2 (forge:ux-designer): CAs na especificação.
- E3.3 (node-backend): K-086 B-4 da ADR 0020: conferir se erro e log do coletor e do webhook já não levam valor de payload, com o teste de não vazamento por marcador; se faltar, corrigir; na fix/k086-erro-sem-payload.
- E3.4 (qa-engineer): K-089 B-1 da ADR 0020: conferir se o teste da allow-list de cada entidade tem a lista de proibidos escrita no próprio teste; se faltar, escrever; na fix/k089-allowlist-proibidos.
- E3.5 (tech-lead): review do K-086 (fix/k086-erro-sem-payload, da85b169).
- E3.6 (qa-engineer): QA do K-086, no mesmo head.
- E3.7 (security-engineer): segurança do K-086 (dado de pessoa em log e erro), no mesmo head.
- E3.8 (tech-lead): review do K-089 (fix/k089-allowlist-proibidos, f45e5872), só testes.
- E3.9 (tech-lead): corpo e comando dos PRs do K-086 e do K-089 para o assistente do app.
- E3.10 (node-backend): K-086, trazer a develop para a fix/k086-erro-sem-payload e resolver o conflito do CHANGELOG mantendo as duas entradas.
- E3.11 (node-backend): K-347, o tratarErro (server/src/plataforma/erros.ts) passa a logar só tipo e código em todo 5xx e no log de resposta fora do schema, em todas as rotas, sem exceção por caminho (A3 do review e QA e A1 e A2 da segurança do K-086); na fix/k347-log-5xx-sem-erro-cru, empilhada na fix/k086-erro-sem-payload.
- E3.12 (node-backend): PR 430 (K-086) DIRTY: trazer a develop de novo (entraram o K-332 e o K-324 A+B) e resolver o CHANGELOG mantendo as entradas.
- E3.13 (node-backend): PR 433 (K-347) DIRTY: trazer a fix/k086-erro-sem-payload atualizada (já com a develop) para a fix/k347-log-5xx-sem-erro-cru e resolver erros.ts e CHANGELOG.
- E3.14 (tech-lead): review do K-347 (fix/k347-log-5xx-sem-erro-cru, fbb90d95, empilhada no K-086).
- E3.15 (qa-engineer): QA do K-347, no mesmo head.
- E3.16 (security-engineer): segurança do K-347 (dado de pessoa em log), no mesmo head.
- E3.17 (node-backend): K-347 (PR 433) traz a develop depois do merge do 430 (K-086), em que ele estava empilhado; o PR ficou DIRTY.
- E1.2/E2.2 (forge:tech-lead): code review do back da fase 2 e separação em 3 branches por nível (estratégicas, táticas, operacionais), uma por PR.
- E1.3/E2.3 (forge:security-engineer): review de segurança (gatilho: dados pessoais no O22, O26, E8 e T14).
- E1.4/E2.4 (forge:qa-engineer): QA do back da fase 2.
- E9.2 (dono): merge na main.

### Fora do escopo
- O front do 011 (E4), em 3 lotes por nível: pedido 021.
- Os PRs do back da fase 2 (3, por nível) e a promoção para a homolog: pedido 020 (uma etapa do tech-lead por pedido, por causa da regra de corte do conferente).
- Fase 3 (coleta real, K-100, guarda B-K1, releitura da ADR 0020 pelo security-engineer).
- K-074 e K-075.

### Suposições
- A worktree `-011-fase2` não tem commits além da develop: a fase 2 recomeça do zero. Base: `git rev-list origin/develop..HEAD` = 0 e árvore limpa em 2026-10-17.
- A R-1 = B ainda não está na ADR 0020, no plano nem na especificação. Base: grep nos três arquivos da develop (b73bad3).

### Decisão do usuário (2026-10-17)
- **Ordem por nível, em lotes separados** (usuário: "Das métricas que faltam desenvolva tudo primeiro das estratégicas, depois táticas e por último operacionais isso em lotes diferentes"):
  - Lote 1, estratégicas: E6, E7 (R$), E8, mais o front do E9 (e do E6, E7 e E8).
  - Lote 2, táticas: T13, T14, mais o front do T10, T11 e T12 (e do T13 e T14).
  - Lote 3, operacionais: O22, O26, mais o front do O19, O20, O21, O23, O24 e O25 (e do O22 e O26).
  - Cada lote tem o seu ciclo de review, segurança (quando houver gatilho), QA, UX e PR para a develop. O lote seguinte só vai para o PR depois do anterior.
  - Back da fase 2: o K-103 já estava em andamento com a ordem anterior quando a decisão chegou. A implementação segue no brief em curso, e a entrega (review, QA e PR) sai nos 3 lotes, nesta ordem. Os próximos briefs já seguem a ordem nova.

### Perguntas ao usuário (2026-10-17)
- **Q-T14-10** (levantada pelo architect no K-104; não bloqueia a fase 2 em mock): na T14, "outros times" fica oculto quando somar menos de 2 pessoas (R-1 = B). Quem conta como pessoa? O sistema não tem cadastro de membros de time. Leitura adotada até a resposta (suposição do architect, plano §9.5): os responsáveis distintos dos cards contados em "outros times".

### Decisões do usuário (2026-10-17, depois da retomada)
- **Q-T14-10 = B, confirmada** ("2-2", depois "2 e o B"): na regra "menos de 2 pessoas" da T14, conta como pessoa quem está num cadastro de membros por time, mantido na configuração (WS1). O cadastro é dado de pessoa: há gatilho de segurança, e ele fica fora do alcance do `dspd_api`. A fase 2 em mock não muda (o booleano `outrosPublicavel` é gerado direto). Antes da fase 3: architect + security-engineer atualizam a ADR 0020 e o plano §9.5 (cartão K-112).
- **B11-001 = sim** ("3 -sim"): o nome do fornecedor no T10 ignora maiúsculas, minúsculas e espaços. Entra no lote 2 (táticas).
- **Ordem do back da fase 2 = seguir** ("4-seguir"): o K-103 terminou no ritmo em que estava, e a entrega sai em 3 PRs por nível.

### Pergunta ao usuário (2026-10-17, segurança das táticas, M-1)
- **T14-M1** (não bloqueia a fase 2; vale antes da fase 3 do T14): quando "outros times" fica oculto (R-1 = B), o `meuTime` ainda publica `k` e `n`, e `n − k` dá os cards dos outros times. Quando os outros times somam uma pessoa, isso mostra os cards dela no projeto. Opções do security-engineer: (a) aceitar, ciente, com aceite escrito em `docs/security/aceites/011-fase2-taticas.md`; (b) com "outros times" oculto, mostrar "k de total" sem o total exato, recomendada; (c) mostrar só se o time atua, sem números.
- **T14-M1 = B** (usuário, 2026-10-17, resposta "D1 - B"): quando "outros times" estiver oculto (R-1 = B), a T14 mostra só a fatia do meu time, sem o total exato do projeto. Assim não dá para calcular n − k. Vale antes da fase 3 da T14. Ajustes: contrato e cálculo da T14 (node-backend), CA da especificação (ux-designer), ADR 0020 (architect, junto com o K-112). O mock e a fase 2 não mudam até o cartão do ajuste.
- **D2 = A** (usuário, 2026-10-17, depois de "o custo por demanda é o percentual de horas gastas para cada sistema, e não valor em dinheiro"; o Jarvis recusou e sinalizou o uso de horas apontadas, regra 7.1 do briefing): o E7 deixa de mostrar R$. Passa a mostrar a participação percentual de cada sistema pelas entregas do período (ex.: "Fluig: 23% das entregas"). Revê a D-1' (custo em R$) e a Q-E7-1 (pró-rata do custo), que deixam de valer. Mudança de critério registrada com data (T2.6). Ajuste no pedido 024.

### Perguntas para a manhã (2026-10-17, noite)
- **T14-ordem** (levantada pelo UX no E3.2; não bloqueia a fase 2): com "outros times" oculto (T14-M1 = B), a T14 ainda ordena os projetos pelo total de cards (CA-30), sem mostrar o total. A posição na lista ainda revela algo sobre o tamanho do projeto. Fechar? Opções a preparar com o UX e a segurança.
- **E7-nome**: confirmar se "E3 pode renomear" era o E7 → "Entregas por sistema".
- 2026-10-17 (noite) — Pré-condição nova da fase 3 (segurança, revalidação do lote 2, M-1a): aplicar a T14-M1 = B também ao agregado do bloco da T14 (`total: taxa(k, n)`) e à `base.n`, porque eles permitem achar o n e o k de um projeto oculto por subtração; com teste de propriedade. Entra no cartão do ajuste da T14-M1, junto com o K-112.

## Histórico
- 2026-11-14 16:36: brief selado docs/briefs/011-metricas-tambem-disponiveis-node-backend-1.md 93c931f8fc74cf03d86544df2300c913a49862a60f7bb1f925bc7feee17fe732
- 2026-11-14 16:36: brief selado docs/briefs/011-metricas-tambem-disponiveis-qa-engineer-1.md 6c2a81fa39e924cfdbc5609ac1a929b2f3f057e22984705a1ac77db3ec9e527a
- 2026-11-14 16:54: entrega conferida da85b16917f505a71d37c7148b4d3e746f840577
- 2026-11-14 16:54: entrega conferida f45e587255535eb5eba6cff54c7dc28dbcefff24
- 2026-11-14 16:55: brief selado docs/briefs/011-metricas-tambem-disponiveis-tech-lead-1.md 2f92fd10129c0201e386e6acb9233cd8e4d4d765c5fc4de0e6e9a63e4189a585
- 2026-11-14 16:55: brief selado docs/briefs/011-metricas-tambem-disponiveis-qa-engineer-2.md f7a613e9c4f04b927f6a9a6c21a1e9bd884876e0a7d7780c7f2be3be5e4d900a
- 2026-11-14 16:55: brief selado docs/briefs/011-metricas-tambem-disponiveis-security-engineer-1.md 2e339ad0ca32258d6f2d4dc97a450092a5b5e4d0f92ecc5656a295da5c6b48df
- 2026-11-14 16:55: E3.3 K-086 entregue (node-backend, da85b169): coletor já cumpria o B-4 e ganhou o teste de marcador; o receptor do webhook vazava valor de payload no log de 5xx e foi corrigido; 4 mutantes mortos; CI verde. E3.4 K-089 entregue (qa-engineer, f45e5872): teste allow-list-proibidos com a lista da ADR escrita à mão para card, revisão, transição e webhook; 4 mutantes mortos; stg_comentario_instante ainda não existe. Entregas conferidas antes dos portões. K-086: review, QA e segurança delegados (E3.5 a E3.7); K-089: review quando liberar uma worktree.
- 2026-11-14 16:59: E3.5 review do K-086 aprovado (tech-lead-1, 7169731b, ponta 40ad1865): CI verde no da85b169; mutante da guarda morto; A1 constante da rota repetida, A2 teste de 5xx sem conferir a linha logada, A3 as outras rotas logam o erro cru: cartão próprio (K-347). E3.6 QA aprovado (82b1c5b2). Falta a segurança E3.7.
- 2026-11-14 17:01: brief selado docs/briefs/011-metricas-tambem-disponiveis-tech-lead-2.md af10334d1cbc0cd1e664f266dffeba8c5157a70c3eae3b7159ffd9b7f80c47df
- 2026-11-14 17:01: brief selado docs/briefs/011-metricas-tambem-disponiveis-tech-lead-3.md 0fc5650496b10d6cf88fca4d17423a28ac8d75d5a38ceb68cc8b7da4ac2a8eff
- 2026-11-14 17:01: E3.7 segurança do K-086 aprovada (security-engineer-1, 45b292b0, ponta 9f5fe796, revisado da85b169): webhook corrigido, sonda S1 prova o vazamento na base; coletor conforme a ADR 0020; A1 e A2 recomendados viram o K-347. K-086 com portões completos.
- 2026-11-14 17:06: E3.8 review do K-089 aprovado (tech-lead-2, 22097ad7): lista da ADR completa, CI verde, mutante próprio morto; A1 stg_comentario_instante sem lista (anotar no cartão que a criar), A2 juntar as duas listas escritas à mão numa fixture única (cartão). K-089 com portões completos (classe T, só review): PR liberado, sem conflito. E3.9 corpos prontos (k086-k089-abrir-pr.txt): K-086 conflita no CHANGELOG com a develop depois do K-143; precisa de merge da develop e deltas.
- 2026-11-14 17:12: brief selado docs/briefs/011-metricas-tambem-disponiveis-node-backend-2.md 1076f86f0cc9e17f9ea9a1d2c3a162082c0e2b117873322f98603789be9606f6
- 2026-11-14 17:40: E3.10 merge da develop no K-086 (node-backend-2, cb2ca322): só CHANGELOG, as duas entradas mantidas; CI do head todo verde (run 43636457756); forge-check pr aprovado no head cb2ca32. Liberado ao assistente.
- 2026-11-14 17:46: brief selado docs/briefs/011-metricas-tambem-disponiveis-node-backend-3.md 80af13cbf46fbdbfbe399b65060bee0c34b058b0851e1d2908bb9350e56fbd1f
- 2026-11-14 21:54: brief selado docs/briefs/011-metricas-tambem-disponiveis-node-backend-4.md 94b38b64f56599bb0e8be35a108ad862a17aac1b3562419e059fc3d9c82f71ed
- 2026-11-14 21:55: brief selado docs/briefs/011-metricas-tambem-disponiveis-node-backend-5.md 60d138d28f56efd9e237c20969f8e4ccbf7c3f29ee29d5d123a101aa09a8ea41
- 2026-11-14 21:55: E3.12 PR 430 K-086 com a develop (node-backend-4, 1e2a3344): só CHANGELOG; forge-check pr aprovado no head; liberado ao assistente com o CI verde. E3.13 K-347 traz a base atualizada (node-backend-5, 052d).
- 2026-11-14 21:57: brief selado docs/briefs/011-metricas-tambem-disponiveis-tech-lead-4.md 80ad4257e003f14491e09eab4e42bf427406ab65c17eb607efb99308978b453a
- 2026-11-14 21:57: brief selado docs/briefs/011-metricas-tambem-disponiveis-qa-engineer-3.md 59274fd1fc50877adb0ad4318443a1a359acb7ee18938dc037ffde8ff221e266
- 2026-11-14 21:57: brief selado docs/briefs/011-metricas-tambem-disponiveis-security-engineer-2.md 57742a4df3e426cdf52be7363c47be7ed188fdf6261f97c5777c09aabb16d889
- 2026-11-14 21:57: E3.13 K-347 com a base K-086 atualizada (node-backend-5, fbb90d95): sem conflito; 26 testes; tsc limpo. Portões E3.14 a E3.16 (review, QA, segurança) delegados.
- 2026-11-14 22:01: K-347 portões (fbb90d95): QA aprovado condicionado ao CI (qa-engineer-3, 53396de6); review reprovado só pelo CI na fila (tech-lead-4, 7199eb0f, ponta f762179e; A2 a A4 recomendados); segurança sem achado, parecer pronto no scratchpad, sem commit até o CI verde (security-engineer-2). Revalidação dos três quando o CI do head fechar verde.
- 2026-11-14 22:24: brief selado docs/briefs/011-metricas-tambem-disponiveis-tech-lead-5.md 6db5c11a2b33e301b7bb6d85f469e57ae421c23fbc540f5479796ff45a153af0
- 2026-11-14 22:24: brief selado docs/briefs/011-metricas-tambem-disponiveis-security-engineer-3.md 05aa862e3280b0f79a435a7cbc25e8e0316bc095e39f05b91ca2c7b41eca7a81
- 2026-11-14 22:28: K-347 com o CI verde (run 43661010337 no código f762179e): review revalidado e aprovado (f647f50c), segurança aprovada sem achado (d0594f15, ponta 00e5b9b6); QA aprovado antes, condicionado ao CI, que agora está verde. Portões completos; o PR 433 sai do rascunho depois do 430 (K-086).
- 2026-11-14 22:54: brief selado docs/briefs/011-metricas-tambem-disponiveis-node-backend-6.md d77ea92dca1996817f6949366822c8ec4115050b89c51833b874bd4009a31a3b
- 2026-11-14 22:56: brief selado docs/briefs/011-metricas-tambem-disponiveis-node-backend-6.md eaa7875034d59e211a02e6e7f258ee41095c1bea34ad91914ccde17ce7e72833
- 2026-11-14 22:56: E3.17 primeira tentativa parou sem mudar nada: a worktree 052d estava com 99 arquivos staged, sobra de uma simulação de merge sobre o K-335, e o git dentro do sandbox não grava o .git/config. Relançado na worktree 056d, limpa, com todo comando git fora do sandbox. A 052d fica suja até o dono autorizar a limpeza: o reset foi recusado pela proteção de ações destrutivas.
- 2026-11-14 22:58: brief selado docs/briefs/011-metricas-tambem-disponiveis-node-backend-6.md bd77f7f4efaeb507c64f48150ee77695e3eb469ee0123529f6bdd346ed6c1937
- 2026-11-14 23:00: E3.17 K-347 trouxe a develop (4b0fcd8d): conflito em erros.ts resolvido com a versão do K-347 (tipoECodigo em todo 5xx, sem ROTA_WEBHOOK_BM do K-086) e no CHANGELOG; 54 testes; hook de pre-push verde. Delta de segurança E3.16 delegado, porque o código de log mudou na resolução.
- 2026-11-14 23:00: brief selado docs/briefs/011-metricas-tambem-disponiveis-security-engineer-4.md 6ddb101b19be046e04806447ea6d24c2cd00b473d2914643898473d0dd7186c9
- 2026-11-14 23:01: E3.16 delta de segurança do K-347 (4b0fcd8d): forge-check parecer delta diz que nenhum arquivo do domínio mudou desde 257027f1; erros.ts igual ao revisado; o webhook passa pelo mesmo tratarErro; 3 de 3 testes. O parecer aprovado segue valendo sem regravar. PR 433 liberado ao assistente para mesclar com o CI do head 4b0fcd8d verde. ERRO-JARVIS repetido: lancei o delta antes de o CI do head concluir, a mesma falha da E3.224; candidata à retrospectiva (o Jarvis só lança portão com o CI do head concluído e confere isso antes de gerar o brief).
