---
tipo: review
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: docs/jarvis-2026-10-23
commit: 7a5942bc4abbd106d5964b2963963f725d495be2
parecer: reprovado
revisor: forge:tech-lead
data: 2026-11-26
---
# Review: 115-bateria-de-testes-paineis, E2.3 (desenho dos consertos de cálculo K-656 e K-657)

Objeto: `docs/architecture/115-consertos-calculo.md`, ainda fora do git na branch `docs/jarvis-2026-10-23` (HEAD `7a5942bc4`), sha256 `a770deb2377b5beca1cf42185eddd87e94ddcacb33b3d7be93789bfd63888424`. Lido contra `docs/qa/115-sustentacao.md` (DEF-1, DEF-3), `docs/qa/115-operacional.md` (D2, D4, D10), `docs/qa/115-tatico.md` (D1, D2, D6, D9) e o código do back em `/home/rodrigoisensee/MetricasDSPD-wt/qa-115-back` (develop `e2216dd47`) e do front em `/home/rodrigoisensee/MetricasDSPD-wt/qa-115-front` (develop `039a6ac`). Review de desenho: só leitura, sem CI nem suíte (não há diff de código).

## Achados
- A1 (bloqueante) docs/architecture/115-consertos-calculo.md:121 · B1 passa do teto de 10 arquivos (META85): series, criterios, schemas, 19 métricas e t4 dão 23, mais openapi.json e docs/contratos gerados. Cortar no desenho: B1a mesesEntre e versão; B1b e B1c o campo parcial por fonte; B3 o T4 D1.
- A2 (bloqueante) docs/architecture/115-consertos-calculo.md:120 · B1 junta dois comportamentos (meses parciais e situação da fila), contra H1 (um comportamento por item). O T4 D1 vira lote próprio, com a sua versão de critério.
- A3 (bloqueante) docs/architecture/115-consertos-calculo.md:134 · F1 passa de 10 arquivos (componente comum, 8 cartões citados e as demais séries, CartaoT4, notas) e junta três comportamentos (marca parcial, janela do O7, textos do T4). Cortar em F1a (textos sem contrato novo) e F1b (parcial e situacaoFila).
- A4 (bloqueante) docs/architecture/115-consertos-calculo.md:118 · F1 não pode correr em paralelo a B1: o front fixa contratos 0.6.0 e metricas/mock 0.5.0 do registro (web/package.json:25,37,38) e o E2E da base fictícia usa a metricas publicada. parcial e situacaoFila só existem depois de B1 publicado e de o K-662 subir as versões.
- A5 (bloqueante) docs/architecture/115-consertos-calculo.md:41 · "6 meses passa a ser verdade" é falso: com o mês parcial, 12s dá 7 baldes (abr parcial a out parcial), mesesExibidos = meses.length (o7.ts:84) e CartaoO7.tsx:39 escreve "em 7 meses". O desenho precisa dizer o texto certo (janela em datas) e o teste.
- A6 (recomendado) docs/architecture/115-consertos-calculo.md:64 · Riscos omitem a janela de calibração: cada versão abre 60 dias de calibração para todo id do afeta (calibracao.ts:46-50), aqui ~20 métricas nas duas fontes. Declarar o efeito na tela e na descrição da versão.
- A7 (recomendado) docs/architecture/115-consertos-calculo.md:54 · afeta deixa os ids do EI do fluxo como comentário a resolver (businessmap/ei.ts:133 usa a variável id). Listar os ids no desenho para o autor não inferir.
- A8 (recomendado) docs/architecture/115-consertos-calculo.md:130 · core.test.ts:219 continua verde com a regra nova (o último balde segue 2026-10 em andamento); só core.cobertura.test.ts:178 (mes[0] = 2026-02) espera o defeito. Corrigir a citação.
- A9 (recomendado) docs/architecture/115-consertos-calculo.md:60 · Avaliar o front derivar parcial de chave e base.janela (todas as séries já mandam o período na base) em vez de repassar o campo em 19 métricas e 19 schemas: tira B1b e B1c e o contrato muda menos. Decisão do arquiteto; registrar o porquê.
- A10 (recomendado) docs/architecture/115-consertos-calculo.md:77 · Estado por soma e razão exibida com r2 podem divergir (somaC 251 e somaV 250: razão 1,00 e "A fila cresce"). Raro na base, mas pôr o caso no teste 5 e decidir a frase.
- A11 (recomendado) docs/architecture/115-consertos-calculo.md:41 · D4 esperava "uma só janela por tabela"; o desenho mantém duas (F4) com texto. Alinhar com o QA o critério do reteste ou levar ao dono, senão o reteste reprova.
- A12 (recomendado) docs/architecture/115-consertos-calculo.md:17 · DEF-3 é bloqueante no parecer da Sustentação (A3) e o desenho o manda a "cartão de correção da Sustentação" sem número. Citar o cartão do quadro.

## Sondas

## Parecer
**Reprovado**, só pelos lotes: o conteúdo técnico está certo e não muda.

O que confere:
- **Causa única em `mesesEntre`:** confirmada em `packages/metricas/src/core/series.ts:56-66` (o mês inicial é pulado na linha 59 e o último balde vai até o dia 31). São 20 chamadas, conferidas por grep: as 8 citadas mais as 12 outras, todas com o mesmo recorte. Com o corte, 18 delas filtram por `b.inicioDia`/`b.fimDia` e passam a somar o período. O10 é foto (`Math.min(b.fimDia, ref)`), com o mesmo efeito. T11 já começa no dia 1 e termina em hoje, então não muda. Mudar a função compartilhada, sem criar outra, é a escolha certa (T2.5).
- **Números do teste 3** batem com os pareceres: S3 202/575, S5 73, S7 202/334 e 575/956, O12 202/30, O15 84/164, O18 265/549, O7 1.632.
- **T2.6:** a versão única no mecanismo que já existe (`VersaoCriterio`, `marcacoesNoPeriodo`, data depois do marco zero) está certa. A do T4 está separada e certa. Ver A6 e A7.
- **Contrato aditivo:** `parcial` e `situacaoFila` só acrescentam campos, e `filaCresce` fica. O schema não usa `.strict()`, então front antigo ignora os campos.
- **T4:** o D1 com 3 estados é a regra do próprio texto, sem inferência (com somaC = somaV, o código atual dividiria por zero se mudasse só o `<=`). D2, D6 e D9 foram para perguntas ao dono (P-115-2, 3 e 4) com opções e custo, como manda a regra de não decidir por inferência. Nenhum lote mistura BusinessMap e Acelerato.
- **Oráculo:** teste 3 vermelho no `e2216dd4` antes do verde, invariante soma = período por métrica e teste de propriedade em `mesesEntre`: está bom.

O que bloqueia: A1 a A4 são do teto do item (META85 e H1, que valem por decisão do dono), e o A5 é um defeito de texto que o próprio desenho anuncia como resolvido. A correção é só no desenho, e o arquiteto a faz na mesma etapa.

### Corte proposto (o arquiteto confirma no desenho)
| Lote | Conteúdo | Arquivos (código e docs) | Depende de |
|---|---|---|---|
| B1a | `mesesEntre` com corte e `parcial` no `Balde`, `VERSAO_CRITERIO_MESES_PARCIAIS`, testes 1 a 4 e 6, ajuste de `core.cobertura.test.ts:178` | `core/series.ts`, `core/criterios.ts`, `docs/tecnica` afetada | nada |
| B1b | `parcial` nas linhas das séries do Acelerato (S3, S5, S6, S7, S8, S12, EI_SUST) e schemas | 7 + `schemas.ts` + docs gerados (até 10) | B1a; some se A9 for aceito |
| B1c | idem no BusinessMap (12 chamadas), cortado em duas partes de até 10 arquivos | ≤ 10 cada | B1b (mesmo `schemas.ts`); some se A9 for aceito |
| B3 | T4 D1: `situacaoFila`, versão de critério do T4, teste 5 | `t4.ts`, `criterios.ts`, `schemas.ts`, docs | nada no cálculo; vem depois de B1a no mesmo agente (mesmo `criterios.ts`, diretriz 33) |
| F1a | textos sem contrato novo: "Indefinida (sem saídas)", leitura com médias, janela de cada coluna do O7, frase do O7 em datas (A5) | `CartaoT4.tsx`, `CartaoO7.tsx`, notas | K-662 (o react-frontend tem um cartão em andamento) |
| F1b | marca parcial e 3 estados do T4 na tela, E2E com a base fictícia | componente comum e cartões, cortado em partes de até 10 arquivos | B1a/B1b/B1c e B3 publicados e versão subida no front |
| B2, F2 | como no desenho | já cabem | P-115-2, 3 e 4 |

### Classe e portões (`forge-check classe`)
Classe calculada pela regra da ferramenta sobre os arquivos previstos de cada lote. Nenhum lote toca caminho de controle, migração, segredo ou dado de pessoa. Para comparar, um commit da develop que mudou `schemas.ts` e métricas (`74ba52b30`) deu classe N.
- **B1a, B1b, B1c, B3, B2:** classe **N**. Portões: autor, depois review ∥ qa (mesmo head), depois CI. Pareceres: review e qa. Sem gatilho de segurança nem devops.
- **F1a, F1b:** classe **N**, os mesmos portões, mais a revisão de UX da interface (passo 5 do `CLAUDE.md`).
- **F2:** com até 20 linhas, a ferramenta pode dar **T** (só review). Pelo `CLAUDE.md` deste projeto, todo desenvolvimento passa pelo QA, então vale como N: review ∥ qa, mais UX.

### B1 e F1 podem começar já?
- **B1: sim, como B1a**, com estas restrições: entra depois de o desenho trazer o corte acima (A1, A2) e a lista fechada do `afeta` (A7). O brief é gerado com `--branch`, para o Base-sha real sobre a develop do back. B1b, B1c e B3 seguem no mesmo agente, um depois do outro (`criterios.ts` e `schemas.ts` são comuns). Os tetos de 150 linhas e 10 arquivos valem por item. Ao fim de cada parte, publicar o pacote com versão menor nova, porque o front consome pelo registro.
- **F1: não em paralelo.** F1a começa depois do K-662 (o react-frontend tem 1 cartão em andamento, e o K-662 mexe em `web/package.json`). F1b só depois de B1 e B3 mesclados e publicados e de o front subir para essa versão (A4).
