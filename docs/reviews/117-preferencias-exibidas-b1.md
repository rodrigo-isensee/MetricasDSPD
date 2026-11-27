---
tipo: review
contrato: 1
pedido: 117-preferencias-exibidas
branch: feature/117-b1-exibicao-contrato
commit: 306c095adf569ed5f11951aa5ba25876c2006fc7
parecer: aprovado
revisor: tech-lead
data: 2026-11-26
---

# Code review: B1 do 117, contrato da marcação de exibição e `lugarEfetivo` (E2.3)

Diff lido: `c41d51b99..57bafb589` (`c24c14270` feat, `57bafb589` fix do lint). Arquivos: `packages/contratos/src/exibicao.ts` (121 linhas, dentro do teto H1), `exibicao.test.ts` (15 casos), `index.ts` (1 export).

## O que o review conferiu
- **`lugarEfetivo` é a fonte única do lugar** (`exibicao.ts:113-121`): marcação primeiro e, sem ela, o catálogo (`complementar` vira `complementares`, o resto fica em `painel`). Bate com a fórmula do desenho (seção D2). Os usos que já existem passam a ele no F7b, fora deste lote.
- **A escrita é estrita** (`marcacaoExibicaoSchema` e `corpoMarcacaoExibicaoSchema`): `.strict()` no topo, no corpo e no bloco do painel; `partialRecord` no enum dos painéis; `superRefine` recusa id fora do painel e do grupo `percepcao`; `revisao` é inteiro maior ou igual a 0; o corpo do PUT não aceita `origem`, `atualizadoEm` nem `versao`. Os mutantes que tiram cada `.strict()` (linhas 22, 52 e 58) e o filtro da percepção na escrita (linha 30) morrem.
- **A leitura é tolerante** (`lerMarcacaoExibicao`): estrutura inválida vira `MARCACAO_PADRAO`, e uma entrada inválida (id desconhecido, id da percepção, lugar desconhecido, retirado sem destino) cai sozinha. O código se comporta como o desenho (A12). As fraquezas estão nos testes (ver abaixo).
- **A Percepção de valor fica fora** nos dois sentidos: a escrita recusa (teste na linha 71) e a leitura descarta (linha 98). O código está certo, mas a leitura não tem teste (QA A1).
- **Marcação vazia é o painel de hoje** (P-117-3 = a): o teste da linha 24 percorre todo o catálogo com `MARCACAO_PADRAO`.
- **Regras invioláveis e ADR 0040:** sem dado de pessoa, sem comparação, sem cálculo de métrica. Só a posição muda (P-117-2 = a).
- **Ferramentas, na worktree e no head:** `vitest run src/exibicao.test.ts --maxWorkers=1` deu 15/15. `eslint` nos dois arquivos não apontou nada. `tsc --noEmit -p packages/contratos` terminou sem erro. `bash scripts/trava-versao-contratos.sh` saiu com rc 1 (A1).
- **CI:** nenhum. A branch ainda não foi enviada (o envio parou no lint da E2.2), então não há `- ci:` verde a citar. O próximo head precisa do pipeline verde antes da aprovação.

## Mutantes (cópia própria, fora da worktree; o mesmo teste do B1)
Rodados 16; 8 morreram (linhas 22, 30, 52, 58, 77, 108, 119 e 120). Sobreviveram 8, todos na leitura tolerante:
- linha 79 (duas variantes): guarda de `revisao` reduzida a `typeof` ou a `false`. QA A3.
- linha 83: `ehObjeto(bruto.paineis)` trocado por `true`. Sem teste com `paineis` ausente; com o mutante, `{versao:1,revisao:0}` lança `TypeError`. A3 abaixo.
- linha 86: tirar `!ehObjeto(bloco.lugar)`. Sem teste com bloco sem `lugar`; o mutante lança. A3 abaixo.
- linha 90: tirar o `continue` do lugar inválido. A asserção `toBeUndefined` passa com a chave presente valendo `undefined`. QA A2.
- linha 94: equivalente. `cartaoPorId(painel, null)` já descarta.
- linha 98: tirar o filtro da percepção. O teste põe o PV1 (sustentação) sob o painel `operacional`, e quem descarta é o `!cartao`. QA A1.
- linha 101: `> 0` virou `>= 0`. Sobrevive porque não há teste de bloco com `lugar` vazio; o efeito é inócuo.

Os sobreviventes das linhas 79, 90 e 98 coincidem com os bloqueantes A1 a A3 do QA (`docs/qa/117-preferencias-exibidas-b1.md`); não os repito como achados meus. Na mesma volta, o autor fecha as linhas 83 e 86 (A3 abaixo).

## Achados da 1.ª rodada (no head 57bafb589, todos fechados na volta)
1. A1 (bloqueante), `packages/contratos/package.json:3`: a versão continuava em 0.7.0 depois da mudança. Pedido: subir contratos, metricas e mock para 0.8.0 e gravar o fragmento do changelog.
2. A2 (recomendado), `exibicao.ts:77`: a leitura devolvia a própria `MARCACAO_PADRAO`, que é mutável e compartilhada.
3. A3 (recomendado), `exibicao.test.ts:117`: faltava teste com `paineis` ausente e com bloco sem `lugar`. Os mutantes das linhas 83 e 86 sobreviviam.

## Revalidação (E2.6, volta E2.5 em `306c095ad`)
O `forge-check parecer delta` deu o intervalo `57bafb589..f9c9212cf`, com 6 arquivos no domínio: o fragmento `changelog.d/feature-117-b1-exibicao-contrato.md`, os `package.json` de contratos, metricas e mock, `exibicao.ts` e `exibicao.test.ts`. Conferi só esses arquivos contra os pontos acima.
- **A1 fechado.** Os três pacotes estão em 0.8.0. `bash scripts/trava-versao-contratos.sh` imprimiu "ok, 0.8.0 sobe sobre a publicada 0.7.0" (rc 0). O fragmento leva o nome da branch e a seção "Adicionado", e `node scripts/changelog.mjs conferir` imprimiu "28 fragmento(s) válido(s)".
- **A2 fechado.** `padrao()` (`exibicao.ts:68`) devolve uma cópia nova com um `paineis: {}` próprio, nos dois retornos antecipados (linhas 79 e 82). Os outros campos do padrão são primitivos, então a cópia rasa basta. O teste "o padrão devolvido é cópia" altera o resultado e confere que `MARCACAO_PADRAO` continua igual.
- **A3 fechado.** O teste "paineis ausente ou não objeto, e bloco sem lugar, não lançam" cobre `undefined`, `null`, string, array, número e bloco `{}`. Rodei quatro mutantes numa cópia fora da worktree: `ehObjeto(bruto.paineis)` trocado por `true` (linha 85), `!ehObjeto(bloco.lugar)` retirado (linha 88), e `revisao < 0` e `!Number.isInteger(revisao)` retirados (linha 81). Os quatro morreram, cada um com 1 teste falho em 20.
- Os testes pedidos pelo QA (A1 a A3 dele) entraram no delta. O veredito sobre eles é do QA.
- **Ferramenta.** `vitest run src/exibicao.test.ts --maxWorkers=1` no head deu 20/20.
- **CI.** Não li o remoto: o sandbox recusou o `git ls-remote`. Este parecer não afirma CI verde. O pipeline verde no head enviado é condição do merge, como na 1.ª rodada.

## Parecer
Aprovado. O delta fecha o bloqueante A1 e os recomendados A2 e A3, sem achado novo. Condição do merge: CI verde no head enviado.
