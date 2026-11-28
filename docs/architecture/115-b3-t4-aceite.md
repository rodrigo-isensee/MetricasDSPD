# B3 do 115: `situacaoFila` obrigatório no T4, aceite na v1 (A1 a A4)

Pedido 115, etapa E2.16 (`software-architect`). Este é o documento que `docs/contratos/politica-de-mudanca.md` §2 pede em "Forma da decisão", feito no molde do L13 do pedido 113 (`docs/architecture/113-k592-l13-o22-aceite.md`, worktree `k592-l13`). Só desenho. O código é o do `node-backend` na branch `fix/115-b3-t4-fila` (head `8be75ab8`, mais a volta E2.15).

Li com Read e Grep, sem shell (não rodei `forge-check` nem git):
- da política, §1, §2 (tabela, condições A1 a A4, "A4 enquanto a ADR 0034 é proposta", "Forma da decisão", "Prefira o molde aditivo"), "Como o gate funciona" e §5;
- a ADR 0036 (D1, D5, critério de reversão) e a linha `Estado: proposta` da ADR 0034;
- `tools/docs-contratos/src/fotografias.ts` (`classificar`, `classificarCampos:180-214`, `avaliarFotografias:247-286`);
- `packages/contratos/src/schemas.ts:493-535` e `comum.ts:415-436`;
- `docs/contratos/snapshots/resultados/T4.json` e `aceitas.json`;
- `packages/metricas/src/businessmap/t4.ts:60-84`;
- `packages/contratos/package.json:3`, `packages/mock/package.json:3` e `web/package.json:24`;
- no monorepo, `web/src/data/http/HttpFonteMetricas.ts:103-107` e `web/src/features/tatico/components/CartaoT4.tsx`;
- no front separado, a worktree `front-k548-6a`, só leitura: `web/package.json:25`, `web/src/data/http/HttpFonteMetricas.ts:97-109` e `CartaoT4.tsx`. Não confirmei por git que a ponta dela é a `develop` do front;
- o review `docs/reviews/115-b3-t4-fila.md`, o desenho `115-consertos-calculo.md` (§4 Ordem, B3, F1a, F0 e F1c, no repositório do Jarvis) e, do Histórico do pedido 115, as linhas de 10:09, 11:25 e 11:29.

**Conferência com as regras invioláveis: conforme.** O T4 usa só o BusinessMap e não traz nenhuma pessoa. O estado da fila sai da mesma janela e das mesmas somas que o T4 já usa (`t4.ts:67-72`). A mudança de critério tem a sua versão T2.6 (`criterio-2026-11-26-t4-situacao-da-fila`).

**Afrouxa regra? Não.** O aceite na v1 é a saída que a linha "Campo obrigatório novo na resposta" do §2 já permite em objeto aberto. Nenhum texto de `docs/regras/`, nenhum item de `tests/config.json` e nenhum controle muda.

**Mecanismo novo: nenhum.**

**Gatilhos de segurança: nenhum.** Não há gatilho de segurança porque o campo é um enum de três valores derivado de contagens já publicadas e nenhum campo de pessoa entra.

## 1. A mudança e a classificação

- No valor `ok` do T4, `classes[].estatistica.valor` (`schemas.ts:507-519`), entra o campo **obrigatório** `situacaoFila: z.enum(['cresce', 'estavel', 'diminui'])` (`schemas.ts:517`).
- `filaCresce` fica e passa a valer `situacaoFila === 'cresce'` (`schemas.ts:514-515`). Na igualdade, o seu valor muda de `true` para `false`, e `semanasParaZerar` passa a `null` (`t4.ts:84`). Isso é critério de cálculo (§4 da política, T2.6), não forma de contrato.
- Esse objeto é aberto. É `z.object` sem `.strict()` (`schemas.ts:507`), dentro do `estatisticaSchema` (`comum.ts:415-436`, também `z.object`), e a fotografia `T4.json` não tem `"x-fechado"` em lugar nenhum (Grep sem resultado).
- Linha da tabela do §2: **"Campo obrigatório novo na resposta"**. A classe é incompatível, e o aceite na v1 é permitido "A1 a A4, só em objeto aberto" (`politica-de-mudanca.md:25`). O objeto é aberto, então a linha permite.
- ADR 0036 D1: o ramo `campoNovoEmFechado` (`fotografias.ts:208`) não atua, porque a fotografia antiga do objeto não tem a marca. A incompatibilidade vem só de "campo novo obrigatório" (`fotografias.ts:207`).

**Correção do registro do time (Histórico, 11:29).** O Histórico diz que o `docs:fotografar` recusou o campo opcional porque "opcional em objeto fechado também é incompatível". Para o T4 essa explicação não serve, porque o objeto não é fechado. A causa provável da recusa é outra. No head, a fotografia já tinha sido regravada com o campo obrigatório (`T4.json:242-261`, com `situacaoFila` em `required`, gravada no E2.5 com o aceite transitório). Comparado com ela, tornar o campo opcional cai em "campo obrigatório virou opcional" (`fotografias.ts:198-199`), que é incompatível. Contra a fotografia da `develop`, que não tem o campo, um `situacaoFila` opcional seria "campo novo opcional" (`fotografias.ts:212`) e, portanto, compatível.

**Por que aceite e não o molde aditivo.** A política diz "Prefira o molde aditivo" quando a mesma necessidade cabe num campo opcional. Aqui a necessidade cabe só em parte. O servidor sempre emite o campo, e um tipo opcional obrigaria o F1c e todo consumidor a tratar um "ausente" que nunca acontece. O próprio §2 trata o obrigatório que sempre vai na resposta como "semanticamente compatível" (linha "Campo opcional que passa a obrigatório na resposta", `politica-de-mudanca.md:30`). Como A1 a A4 valem (abaixo), o obrigatório é o desenho certo e o aceite custa uma linha de uso único. Se o `tech-lead` preferir o molde aditivo, ele também passa no gate. Basta voltar a fotografia `T4.json` à da `develop` antes de mudar o schema. A escolha fica registrada no §5.

## 2. Prova de A1 a A4

**A1. Toda resposta do servidor novo é válida pelo schema publicado da versão anterior (0.6.0).**
- No 0.6.0, o valor do T4 é o mesmo `z.object` aberto, sem `situacaoFila`. O Zod em modo `strip` descarta a chave desconhecida, e o resto da resposta tem a mesma forma de antes: `semanasParaZerar` já era `number | null` e `filaCresce` já era `boolean`. Isso vale pelo schema estrito 0.6.0 e também pela forma de leitura (ADR 0036 D3). A1 não depende do K548-6a nem de guarda no servidor, porque o objeto não é fechado.
- Front separado: o pin é `@metricas-dspd/contratos` `0.6.0` (`front-k548-6a/web/package.json:25`), e o `obter` valida com `SCHEMAS_RESULTADO_LEITURA[id]` (`front-k548-6a/web/src/data/http/HttpFonteMetricas.ts:98-108`). Com o back novo, a chave é descartada antes da tela.
- `web` do monorepo: lê o pacote por `workspace:*` (`web/package.json:24`) e valida com o schema que já tem o campo (`web/src/data/http/HttpFonteMetricas.ts:103-107`). Não há janela de versões.
- e2e e paridade do front sobem a API com a etiqueta do pin (ADR 0034 item 8), a 0.6.0, que não emite a chave.
- O review E2.13 conferiu o mesmo resultado na seção "Contrato".

**A2. Os consumidores são conhecidos.** São só o `web` do monorepo e o front separado, e os dois validam com `@metricas-dspd/contratos`. Busquei consumidor externo em `docs/api/` com Grep por "consumidor" e "externo": não há nenhum consumidor HTTP fora desses dois.
- As ocorrências são `metricas.md:192`, `:334`, `:409` e `:595` (o próprio painel ou contratos sem consumidor além dele).
- `metricas.md:339` é a carga da pesquisa, um script externo que escreve e não lê a API.
- `fontes.md:83` é o consumidor interno do evento do webhook, não da API.
- São as mesmas linhas que o L13 registrou (a antiga `:594` agora é `:595`).

**A3. Nenhum consumidor depende de valor recusado ou removido.** Nada é removido nem recusado, e nenhum consumidor lê `situacaoFila`. O Grep em `web/src` dos dois repositórios só acha `filaCresce` e `semanasParaZerar`:
- monorepo: `web/src/features/tatico/components/CartaoT4.tsx:29` (leitura) e `:76-80` (coluna "Semanas para zerar");
- front separado: `front-k548-6a/web/src/features/tatico/components/CartaoT4.tsx:29` e `:76-80`.

O que muda no front 0.6.0 é efeito do critério novo, não do contrato. Com a fila estável, a coluna mostra "—" (`:78-79`, `semanasParaZerar === null`), mas a leitura escreve "Semanas para zerar a fila: 0." (`:29`, `semanasParaZerar ?? 0`), o que dá a entender que a fila já zerou. É o achado A3 do review. Ele não derruba a condição, porque nenhum valor some e a tela não quebra, mas o texto está errado e por isso entra na ordem como trava da release (§2, A4, passo 4).

**A4. A ordem da ADR 0034, mostrada no caso.** A ADR 0034 está `proposta`, então a prova é a deste caso:
1. **Back antes do front.** O B3 sobe à `develop` e à homologação com o front ainda em 0.6.0, o que A1 permite. O front só fixa a versão nova no **F0** (`115-consertos-calculo.md` §4 Ordem, passo 5), depois que B1a e B3 estão mesclados e publicados e a API dessa versão está no ambiente.
2. **Minor, nunca patch.** `contratos` e `mock` vão a `0.7.0` (`packages/contratos/package.json:3`, `packages/mock/package.json:3`). O T12 também leva os pacotes a 0.7.0, e o B3 entra na mesma 0.7.0, que ainda não foi publicada. O changelog do B3 deixou de dizer que os leva a 0.7.0 (achado A2 do review, feito no E2.15). Se a 0.7.0 já estiver publicada quando o B3 entrar, ele vai na 0.8.0, nunca em versão já publicada.
3. **O front lê `situacaoFila` só depois do F0**, no **F1c** (`115-consertos-calculo.md` §4, F1c), com o pin novo.
4. **Trava da release para a `main` (A3 do review).** O PR de release que leva o B3 à `main` precisa levar também uma destas duas correções, já validada em `homolog`:
   - (a) o **F1a** trata `semanasParaZerar === null` na leitura do `CartaoT4.tsx:29`, sem escrever "0". O campo já existe no 0.6.0, então isso cabe no F1a, que é "sem contrato novo". O brief do F1a ganha esse item, e o teste é: com `filaCresce: false` e `semanasParaZerar: null`, a leitura não escreve "Semanas para zerar a fila: 0.";
   - (b) o **F1c** (que vem depois do F0) entra na mesma release.

   Recomendo a (a), porque não depende do F0 e fecha o defeito também para o front fixado em 0.6.0. Sem uma das duas, o B3 não vai à `main`.

## 3. Entrada em `aceitas.json` (uso único)

O aceite já foi exercido na branch. O E2.5 gravou a entrada transitória, rodou `docs:fotografar` e a removeu, então no head `aceitas.json` é `{"aceitas": []}` e `T4.json` já tem o campo. Este documento dá a forma que faltava: a aprovação prévia pelo passo 3 do fluxo da política. A entrada de referência é esta:

```json
{
  "aceitas": [
    {
      "contrato": "resultados/T4",
      "mudanca": "a79694d0ddaf032fc03db9e594ca99eef1c8cda7b62d65763518557f0b4c1f2f",
      "motivo": "T4: campo obrigatório situacaoFila (cresce, estavel, diminui) no valor de classes[].estatistica, objeto aberto (sem x-fechado), K-657 D1; aceite na v1 com A1 a A4 em docs/architecture/115-b3-t4-aceite.md: o 0.6.0 descarta a chave, front lê no F1c depois do F0",
      "data": "<AAAA-MM-DD do dia da gravação>"
    }
  ]
}
```

- `mudanca` é o sha256 do par formado pela fotografia da `develop` e pelo schema novo (`fotografias.ts:236-240`). Copie da mensagem do `docs:check`, nunca calcule à mão. O `node-backend` obtém o valor refazendo o ciclo: volta a fotografia do T4 à da `develop` (e2216dd4), roda `pnpm run docs:check` e copia o hash de `resultados/T4`. Valor obtido assim em 2026-11-26: `a79694d0ddaf032fc03db9e594ca99eef1c8cda7b62d65763518557f0b4c1f2f`.
- Se o `docs:check` listar, para `resultados/T4`, outra diferença além de `situacaoFila` como "campo novo obrigatório" nas duas variantes do valor (por exemplo, `semanasParaZerar` ou `filaCresce` mudados), pare. O aceite não cobre isso e o caso volta a este documento.
- `contrato` e `motivo` são os textos acima, exatos. No fim do PR, `aceitas.json` fica `{"aceitas": []}` (`fotografias.ts:280-284`).
- Descrição do PR para a `develop`: `contrato: incompatível para o gate (aceite na v1, docs/architecture/115-b3-t4-aceite.md)`, com o hash e o motivo acima no corpo, porque a entrada não sobrevive ao squash.
- Este documento entra na branch `fix/115-b3-t4-fila` no mesmo PR do schema.

## 4. Critério de reversão

O aceite vira `/api/v2` (ou o B3 sai da release até a condição voltar) se qualquer um destes fatos for observado antes do merge na `main`:
- `T4.json` ganha `"x-fechado": true` no objeto do valor, ou no caminho até ele, antes de o B3 chegar à `main`. Isso pode acontecer, por exemplo, com um K548 que feche o T4. Aí a linha do §2 deixa de permitir o aceite e a A1 precisa da guarda "o servidor não emite a chave";
- o front publicado passa a validar o T4 com um schema que recusa chave desconhecida (objeto fechado) estando ainda num pin anterior ao 0.7.0;
- a busca por consumidor em `docs/api/` deixa de voltar vazia (A2);
- o `docs:check` acusa, para `resultados/T4`, diferença além de `situacaoFila` obrigatório.

## 5. Aprovação

- `software-architect`: aprovado neste documento (2026-11-26). Recomendo o obrigatório com aceite (§1).
- `tech-lead`: aprova aqui ou no review da volta do B3 (§5 da política). Divergência entre os dois leva ao `/api/v2`. A alternativa "molde aditivo" (opcional contra a fotografia da `develop`, sem aceite) também é válida pela política. Se o `tech-lead` a escolher, este documento deixa de ser necessário e o F1c trata a ausência.

## Critério de parada

- bloqueia: resposta do T4 com `situacaoFila` que um consumidor publicado recusa, PR do B3 com `aceitas.json` não vazio no fim, ou o B3 na `main` com o front escrevendo "Semanas para zerar a fila: 0." com a fila estável
- forma · `T4.json` com `"x-fechado"` no caminho do valor, ou `docs:check` com outra diferença no T4 além de `situacaoFila` obrigatório · oráculo: Grep `x-fechado` em `docs/contratos/snapshots/resultados/T4.json` vazio, e `pnpm run docs:check` rc=0 com `{"aceitas": []}` no head
- consumidor · resposta do back 0.7.0 recusada pelo schema 0.6.0 · oráculo: no front separado com pin 0.6.0, o vitest do `HttpFonteMetricas` com uma resposta do T4 que traz `situacaoFila` passa e a chave some do resultado (ou o e2e do painel Tático contra a API do B3)
- texto · leitura do T4 com fila estável escrevendo "Semanas para zerar a fila: 0." · oráculo: teste do F1a (ou do F1c) com `filaCresce: false` e `semanasParaZerar: null`, citado no PR de release `homolog` → `main`
- gatilho · oráculo: review do `tech-lead` e parecer do QA em `docs/qa/`
