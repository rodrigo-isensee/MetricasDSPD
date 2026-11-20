---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-resumo-linguagem-simples
commit: 388ac1b257cf594cb40793199cf37cef72f8240c
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: resumo em linguagem simples e texto da Sustentação para todos os times (E2.377)

Intervalo `5f31a5f9..1e5d18f` do repositório do front (2 commits: `9e41bef` a spec do UX e `1e5d18f` `feat(110): resumo em linguagem simples e Sustentação para todos os times`; 29 arquivos, +1075 −329). Lido só com `git diff`, `git show` e `git log`, contra `docs/ux/110-resumo-linguagem-simples.md` (CA-1 a CA-16), `docs/ux/098-a3-texto-recorte.md` do repositório principal (CA-1 a CA-7) e as decisões do dono de 2026-11-19 18:18 e 18:23 (títulos dos blocos; prioridades com o nome do processo de incidente). Nenhum teste rodado nesta etapa (brief: sem pnpm). Provas do autor citadas, sem refazer: 25 arquivos de teste verdes um por vez, `tsc`, `eslint` e `prettier` rc 0; specs e2e atualizados sem rodar. O repositório do front não tem CI com jobs: não há CI de head para citar; a suíte e o e2e ficam para o portão que os rodar.

## O que conferi

- **Só texto, nenhum número.** Em `modelo.ts` os valores (`valor`, `k`, `m`, `status`, `insuficiente` por `m > 0` e `e.status`) saem das mesmas expressões de antes; `contarForaS1/S2` e `contarAvaliadasS1/S2` não mudaram; `atencao.ts` só troca o `texto` dos itens, com as mesmas condições. A base do O12 passou de `o12.base.unidade` ("acordos") a "itens com data prometida": conferi `packages/metricas/src/businessmap/o12.ts:17-38`, os acordos são as stories com `data_acordada` no período, um por item, então o texto novo diz a mesma contagem. `SerieMensal` deixou de montar o texto de janela incompleta e usa `p.texto`, que o modelo já preenche: mesmo dado, uma fonte só.
- **Fonte única.** Termos novos e alterados (`prazo-combinado`, `calibracao`, `prioridades-urgentes`, `resolver-chamado`, `meta-resumo`, `p85`, `sla`, `mttr`) e os textos fixos (`TEXTO_RESUMO`) estão em `content/termos.ts`; os componentes leem dali. Janela por `textoJanela(JANELA_PERCENTIS_PADRAO)`, mínimo por `MINIMO_AMOSTRA` e meta de aderência por `META_RAZAO_MIN`, sem número escrito à mão. O teste CA-12 varre os componentes do Resumo atrás do `curto` de cada termo.
- **Decisões do dono.** `NOMES_PRIORIDADE` (`termos.ts:26-32`) bate com `docs/analises/099-proc-sla-incidentes.md:24-28` (P1 Crítico, P2 Alto, P3 Médio, P4 Baixo, P5 Planejado / Muito baixo); os urgentes saem como "P1 (Crítico) e P2 (Alto)" e a dica do SLA lista as cinco. Blocos "Projetos em andamento · BusinessMap" e "Chamados de suporte · Acelerato". Selo "Período de ajuste: ainda não dizemos se está bom ou ruim", com dica `calibracao`.
- **Regras invioláveis.** Nenhuma pessoa, ranking ou comparação entre times; o sujeito das frases é item, chamado ou prioridade, e a dica de calibração diz que os números não servem para cobrar pessoas ou times (CA-14). Cada bloco fica com uma fonte (CA-15): os textos de prioridade só entram no bloco do Acelerato.
- **Desvio da base do S3.** A tabela 3.5 da spec pede "Todos os chamados abertos no período, de qualquer prioridade."; o código escreve "Calculado com {n} chamados abertos nas últimas {J}, de qualquer prioridade." O CA-4 manda a forma "Calculado com {n} {unidade} nas últimas {J}" para todo cartão que exibe base, e o critério de aceite prevalece sobre a linha da tabela. O número é o mesmo de antes (`s3.janela.total`). Aceito; a revisão de UX (E2.378) confirma a redação.
- **Texto da Sustentação (098 A3).** Primeiro parágrafo igual ao CA-1, com as três frases antigas intactas (CA-4); sem SSSC, TOTVS, SENIOR, FLUIG, "tipo DSPD" nem organização (CA-2, CA-6); nota nova com o mesmo estilo (CA-7). A nota segue a recomendação do P-1 do A3 (sem prometer contagem de "sem tipo") e mantém "sem prazo" e "sem tipo" (CA-3).
- **Links.** Verbo + destino + motivo, nome distinto por cartão e por alerta (`LINK_NUMERO`, `LINK_ALERTA`); o destino continua `destinoDe('#<cartao>')` e `destinoVisao`, sem regressão de filtro (CA-8, CA-13).
- **Testes que mudaram de texto.** As trocas em `modelo.test.ts`, `componentes.test.tsx`, `resumo.test.tsx`, `visoes.test.tsx`, `ramos.test.tsx` e `atencao.test.ts` trocam a string esperada e mantêm a mesma asserção sobre o mesmo nó. Testes de ausência com alvo mudado foram relidos: `not.toHaveTextContent('Ainda não temos o mês inteiro')` e `/12 semanas completas|primeira carga/` procuram o texto novo, que existe no código. O de mistura de fontes (`resumo.test.tsx`) estreitou `/total geral|combinado/` para `/total geral|total combinado|fontes combinadas/` porque "prazo combinado" passou a ser legítimo: aceitável e explicado pelo próprio texto.
- **E2E.** Os quatro specs trocam só a string esperada pela nova, com as mesmas âncoras (`data-testid`, papel e nome); o SUS-01 ganhou `not.toContainText(/SSSC/)` e a nota visível, como pede o §5 do A3.
- **Tamanho.** 356 linhas de código adicionadas fora de teste e documentação, acima do teto de 150 (H1); quase tudo é literal de texto e as atualizações de teste andam juntas com cada texto (cortar deixa a suíte vermelha). Ver A3.

## Delta da volta (E2.384)

Lido só o que `forge-check parecer delta docs/reviews/110-resumo-linguagem-simples.md` apontou (rc 0; intervalo `1e5d18f..388ac1b`, 12 arquivos no domínio, todos em `web/src`; o commit `ae3611f` só traz os pareceres). Diff `ae3611f..388ac1b`: +97 −32, cerca de 30 linhas de código fora de teste. Nenhum teste rodado (brief: sem pnpm); o repositório do front não tem CI com jobs, a suíte fica para o portão que a rodar.

- **A1 (bloqueante) resolvido.** `modelo.ts:301-304`: com m = 1 e k = 0 o S1 diz "Bom: na única prioridade avaliada, a metade dos chamados não passou do prazo."; com m = 1 e k = 1, S1 e S2 dizem "na única prioridade avaliada" no lugar de "em 1 de 1" (UX A3). `linguagem-simples.test.tsx` fixa as quatro frases (S1 e S2, bom e atenção, m = 1).
- **A2 (recomendado) resolvido.** `VisaoSustentacao.tsx:74-77`: "Esse chamado" no lugar de "Ele", e a frase dos chamados sem prazo depois de "depende dessa informação." (UX A7).
- **Recomendados da UX aplicados.** A2 da UX: em período de ajuste o `NumeroChave` tira "Bom: "/"Atenção: " da leitura (`semVeredito`), com teste nos dois ramos. A4: "Só {n} semana(s) com dados", com plural. A5: sem semana fechada o O4 ganha `insuficiente`, que o componente já mostra quando `valor` é nulo (`NumeroChave.tsx:110-113`). A6: "Leia ao lado dos prazos por prioridade", vindo de `TEXTO_RESUMO`. A7: "cumprimento do prazo" no lugar de "aderência". A8: "Período de ajuste" na faixa e no link, sem "janela definida automaticamente". A9: rótulos das dicas `acima-p95` e `variacao-p85` com a sigla só no fim. Os testes alterados trocam a string esperada no mesmo nó; a busca pelas frases antigas em `web/src` e `e2e` não acha resto delas no Resumo nem na Sustentação (as ocorrências de "Acima do P95" em O2 e T7 são rótulos dessas visões, fora do escopo).
- **Regras invioláveis.** Só texto: valores, `k`, `m` e condições de `insuficiente` dos demais cartões iguais; nenhuma pessoa nem comparação entre times nas frases novas.

## Achados

- A3 (recomendado) web/src/features/operacional/resumo/modelo.ts:1 · O diff tem 356 linhas de código, acima do teto de 150 (H1). O PR precisa da linha `teto: excedido, 356 linhas, textos e testes de texto andam juntos; cortar deixa a suíte vermelha`.
- A4 (recomendado) web/src/features/operacional/resumo/NumeroChave.tsx:36 · `semVeredito` tira o veredito por regex sobre a frase montada em `modelo.ts`; se o prefixo mudar lá, a tela volta a dizer "Bom:" em período de ajuste, e só o S1 tem teste. Sugestão: o modelo expor o veredito e o fato separados.
