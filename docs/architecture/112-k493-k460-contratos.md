# K-493 e K-460: duas mudanças de contrato para a próxima versão dos pacotes

Pedido 112, etapa E1.69 (`software-architect`). Desenho sem código. Li, na worktree `k493-k460-desenho` (branch `docs/112-k493-k460-desenho`, a partir da `develop`):

- `packages/contratos/src/schemas.ts`: `nivelVG`, `resultadoVisaoGeral.semDadoReal` (linhas 870-925) e `resultadoS12` (1379-1410);
- `packages/metricas/src/visaoGeral.ts`, inteiro;
- `packages/metricas/src/acelerato/s12.ts` e `o17.ts`;
- `server/src/modulos/metricas/mapa.ts:215` e `server/src/modulos/acelerato/normalizador.ts:36-41, 189-195`;
- `web/src/features/visao-geral/VisaoGeralPage.tsx`;
- ADR 0007 (contratos e compatibilidade) e ADR 0034 (versão única dos pacotes);
- as linhas do quadro do K-493, do K-460 e do K-485;
- as linhas do histórico do pedido 112 sobre o K-480 no front (E2.40, E2.50).

Não li o repositório do front. O que digo dele vem do histórico: o commit `fc69c44` mostra o selo "Dentro da meta, sem Primeiro atendimento e restauração". Não rodei nada.

**Conferência com as regras invioláveis: conforme.**

- Nenhuma das duas mudanças mistura BusinessMap e Acelerato. O K-493 só lê o bloco Sustentação, que vem do Acelerato. O K-460 só mexe no S12 e no O17, os dois do Acelerato.
- Nenhum número publicado muda e nenhuma estatística passa a sair abaixo de 20 itens.
- Nenhuma regra de negócio é inferida. Onde a escolha toca o que a pessoa vê ou o que entra na conta, o texto diz isso e diz de quem é a decisão.

**Afrouxa regra? Não.** Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle muda.

**Mecanismo novo?** O K-493 recomendado não cria nenhum. O K-460 cria campos novos no resultado do S12, justificados no §2.4.

**Gatilhos de segurança: sem gatilho de segurança.** Não há autenticação, dado de pessoa, banco (nada de migração, GRANT ou coluna nova), CI, Docker nem dependência nova. `categoria_sistema` é o nome de uma categoria do Acelerato, não um dado de pessoa.

---

## 1. K-493: o status do nível Sustentação quando o S1 fica fora

### 1.1 O que acontece hoje

- **Na API:** com `escala_p` não projetada, `calcularVisaoGeral` recebe `s1SemEscala` (`visaoGeral.ts:59-61`). Daí:
  - o S1 sai dos `indicadores` da Sustentação (`visaoGeral.ts:304-316`);
  - o alerta `S1_MEDIANA_ACIMA_ALVO` não é emitido (`visaoGeral.ts:282`);
  - entra um item `{ parte: 'S1', motivo }` em `semDadoReal`.
- **O status do nível:** é `statusNivel(sustentacao)` (`visaoGeral.ts:33-38`), calculado só sobre os indicadores presentes, que passam a ser S2 e S2_P1. Por isso pode sair `dentro` com o S1 fora.
- **A API já diz que o S1 ficou fora**, por dois caminhos:
  - o S1 não aparece em `niveis[sustentacao].indicadores`;
  - `semDadoReal` traz `parte: 'S1'` com o motivo.

  O que ela não diz é que o `status` foi calculado sem o S1. Isso é verdade para todo nível (o status sempre é calculado sobre os `indicadores` daquele nível), mas não está escrito no contrato.

- **No front separado (fc69c44):** o selo vira "Dentro da meta, sem Primeiro atendimento e restauração". Para isso, o front cruza `semDadoReal` com o nível e sabe, por conta própria, que o S1 pertence à Sustentação.
- **No web do back (`VisaoGeralPage.tsx:73, 383-403`):** o selo diz "Dentro da meta" sem qualificação. Logo abaixo aparece o quadro tracejado `sem-dado-S1`, com o motivo. As duas interfaces divergem no texto do selo.

### 1.2 Opções

| Opção                                                     | O que muda no contrato                                                                                                                                                                                                                                                            | Front                                                                                       | Web do back                                                       | Quebra?                                                                                                                                                                                                                                                  | Custo                                                                                                     | Risco                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Status próprio** (por exemplo `dentro-parcial`)      | `nivelVG.status` ganha um valor                                                                                                                                                                                                                                                   | Mapeia o valor novo                                                                         | Mapeia o valor novo (`ROTULO_STATUS` é `Record`, o tsc obriga)    | **Sim.** Um front com o schema antigo recusa o valor novo no `safeParse` (`HttpFonteMetricas.ts:88`) e o cartão inteiro da Visão geral vai a erro. Pela ADR 0007, valor novo em enum de resposta é mudança incompatível (`/api/v2` ou troca coordenada). | Médio                                                                                                     | Alto. O mesmo valor teria que existir para cada combinação futura (atenção parcial, insuficiente parcial...). Isso também muda a regra do status, que hoje é calculado sobre o que entrou. Ver §1.4.                                                                             |
| **B. Campo novo no nível** (`foraDaConta?: MetricaId[]`)  | `nivelVG` ganha um campo **opcional**, presente só quando alguma métrica do nível ficou fora                                                                                                                                                                                      | Lê o campo em vez de cruzar com `semDadoReal`. Não precisa mais saber que S1 é Sustentação. | Pode usar o campo para qualificar o selo como o front             | **Não.** Pela ADR 0007, campo novo opcional é aditivo, e o `strip` do zod no front antigo o descarta.                                                                                                                                                    | Baixo. Uma linha no cálculo, o schema, os snapshots de contrato e o OpenAPI.                              | Baixo. Repete uma informação que já está em `semDadoReal`, e as duas podem divergir. Um teste de igualdade fecha isso.                                                                                                                                                           |
| **C. Lista do que ficou fora** (já existe: `semDadoReal`) | Nada no formato. O `status` do nível e `semDadoReal` ganham um JSDoc com a invariante: "o status do nível é calculado só sobre `indicadores`; métrica do nível que ficou fora aparece em `semDadoReal` com `parte` igual ao id dela". Entra um teste da invariante no `metricas`. | Nada. O fc69c44 já faz isso e passou por review, QA e UX (E2.51 a E2.53).                   | Opcional: alinhar o texto do selo com o do front (decisão de UX). | **Não.**                                                                                                                                                                                                                                                 | Mínimo. JSDoc, um teste e a regeneração de `docs/contratos` e do OpenAPI, se o gerador levar a descrição. | O front conhece a regra "S1 é da Sustentação". Ela é estável, porque está no catálogo e no prefixo S. O risco aparece quando uma segunda métrica de nível puder ficar fora: hoje o enum `parte` tem só o S1 como métrica, e acrescentar outra já é mudança incompatível do enum. |

### 1.3 Recomendação: C agora; B quando o critério de reversão disparar

**Por que o existente não basta?** Ele basta. A evidência de execução é o fc69c44 no front: o selo qualificado com o S1 sem dado e o caso "atenção" foram testados e aprovados nos deltas E2.51 (review), E2.52 (QA, com o mutante do caso atenção morto) e E2.53 (UX). A API já devolve tudo o que o front precisa. Criar um campo para repetir `semDadoReal` não se justifica pelo critério de mecanismo novo.

O que falta é só o contrato **dizer** a regra que o código já segue. Esse texto entra como JSDoc em `nivelVG.status` e em `semDadoReal`, com um teste em `packages/metricas` que trave a invariante:

- com o S1 omitido, o status do nível é igual a `statusNivel` aplicado aos indicadores sem o S1;
- o S1 está em `semDadoReal`.

**Critério de reversão (fato observável):** uma segunda métrica (não nível nem espera invisível) passa a poder ficar fora de um nível, ou seja, o enum `semDadoReal.parte` precisa ganhar outro id de métrica. Nesse momento, adota-se a opção B (`foraDaConta?: MetricaId[]`) em vez de aumentar o enum. B é aditiva e não exige mudança incompatível; aumentar o enum exige.

**Técnica ou produto?** A forma do contrato é **técnica**: o time decide (tech-lead). O texto do selo já foi decidido pela UX no K-480 (E2.33 diz que a redação é da UX, não do dono). Seria **produto**, e iria ao dono, mudar _qual_ status o nível mostra quando o S1 está fora, por exemplo passar a `insuficiente` em vez de `dentro`. Isso mudaria a regra do status decidida no 110 (E2.330, "S1 B do dono"), e nenhuma das opções recomendadas faz isso. A opção A chega perto dessa mudança, e esse é mais um motivo para não escolhê-la.

### 1.4 Impacto no web do back

O web do back mostra "Dentro da meta" puro e, abaixo, o quadro do S1 sem dado. Não está errado, porque a informação aparece na mesma tela, mas diverge do front. Se o web do back continuar sendo uma interface usada (e não só a base da paridade), abrir um cartão para o `react-frontend` alinhar o selo, depois de a UX confirmar que quer o mesmo texto. Isso não depende do contrato e não entra na 0.6.0.

---

## 2. K-460: `resultadoS12` aceita sistema vazio

### 2.1 De onde vem o vazio

- `dim_chamado.categoria_sistema` aceita nulo (`ddl.ts:103`), e o normalizador grava a categoria crua (`normalizador.ts:195`).
- O mapa da base troca nulo por `''` (`mapa.ts:215`, `categoria_sistema: l.categoria_sistema ?? ''`).
- `calcularS12` agrupa por `categoria_sistema` sem tratar o vazio (`s12.ts:38-41, 57-69`). O chamado sem sistema vira uma linha `{ sistema: '', n }` em `meses[].porSistema` e em `reincidencia`, com `proporcao` própria.
- O contrato aceita isso porque declara `sistema: z.string()` sem mínimo (`schemas.ts:1392, 1398`).
- **O O17 tem o mesmo problema:** o código é igual (`o17.ts:25-27`) e o contrato também (`schemas.ts:1169`).
- `selecionarAC` não filtra por natureza nem por categoria. Por isso o chamado sem categoria está hoje no `total` do mês e na `base` do S12.

**O que não se sabe pelo repositório:** se há chamados sem categoria na base real. A consulta, só leitura, fica para o QA ou para o dono rodar na homologação:

```sql
SELECT count(*) FILTER (WHERE categoria_sistema IS NULL OR categoria_sistema = '') AS sem_sistema, count(*) AS total
FROM dspd_ac.dim_chamado WHERE NOT excluido;
```

(Confirmar o nome do schema na base; aqui usei o padrão `dspd_ac`.) Se der 0, o K-460 é uma guarda preventiva e pode esperar a versão seguinte sem prejuízo.

### 2.2 Opções

| Opção                                                                                                                  | Contrato                                                                                                                                                                                                                                                             | Cálculo                                                                                                                  | O que a pessoa vê                                                                                | Quebra?                                                                                                                                                                                                                                                                                                                                  | Custo                                                                                                                                        | Risco                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A1. Marcador `null`** (`sistema: z.string().min(1).nullable()`)                                                      | Muda o tipo do campo                                                                                                                                                                                                                                                 | `''` vira `null`                                                                                                         | Uma linha "sem sistema" na lista, com rótulo do front                                            | **Sim.** Pela ADR 0007, mudar o tipo de campo declarado é mudança incompatível: o front antigo recusa `null`. O tipo TS passa a `string \| null`, o que quebra a compilação de quem lê.                                                                                                                                                  | Médio                                                                                                                                        | Alto para a ordem de publicação. Também deixa uma proporção de reincidência "do sem sistema" na lista, coisa que o precedente do S5 e do S6 não publica.    |
| **A2. Marcador em texto** (constante `SISTEMA_NAO_INFORMADO` exportada de `contratos`, e `sistema: z.string().min(1)`) | Tipo igual, mais uma constante                                                                                                                                                                                                                                       | `''` vira a constante                                                                                                    | Linha com o rótulo da constante                                                                  | Não, no fio                                                                                                                                                                                                                                                                                                                              | Baixo                                                                                                                                        | Valor mágico: um nome real de categoria pode coincidir, e nada no tipo obriga o front a tratar o marcador. A proporção da linha marcada continua publicada. |
| **B. `min(1)` com o grupo vazio contado à parte**                                                                      | `sistema: z.string().min(1)` nos três arrays (S12 `porSistema`, S12 `reincidencia`, O17 `porSistema`). Campos **opcionais** novos: `meses[].semSistema?: number`, `semSistemaJanela?: { chamados, informados, reincidentes }` no S12 e `semSistema?: number` no O17. | O chamado com `categoria_sistema === ''` sai dos arrays por sistema e entra na contagem à parte. Total e base não mudam. | Uma linha "Não informado" à parte, só com a contagem e sem proporção, como S5, S6 e O14 já fazem | **Não pela definição da ADR 0007.** O tipo continua `string` e os campos novos são opcionais. `min(1)` aperta o que o back devolve: um front novo contra uma API antiga com `''` recusaria o S12, mas a ordem da ADR 0034 (o back sobe antes, e o front só fixa a versão depois que a API dela está no ambiente) impede esse cruzamento. | Médio-baixo. Cálculo do S12 e do O17, schema, mock (os snapshots de DTO mudam só se o mock gerar `''`), front e web do back mostram a linha. | Baixo. Segue um padrão que o contrato já usa três vezes: `naoInformado` em S5 e S6 (`schemas.ts:769-775`) e `semCampo` em O14 (`schemas.ts:1116`).          |

### 2.3 Recomendação: B

**Por quê:**

- É a única opção sem quebra de tipo e sem valor mágico.
- Mantém o que já é contado: o chamado sem sistema segue no `total` e na `base`, e a soma das barras mais `semSistema` dá o `total`.
- Segue o padrão do contrato para "campo de origem vazio": contado à parte, nunca inferido, sem percentual.
- O `z.string().min(1)` passa a provar no contrato o que o K-460 pede.

**Nenhum número muda.** Os mesmos chamados ficam no mesmo total. A reincidência de cada sistema real tem o mesmo numerador e o mesmo denominador. A única coisa que muda é onde aparece o grupo sem sistema, que deixa de ser uma barra com rótulo vazio e passa a ser uma contagem à parte. Por isso **não é mudança de critério de cálculo** e não pede versão de critério (T2.6). A proporção de reincidência do grupo sem sistema deixa de ser publicada como linha. Se o tech-lead ler isso como mudança de critério, registra-se a versão com `afeta = ['S12', 'O17']`, sem outro efeito no desenho.

**Técnica ou produto?** A forma do contrato e do cálculo é **técnica**. O rótulo ("Não informado") e o lugar da linha são da **UX**, que segue o precedente do S5 e do S6 (decisão do dono, pedido 105 D2 P3). **Não há pergunta ao dono** enquanto o chamado sem sistema continuar contado no volume. Iria ao dono qualquer variante que **tire** o chamado sem sistema do total ou da base, ou que publique uma proporção para ele, porque isso muda o que entra na conta.

**Critério de reversão (fato observável):** a consulta do §2.1 dá 0 na homologação e o `ac:coleta` passa a recusar categoria nula na fronteira (contada no relatório da carga). Nesse caso, os campos `semSistema*` podem ficar sem uso e sair na próxima versão que quebrar o contrato. O `min(1)` fica.

### 2.4 Por que o existente não basta (campos novos)

- O contrato do S12 não tem onde pôr "chamado sem sistema" a não ser no próprio array, que é o defeito.
- `cobertura` mede o campo `reincidente`, não o sistema.
- `notas` são textos fixos, sem contagem.
- A evidência é o próprio código: `s12.ts:38-41` gera `sistema: ''` sempre que existe chamado com categoria nula, e o schema o aceita (`schemas.ts:1392`).
- Os campos seguem a forma que S5, S6 e O14 já usam. Não é um mecanismo novo de leitura no front, é uma linha a mais numa tabela que já existe.

---

## 3. As duas cabem na 0.6.0 junto com o K-485?

**Sim, e nenhuma das duas obriga a 0.6.0 a ser uma versão que quebra o contrato.**

- **K-493 (opção C):** só JSDoc e teste. Muda o conteúdo publicado de `contratos` (o comentário), mas não muda o fio. Cabe em qualquer versão.
- **K-460 (opção B):** os campos opcionais são aditivos. O `min(1)` não muda tipo e não remove campo, então pela ADR 0007 não é incompatível. Como aperta a validação, pede subir o _minor_ (0.x: 0.5.x para 0.6.0), não o _patch_. Isso combina com a 0.6.0 já cogitada no K-485.
- **Consequência para o K-468:** como a 0.6.0 não é uma versão que quebra o contrato, o `MOTIVO_AGUARDANDO_CAMPO` `@deprecated` **continua** exportado nela. A retirada segue para a primeira versão que quebrar.
- **Acoplamento:** o K-485 não deve esperar o K-460. Se a 0.6.0 for cortada antes de o K-460 entrar na `develop`, o K-460 vai na 0.7.0 sem perda, porque é guarda preventiva enquanto a consulta do §2.1 não mostrar caso real. O K-493 (C) é tão pequeno que entra em qualquer corte.
- **Ordem obrigatória da ADR 0034:**
  1. o back sobe com a 0.6.0;
  2. a API da 0.6.0 vai ao ambiente;
  3. só então o front fixa a 0.6.0 e passa a mostrar a linha "Não informado" do S12 e do O17.

  O front pode fixar a 0.6.0 sem mostrar a linha (o campo é opcional e o tipo não muda). Mostrá-la é um cartão de interface separado, que passa pela UX.

## 4. Divisão de tarefas

| Ordem | Agente                                                | Tarefa                                                                                                                                                                                                                                                                                                                          | Paralelo com |
| ----- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1     | `qa-engineer` ou dono                                 | Consulta do §2.1 na homologação (só leitura)                                                                                                                                                                                                                                                                                    | 2            |
| 2     | `node-backend`                                        | K-493 C: JSDoc em `nivelVG.status` e `semDadoReal`; teste da invariante em `packages/metricas`; regenerar `docs/contratos` e o OpenAPI se a descrição mudar                                                                                                                                                                     | 3            |
| 3     | `node-backend`                                        | K-460 B: `min(1)` nos três arrays; campos `semSistema*` opcionais; cálculo do S12 e do O17 (o vazio sai do array e entra na contagem); teste com chamado de categoria nula (o mutante "deixa `''` no array" tem que cair no schema); conferir se o mock gera `''` (hash da base inalterado; snapshots de DTO só mudam se gerar) | 2            |
| 4     | `tech-lead` / `qa-engineer`                           | Review e QA de 2 e 3                                                                                                                                                                                                                                                                                                            | —            |
| 5     | `tech-lead`                                           | K-485 com o que tiver entrado (0.6.0)                                                                                                                                                                                                                                                                                           | —            |
| 6     | `ux-designer` e depois `react-frontend` (front)       | Linha "Não informado" no S12 e no O17, depois da API 0.6.0 no ambiente                                                                                                                                                                                                                                                          | —            |
| 7     | `ux-designer` e depois `react-frontend` (web do back) | Cartão separado, opcional: alinhar o selo da Sustentação com o do front (§1.4)                                                                                                                                                                                                                                                  | 6            |

## 5. Decisões em aberto

- **Técnicas (do tech-lead):**
  - aceitar C no K-493 e B no K-460;
  - se a mudança do K-460 conta como critério novo (§2.3);
  - se o K-460 entra na 0.6.0 ou na seguinte (§3).
- **Do dono:** nenhuma pelo desenho recomendado. Passa a haver se alguém propuser mudar o status do nível com o S1 fora (§1.3) ou tirar o chamado sem sistema do volume (§2.3).
