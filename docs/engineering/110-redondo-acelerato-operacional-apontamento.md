---
contrato: 0
---
# 110 E2.288: o que falta para Acelerato, operacional e Apontamento ficarem redondos

Levantamento do tech-lead, só leitura, em 2026-11-19 ~09:40, pela ordem do dono de 19/11 09:21 ("deixe tudo redondo das métricas do Acelerato, operacionais e apontamento primeiro. Depois volte para as táticas").

Fontes lidas, sem fetch:
- `KANBAN.md`, com os cartões abertos fora dos que a triagem E2.262 tirou do quadro.
- `docs/engineering/110-correcoes-da-semana.md` (E2.271), `110-correcoes-12-a-15-11.md` (E2.272) e `110-backlog-lotes.md` (E2.262).
- Pedido 110: Escopo, Etapas, Decisões e o Histórico de 19/11 (08:13 a 09:21).
- Código do back em `/home/rodrigoisensee/MetricasDSPD-wt/105-k412-porte` (`9b177bac5`, com a `origin/develop` `d6b64938b`).
- Código do front em `/home/rodrigoisensee/MetricasDSPD-wt/front-t15` (`33b3ddb`).

"Redondo" aqui quer dizer quatro coisas. A métrica tem dado real ou um motivo honesto de não ter. A tela mostra o nome certo das equipes. O que o dono pediu está **no ar na homologação**. Não há teste pulado nem TODO na área.

Tamanho: P até meio dia de um agente; M um item com portões completos; G mais de um item ou dependência externa.

## 1. Resultado em quatro frases
- **Bloqueia tudo:** o front no ar é o de 18/11 (`contratos 0.1.0`, schema strict). Enquanto a promoção do front com o lock 0.2.0 (MR !20, `1f95c04`) não publicar, nenhuma correção de tela chega ao dono, e o "erro no Apontamento" pode ser esse descompasso.
- **Cinco frentes em curso** cobrem a maior parte do pedido: equipes pelo nome e setor, Acelerato com 20 equipes, nome no Apontamento, K-215 e 10 linhas com Expandir. Elas dependem de uma ordem de versões dos pacotes (seção 4).
- **Sem dado real por falta de fonte:**
  - no operacional: O14, O22, O26 e O27;
  - na sustentação, partes do S2, S9 e S12 (reincidência, exceção de SLA, previsão de retorno e de-para da Pendente).
  - O26 só espera o tempo (dado real a partir de 01/02/2027). Os outros pedem fonte, campo no quadro (WS1) ou decisão do dono.
- **Código:** nenhum TODO e nenhum dado simulado no caminho de produção do front (`web/src/app/App.tsx:52`: o mock só liga com `VITE_FONTE=mock`). Há um `test.skip` na área: `e2e/tests/resumo-equipe.spec.ts:95` (CA-6 do Resumo, K-300/K-298). Os `describe.skipIf(!url)` dos testes `.pg` do back são o desenho (rodam com banco) e não contam como lacuna.

## 2. Em curso hoje: o que falta em cada um até estar no ar

| # | Área | O que é | Onde está | Falta até o ar | Quem | Dono? | Tam. | Ordem |
|---|---|---|---|---|---|---|---|---|
| C1 | todas | Front no ar com os pacotes 0.2.0 | MR !20 mesclado na develop do front (`1f95c04`), promoção e publicação em curso (Histórico 09:19) | Promoção à homolog do front, publicação (agora pelo time, P-110-42) e conferência do bundle no ar | tech-lead, assistente | não | P | 1 |
| C2 | operacional (filtros), Apontamento | Equipe pelo nome e não pelo número do workflow; só equipes do setor escolhido (E2.269, E2.270) | Back `fix/110-equipe-nome` com review reprovado só pelo A1 (0.3.0 e changelog), QA aprovado; volta E2.275 e delta E2.280. Front `urg-equipe-nome-front` sem commit (`cascataSetor.ts`) | Delta do review aprovado. Merge na develop e na homolog do back, que publica a 0.3.0. Front fixa a 0.3.0 e recebe a cascata (commit, review, QA, UX). Promoção do front. A ordem é obrigatória pelo schema strict (E2.273). | node-backend, react-frontend, tech-lead, qa-engineer, ux-designer | não | M | 2 |
| C3 | operacional, Apontamento | Nomes reais dos 47 times (B1 do 098, migração) | `feature/098-b1-nomes-times`, review e segurança aprovados em 18/11; QA reprovado só pelo A7 | Revalidar o A7 do QA, número da migração livre (o lote 1 ficou sem número fixo, E2.287), merge e homolog; depois `db:migrate` no ambiente | qa-engineer, node-backend, tech-lead | não | M | 3 |
| C4 | sustentação | Acelerato com as 20 equipes (A2 do 098, P-110-40) | `098-a2` (E1.19: organizações 3 e 13, sem REMOVER EQUIPE e 00. Geral, marca `098:recorte-todos-os-times` nas 15 métricas), commit pedido (fila617) | Commit. Segurança do plano (CP-allowlist), review e QA. Merge e homolog. No ambiente, `ac:ref-sync` e a coleta `ac --reconhecer-mudanca`. A marca é posterior ao marco zero (P-110-29), então o aviso de mudança de critério aparece nos gráficos da sustentação. | node-backend, security-engineer, tech-lead, qa-engineer; ambiente pelo assistente ou DevOps | não (já decidido) | G | 4 |
| C5 | sustentação | K-215, texto do recorte ligado ao `ref_dominio` | Back `k215-back` (E2.283, campo opcional `recorte` no contrato) e front (E2.286), commits pedidos (fila614, fila621) | Review e QA dos dois. Docs da API (OpenAPI, changelog). Mesma conta de versão que o C4: o texto do recorte tem de mostrar as 20 equipes. Pergunta Q2. | node-backend, react-frontend, tech-lead, qa-engineer, ux-designer | sim (Q2) | M | 5 |
| C6 | Apontamento | Nome da pessoa na homologação, só na rede interna (P-110-36) | `urg-apont-nomes` (E2.281). Segurança do desenho reprovada só pelo A1: falta a contraprova S-B2 com cabeçalhos forjados (X-Forwarded-For simples e duplicado, X-Real-IP, `Forwarded for=`) | Volta do node-backend com a S-B2 e os A2 a A8 que couberem. Review, QA e segurança do código. DevOps: C-1 a C-3 (proxy repassa Host e X-Forwarded-For), `APONTAMENTO_NOMES=1` e `APONTAMENTO_HOSTS` no ambiente, smokes. Sem S-B verde, `APONTAMENTO_NOMES` fica 0. | node-backend, security-engineer, tech-lead, qa-engineer, devops-engineer, DevOps da Unifique | sim (Q1) | G | 6 |
| C7 | todas (Apontamento e O2 em especial) | 10 linhas com Expandir; gráficos grandes abrem recolhidos (E2.284, E2.285, P-110-41) | Especificação `docs/ux/110-expandir-10-linhas.md`; implementação no front em curso | Implementação, review, QA e revisão de UX, depois promoção. Corrige também o `CartaoO2`, que corta em 10 sem mostrar o resto (especificação, seção 1). | react-frontend, tech-lead, qa-engineer, ux-designer | não | M | 7 |

## 3. Pendências por área (cartões e levantamentos)

### 3.1 Sustentação (Acelerato)
| # | O que é | Evidência | Quem | Dono? | Tam. | Ordem |
|---|---|---|---|---|---|---|
| S-a | K-374: `registroProblema` sem consumidor (lote 3 do backlog) | Feito sem commit em bl3 (Histórico 08:32), vai na 0.4.0 | node-backend, tech-lead, qa-engineer | não | P | 8 |
| S-b | S2 e S12: exceção de SLA ("aberto no sistema depois do atendimento") e reincidência sem fonte; K-207 projeta no `dim_chamado` as colunas do Acelerato (primeiro atendimento, ajuste manual de prioridade, exceção de SLA, motivos, impacto, urgência) | front `web/src/features/sustentacao/notas.ts:18` e `web/src/features/complementares/notas.ts:209`, `complementares/sustentacao.tsx:356-359`; KANBAN K-207 | software-architect (consulta só leitura das colunas), node-backend | sim (Q4) | G | 12 |
| S-c | S9: de-para do Motivo de Pendência (decisão 19b do 099) nunca feito. Hoje só há a nota de que o motivo não é preenchido (1 de 67). A previsão de retorno sai sem data (n = 0). | E2.272 linha 25; `packages/contratos/src/origem.ts:86-87` | ux-designer, node-backend | sim (Q3) | M | 13 |
| S-d | S1: exige `ref_alvo_prioridade` carregada e a reprojeção `ac:reprojetar-escala` rodada no ambiente; sem isso o cartão diz "sem dado real" | `server/src/modulos/metricas/servico.ts:291-298` | assistente ou DevOps (conferir na homolog) | não | P | 9 |
| S-e | O17 por causa raiz: sem dado real **por decisão** (campo em texto livre, K-372). Nada a fazer; só registrar como fechado. | `origem.ts:107`, `complementares/sustentacao.tsx:44-46` | nenhum | não | – | – |
| S-f | Coleta real do Acelerato na homologação com os crons (P-110-20, P-110-21): conferir se roda todos os dias às 06:30 com o banco separado | ficha de implantação, decisões de 18/11 | DevOps da Unifique, assistente (leitura) | não | P | 9 |

### 3.2 Operacional (Resumo, Diária, Semanal, filtros)
| # | O que é | Evidência | Quem | Dono? | Tam. | Ordem |
|---|---|---|---|---|---|---|
| O-a | K-300: região viva estável no `FiltroEquipeBloco` (lote 2, feito sem install, commit pedido) | Histórico 08:13 | react-frontend, tech-lead, qa-engineer, ux-designer | não | P | 10 |
| O-b | K-298 e `test.skip` do CA-6 do Resumo: a semente do mock já tem Marketing e Vendas com menos de 20 itens (lote 3, 0.4.0). O skip só sai depois da 0.4.0 publicada e do front fixado nela. | `e2e/tests/resumo-equipe.spec.ts:95`; Histórico 08:32 (pendência do hash em `nucleoMock.paridade.test.ts:183` e `:191`) | node-backend, react-frontend | não | P | 11 |
| O-c | O27 Causa raiz dos bugs: aguarda a carga do campo (`bm:ref-sync`, recoleta completa dos bugs, `bm:projetar`); só depois entra no mapa real | `packages/contratos/src/origem.ts:176-177`, `:186` | assistente ou DevOps no ambiente; node-backend põe no mapa real | sim (Q6) | M | 14 |
| O-d | O14 Origem da demanda (campo ainda por criar no quadro), O12 parte de responsabilidade (campo 51 vazio nos cards vencidos), O8 por tamanho (campo tamanho) | `origem.ts:116`, `:128`, `:184`; front `operacional/components/CartaoO12.tsx:34` | pessoas do WS1 (não é código) | sim (Q5) | G | 16 |
| O-e | O22 Primeiro toque sem fonte real definida (motivo genérico) | `origem.ts:189`; conjunto real sem O22 | software-architect (desenho), depois node-backend | sim (Q7) | G | 17 |
| O-f | O26 Passagens de mão: dado real só a partir de 01/02/2027 (12 semanas de histórico) | `origem.ts:162-171` | ninguém (espera de dado) | não | – | – |
| O-g | K-342: lista fechada dos 6 setores no código (A1 da segurança do K-332); afeta a cascata setor → equipe do C2 | KANBAN K-342 | node-backend | sim (Q8) | P | 15 |
| O-h | K-212: filtros Sistema, Objetivo e Área do BusinessMap sem opções (domínios do WS1) | KANBAN K-212 | pessoas do WS1, depois node-backend | sim (Q5) | M | 16 |
| O-i | K-418 e K-120: e2e instável (SIS-INV-03, IF-I05) e preview órfão (lote 4, feito sem install, commit pedido) | Histórico 08:13 | qa-engineer, tech-lead | não | P | 10 |

Diária e Semanal: nenhum cartão aberto nem lacuna de código achada nelas. Os testes `operacional/diaria.test.tsx` e `semanal.test.tsx` estão sem skip. Elas herdam o C2 (filtros) e o C7 (corte em 10).

### 3.3 Apontamento
| # | O que é | Evidência | Quem | Dono? | Tam. | Ordem |
|---|---|---|---|---|---|---|
| A-a | E8 do 097 com a P-110-37 P3: o Apontamento recebe e devolve a equipe ao trocar de tela (A1 do levantamento de UX); cartão ainda por abrir | Histórico 08:57 | ux-designer, react-frontend | não (decidido "A") | M | 11 |
| A-b | K-213: significado dos bits de qualidade e do "não classificado" (40%); back 052h e front 052f com portões em curso em 14/11. **A conferir:** não achei os dois no GitDev nesta leitura. | KANBAN K-213 | tech-lead (conferir), node-backend, react-frontend | não, já decidido (D2 e D3 do 089); o D1 (K-330) o dono roda com o `.env` | M | 12 |
| A-c | Ambiente do Apontamento na homologação: `PG_APONTAMENTO_URL`, senha do `dspd_api_apontamento`, `PESSOA_ELIMINADA_SAL` por ambiente (P-110-25; sem ele a coleta pula o Apontamento, K-382) e `APONTAMENTO_HOSTS` (P-110-27) | E2.271 item 6; KANBAN K-216 | DevOps da Unifique; assistente confere | não | P | 9 |
| A-d | K-200: horas incompletas nos 5 cards acima do teto de 1000 (ADR 0025). O aviso já está no código (`web/src/features/apontamento/aviso-incompleto.test.tsx`); falta só a carga no ambiente | KANBAN K-200 | DevOps ou assistente | não | P | 9 |

## 4. Ordem de versões dos pacotes (decisão do tech-lead)
Três frentes mudam o contrato ou o hash do mock. A ordem abaixo segue a E2.273 e evita três publicações seguidas com o front no meio:
1. **0.3.0**: só a correção das equipes (C2), como o review fechou. Back publica, front fixa, depois promove.
2. **0.4.0**: A2 do 098 (C4), K-215 do back (C5) e lote 3 (S-a, O-b) juntos, numa única volta de versão e changelog. O front fixa a 0.4.0 com a tela do K-215 e o fim do `test.skip` do CA-6.
3. O C6 (nomes no Apontamento) e o C3 (B1) não mudam os pacotes e entram quando os portões fecharem, em qualquer ponto.

## 5. Perguntas prontas ao dono (com recomendação)
- **Q1 (C6, pela segurança E2.282):** "Os computadores da Unifique que abrem o Métricas usam só endereços privados (10.x, 172.16 a 31, 192.168), ou também a faixa 100.64.0.0/10 ou IPs públicos da empresa? A: só privados; o nome aparece só para eles (recomendado). B: também outras faixas (dizer quais, o DevOps confirma)."
- **Q2 (C5, K-215):** "O texto do recorte da sustentação hoje deduz a marca pela primeira palavra do nome da equipe. A: mostrar o nome completo de cada equipe do recorte, sem deduzir nada (recomendado; regra de não inferir). B: manter a marca pela primeira palavra."
- **Q3 (S-c, S9):** "O de-para do Motivo de Pendência (decisão 19b do 099) precisa de motivos preenchidos; hoje 1 de 67. A: adiar o de-para até os times preencherem; o cartão segue com a nota (recomendado). B: o time propõe agora o de-para com os valores existentes e você aprova."
- **Q4 (S-b, K-207):** "Exceção de SLA, reincidência e ajuste manual de prioridade ficam sem dado no S2 e no S12. A: o arquiteto prepara uma consulta só leitura dos nomes das colunas da tabela do Acelerato, você roda com a credencial e o time projeta as que existirem (recomendado). B: seguem sem dado por enquanto."
- **Q5 (O-d, O-h):** "O14, a parte de responsabilidade do O12, o O8 por tamanho e os filtros Sistema, Objetivo e Área dependem de campos nos quadros do BusinessMap (WS1, pessoas). A: o time gera o roteiro de configuração para quem administra os quadros (recomendado). B: seguem sem dado."
- **Q6 (O-c, O27):** "O O27 precisa da recoleta completa dos bugs do BusinessMap. A: autorizar na homologação, fora do horário de coleta, e depois na produção (recomendado). B: esperar."
- **Q7 (O-e, O22):** "O Primeiro toque não tem fonte definida. A: o arquiteto desenha as opções de fonte (primeiro movimento, comentário ou atribuição depois da criação) e você escolhe antes de qualquer código (recomendado). B: fica sem dado real e vai para depois."
- **Q8 (O-g, K-342):** "Fechar a lista dos 6 setores no código (setor novo passa a exigir mudança de código, recomendação da segurança)? A: sim (recomendado; a cascata setor → equipe fica protegida). B: manter a lista aberta, lida do dicionário."

## 6. Fica para depois (tática e estratégica)
- T15 e K-412, K-414, K-415 (porte em curso no front, fora da ordem desta lista).
- K-408 e lote 1 (`dim_sprint`, ADR 0035 adiada pela P-110-38).
- K-129 (T11 meses de pico), K-139 e K-177 (T14), K-128 (COM_TAMBEM do mock), K-133 (CLS de /tatico) e K-174 (custo da biblioteca).
- Tática e estratégica sem dado real: T5, T7, T12, T13, T14, E1 a E9, EI_FL2, EI_FL3 e Visão geral. Isso inclui o filtro Equipe por fonte na Visão geral (E8 do 097, A2 da UX, protótipo antes).
- B2 do 098 (workflow 333, feature com mais de um time) e K-231 e K-234 (WS1 e de-para P-L2-1).

## 7. Fora destas áreas, mas necessário para produção
- Main do front vazia (`gitlab-front/main` = `8f50bab`). O PR `homolog` → `main` de back e front é do dono (R-MAIN), quando as três áreas estiverem redondas na homologação.
- Padrões de segredo no `.gitignore` e trava contra senha (E2.271 item 14), sem etapa.
- Lotes 5 e 6 do backlog (scripts e docs) não tocam as três áreas.
