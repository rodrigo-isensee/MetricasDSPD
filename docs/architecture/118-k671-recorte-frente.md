# K-671 · Recorte de frente e projeto pelos filtros de equipe e setor (SUS-8)

Pedido 118, etapa E4.2. Desenho curto: só documento. O conserto entra em lotes depois da resposta do dono.
Origem: SUS-8 em `docs/architecture/118-varredura-de-sentido.md`. Captura da homolog de 26/11 14:12: T7 com equipe ou setor dá 0 frentes, contra 64 sem filtro.

## 1. O que o código faz hoje

- `selecionar(ctx, f, g, opções)` (`packages/metricas/src/businessmap/comum.ts:46-73`) filtra por equipe (`m.slugEquipe`) e sistema em **qualquer granularidade**. O tipo só filtra story. Na develop, o filtro de setor (quadro → setor, `ref_dominio 'setor_quadro'`) passa pelo mesmo caminho (118, seção 2, linha "Seleção padrão").
- Frente e projeto não têm time (P052 H-1): `equipe` chega vazia (`server/src/modulos/metricas/mapa.ts:37`, `l.equipe ?? ''`). O quadro 35 (projeto) e os quadros de coordenador (frente) estão fora do dicionário de setores (P-097-10 aberta). Resultado: com um valor de equipe ou de setor, nenhuma frente e nenhum projeto passam.
- Onde dói:
  - **T7** (`t7.ts:28`): `selecionar(..., 'frente', { semTipo: true })`. Equipe e setor atuam, e o cartão zera.
  - **T9** (`t9.ts:10-13`): os projetos já ignoram equipe (`semEquipe`), mas as frentes filhas não. Todo projeto fica com `totalFrentes = 0` e sai pela linha 34, e o cartão fica vazio.
  - **EI_FL2** (`ei.ts:67`): `semEquipe` só vale para FL3. No FL2 (frente), o cartão zera.
- A tela promete o contrário: `APLICABILIDADE_FLUXO` (`packages/contratos/src/metricas.ts:223-224, 261`, tabela 2.2 da spec de UX) declara que `equipe` atua em T7, T9 e EI_FL2. Por isso o rodapé "Não afetado por" não avisa nada e o cartão mostra "sem dados".
- Precedente já em produção: E1, E3, E4, E5, E9 e EI_FL3 passam `semEquipe: true`, e a aplicabilidade deles não lista equipe (E5 é frente, D K-376). O mecanismo que avisa na tela já existe: o rodapé "Não afetado por" (`web/src/components/ui/Chips.tsx:29-45`) e o aviso da barra no Estratégico.

## 2. Opções

| | Opção | O que muda | Custo | Risco |
|---|---|---|---|---|
| **A** | **Equipe e setor não atuam em frente nem em projeto** (T7, T9, EI_FL2), com aviso na tela | `semEquipe` (e `semSetor` na develop) nas três seleções de frente. Tirar `equipe` (e `setor`) da aplicabilidade das três métricas. Versão de critério datada (T2.6) que afeta T7, T9 e EI_FL2 | Baixo: 3 chamadas, 1 tabela, testes. Nenhum mecanismo novo | Quem filtra uma equipe vê as frentes do DSPD inteiro. Mitigação: o rodapé "Não afetado por: Equipe, Setor", que já existe, e uma frase na nota ("frentes e projetos não têm time"). O limite global de frentes continua coerente com o número exibido |
| **B** | **Ligar a frente às equipes pelas stories filhas**: a frente pertence à equipe X se tem story descendente (até 3 níveis) do time X. O projeto herda das frentes | Regra nova de derivação no índice (`indice.ts`, `filhos`), com o mesmo para o setor. Novo campo derivado `slugsEquipe[]` | Médio-alto: regra de negócio nova, critério datado, testes de borda, revisão das notas | (1) Uma frente com stories de 3 times entra em 3 recortes, e a soma dos recortes passa do total. (2) A frente sem story (a fazer, recém-criada) some do recorte. (3) De qual instante é o time: o da story hoje ou o da entrega? (4) `limite_frentes` é do DSPD: sob filtro, "acima do limite" deixa de ter sentido e precisa sumir. (5) Com uma equipe, as frentes concluídas na janela caem abaixo de 20, e T7, histograma e EI_FL2 ficam quase sempre como "insuficiente". (6) Isso convida a ler "frentes do time A × time B", o que fica perto da comparação entre times (7.1). Seria só um recorte, nunca um agrupamento por equipe |
| C | Esconder T7, T9 e EI_FL2 quando há filtro de equipe ou de setor | Estado "não se aplica com este filtro" | Baixo | Esconde informação que existe. Descartada: A dá o mesmo aviso e mantém o número |

Fora do recorte, mas no mesmo defeito latente: o filtro de **sistema** também atua na frente, e a frente não tem sistema. Hoje isso não aparece porque não há sistema mapeado (SUS-2). Quando a WS1 mapear sistema, T7, T9 e EI_FL2 vão zerar do mesmo jeito. O lote 1 deve tratar o sistema junto, se o dono escolher 1a (pergunta 2).

## 3. Recomendação

**A (1a).** É o padrão que o projeto já usa para frente e projeto no Estratégico (E5, EI_FL3). Não cria regra de negócio por inferência. Não mexe na regra dos 20 itens. Não abre caminho para comparação entre times. A opção B só faz sentido se o dono quiser de fato "as frentes em que meu time tem story". Aí ela vira pedido próprio, com as perguntas de borda acima.

Afrouxa? **Sim, tabela 2.2 da spec de UX** (`APLICABILIDADE_FLUXO`: equipe deixa de atuar em T7, T9 e EI_FL2). Por isso a decisão vai ao dono (`R-DECISAO`).

## 4. Perguntas ao dono

**Pergunta 1. Com filtro de equipe ou de setor, o que os cartões de frente e projeto do Tático (T7, T9, EI_FL2) mostram?**
- **1a (recomendada):** ignoram o filtro e mostram todas as frentes e projetos, com o aviso no cartão "Não afetado por: Equipe, Setor", porque frente e projeto não têm time.
- 1b: mostram só as frentes que têm alguma story daquela equipe ou setor (o projeto segue as frentes). A frente com stories de vários times aparece em cada um, e a frente ainda sem story some.

**Pergunta 2 (só se 1a). O filtro de sistema segue a mesma regra nesses três cartões?**
- **2a (recomendada):** sim, e o aviso já sai pronto para quando o sistema for mapeado.
- 2b: não, decide-se quando a WS1 mapear sistema.

## 5. Lotes (depois da resposta)

| Lote | Agente | O quê | Depende de |
|---|---|---|---|
| L1 | `node-backend` | 1a: `semEquipe` (e `semSetor`, e `semSistema` se 2a) em `t7.ts:28`, `t9.ts:13` e `ei.ts:67` para FL2. `APLICABILIDADE_FLUXO` de T7, T9 e EI_FL2 sem `equipe` e sem `setor`. Versão de critério `criterio-AAAA-MM-DD-frente-sem-equipe`, que afeta T7, T9 e EI_FL2 (T2.6). Teste: T7, T9 e EI_FL2 com `?equipe=<slug>` e com `?setor=<slug>` iguais ao resultado sem filtro | resposta 1 (e 2) |
| L2 | `react-frontend` + `ux-designer` | Notas de T7, T9 e EI_FL2 com a frase "frentes e projetos não têm time; os filtros de equipe e setor não atuam". Conferir o rodapé e a exportação (`web/src/features/exportar/modelo.ts:153-158`) | L1 (contrato) |
| L3 | `qa-engineer` | Repetir a carta S2 de `docs/qa/118-exploratorio.md` na homolog: T7 com equipe = 64 frentes e aviso visível | L1, L2 |

Se a resposta for 1b, L1 vira um plano técnico próprio (`docs/architecture/features/`), com a regra de derivação, o tratamento do limite sob filtro e os testes de borda (multi-time, frente sem story, instante do time).
