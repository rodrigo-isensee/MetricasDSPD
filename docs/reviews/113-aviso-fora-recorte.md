---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-aviso-fora-recorte
commit: 22ac8c75085e64600c64cce52b01cb9e30dfd09c
parecer: aprovado
revisor: tech-lead
data: 2026-11-24
---

# Code review: K-598 L1, aviso dos chamados de incidente fora do recorte (E15.14)

## Revalidação no head 22ac8c75 (E15.22, depois do merge da develop)

**Veredito mantido: aprovado.** Delta lido: `forge-check parecer delta docs/reviews/113-aviso-fora-recorte.md`, intervalo `2b002d36..22ac8c75`, sem o que veio da develop. São três commits: 4f91e41a (volta do QA), a1ed1895 (merge de `origin/develop` em ae613c48) e 22ac8c75 (critério da Q4 v2 e testes).

- **Merge sem resolução própria.** `git show --cc a1ed1895` não mostra nenhum trecho, então o merge não alterou código além do que cada lado já trazia. O `git diff ae613c48..22ac8c75`, fora `docs/`, lista só os arquivos do K-598 que já revisei, mais os dois pontos abaixo. O `openapi.json` e o `contratos.test.ts` que o delta mostra vêm da develop.
- **Produção que mudou depois do review:** (1) `coletor.ts:109`, só o espaço em "origem, com", que fecha o A3; (2) `criterios-acelerato.ts:115-125`, a entrada nova `113:q4-fora-recorte-incidente-v2`. Não há outra mudança de produção.
- **A entrada segue o molde.** Tem `referencia`, `descricao`, `motivo` com as decisões 8a e 25b, e `codigo` com os três hashes. Só o `sql_sha256` muda em relação à D1a (`1c6b8c32…` vira `5153a0f1…`); `colunas_sha256` e `campos_sha256` continuam iguais, como o motivo diz. A entrada foi só acrescentada, e a D1a continua gravada.
- **`metricas: []` é aceitável para a marca T2.6.** A Q4 alimenta só o aviso de chamados fora do recorte. Esse aviso não é métrica e não aparece em gráfico, então não existe série para marcar. A marca fica em `ref_versao_criterio` com data, e isso registra a mudança de critério. Há precedente: `069:L9-b-campos-etapa` (`criterios-acelerato.ts:36`) também mudou o SQL sem métrica. O laço de `registrarCriteriosAcelerato` (`:149`) não grava nenhuma linha em `ref_versao_criterio_metrica` quando a lista está vazia, e o teste CT-49 confere isso (nenhuma linha para o id 17).
- **Testes.** `criterios-acelerato.test.ts` agora tem 17 entradas e confere que a Q4 v2 é a última com `codigo`, com `metricas` vazio. O dublê de `fontes.test.ts` responde `[]` para `fora_recorte_incidente`. Nos 7 `.pg`, a semente e os asserts trocaram `fora_organizacoes_recorte` pela entidade nova. O commit 4f91e41a acrescentou o teste do ramo sem prefixo de incidente (`listas-vazias`), que fecha o A1, e o teste do escape do prefixo.
- **Rodado agora:** `vitest run --maxWorkers=2` em `criterios-acelerato` e `fontes` deu 2 arquivos e 20 testes verdes. Os `.pg` não rodei; cito os 10 arquivos e 45 testes verdes do assistente, e o CI do PR confirma.
- **Mutante** numa cópia por `git archive` em `mktemp -d` (já apagada). M8: o `sql_sha256` da entrada nova voltou ao valor da D1a, e o teste "hash atual de SQL, colunas e campos é igual ao da última entrada com codigo" falhou (1 falha em 10). O mutante morreu, então o hash é o do código atual.
- **Achados anteriores:** A1 e A3 fechados. A2 e A4 seguem como recomendados, para cartão depois do merge. Nenhum achado novo.
- **Nota operacional mantida.** O `sql_sha256` muda, então a primeira coleta depois do deploy pede `pnpm coleta ac --reconhecer-mudanca`. O PR precisa repetir essa nota.

## Review original (head 2b002d36)

**Veredito: aprovado.** Revisei o diff `ce224f15..2b002d36`, com 1 commit (2b002d36) e 24 arquivos, 397 linhas a mais e 117 a menos. Sem os testes e a documentação, o código tem cerca de 100 linhas, abaixo do teto H1, e trata de um comportamento só: o aviso. Usei como referência o desenho `docs/architecture/113-aviso-e-sem-tipo.md` (worktree `k598-k599`) e a decisão 25b do dono (2026-11-23 21:23).

## Conferência com o brief e o desenho

| Ponto                                                   | Situação                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q4 versão 2, só categoria de incidente                  | **Conforme.** `sql.ts:83-87` acrescenta `AND (<prefixos>)`. `expandir` (`sql.ts:126`) gera um `BINARY categoria LIKE CONCAT(?, '%')` por prefixo, ligados por OR. O prefixo vai só por placeholder, e `prefixoParaLike` (`sql.ts:91`) escapa `\`, `%` e `_`. O `BINARY` respeita a caixa, como o `startsWith` da projeção (`naturezaDaCategoria`). Por isso a Q4 e a projeção usam a mesma regra de prefixo.                                                               |
| Prefixos vindos de `natureza_prefixo`                   | **Conforme.** `prefixosDeIncidente` (`coletor.ts:101-106`) reaproveita `carregarNaturezaPorPrefixo` da projeção e fica só com o rótulo `incidente`. Os prefixos só são lidos quando a coleta mede, ou seja, na primeira carga e na releitura (`coletor.ts:243-244`).                                                                                                                                                                                                       |
| Nunca sobrescreve histórico                             | **Conforme.** A entidade nova é `fora_recorte_incidente` (`coletor.ts:318`). O diff não tem nenhum UPDATE nem DELETE. As linhas antigas `fora_organizacoes_recorte` ficam na base e não são lidas (`repositorio.ts:92`). O teste pg (`coletas.pg.test.ts`) grava uma linha antiga com 628 e confere que ela não aparece no aviso.                                                                                                                                          |
| Acelerato sem mistura com BusinessMap                   | **Conforme.** `lerForaDoRecorte` (`repositorio.ts:100`) devolve `null` para o BusinessMap sem consultar nada, e só lê o esquema do Acelerato. O teste T-F2 confere que, no BusinessMap, a consulta nem é feita.                                                                                                                                                                                                                                                            |
| Só contagem                                             | **Conforme.** O contrato `foraDoRecorteSchema` (`packages/contratos/src/coletas.ts`) é `.strict()` e tem só `chamados` (inteiro >= 0) e `medidoEm`. O T-F3 recusa campo extra. O T-F4 confere que a resposta não tem organização, equipe nem pessoa. A consulta não lê nenhuma coluna de pessoa.                                                                                                                                                                           |
| `foraDoRecorte` no estado de coleta e no `estadoColeta` | **Conforme.** Vale a última medição de uma coleta com sucesso, seja incremental ou varredura (`repositorio.ts:104`), ordenada por `finalizado_em` e `coleta_id`. Coleta com falha não conta, e uma incremental que não mediu não apaga a medição anterior (teste pg). Uma medição de 0 sai como 0, e não como `null` (T-F1).                                                                                                                                               |
| Texto do alerta                                         | **Conforme.** `server/src/entradas/coleta.ts:39` agora diz "chamado(s) com categoria de incidente", cita as decisões 8a e 25b e diz que a publicação não é bloqueada.                                                                                                                                                                                                                                                                                                      |
| Nota operacional do `sql_sha256`                        | **Conforme e necessária.** A Q4 está em `CONSULTAS` (`sql.ts:100`), que entra no `textoVersionado` e, por ele, no `sql_sha256` comparado em `controle.ts:23`. A primeira coleta da produção depois do deploy vai ser recusada com `parametros-mudaram` até alguém rodar `pnpm coleta ac --reconhecer-mudanca`. A nota está em `docs/architecture/fontes/acelerato-listas.md` (§ da contagem `fora_organizacoes_recorte`). O PR e a homologação precisam repetir essa nota. |
| A1 do desenho (`agregarContagens` infla o "lidos")      | Fica como cartão à parte, como o brief manda. A entidade nova também é somada no "lidos", do mesmo jeito que a antiga. Isso não piora nada e não dá para resolver neste item.                                                                                                                                                                                                                                                                                              |

## Escopo além do brief do autor (8 arquivos)

**Justificado.** `foraDoRecorte` entra no `estadoColetaSchema` como campo obrigatório e anulável. Por isso, todo produtor e toda fixture de `EstadoColeta` precisam ter o campo, senão o tipo ou o `.strict()` quebram:

- `packages/metricas/src/core/coleta.ts`: `montarEstadoColeta` monta o estado tanto no server quanto no mock e só ganhou o parâmetro. Não tem cálculo novo.
- `packages/mock/src/coletas.ts`, `index.ts` e `coletas.test.ts`: o mock dá o aviso só para o Acelerato, com um valor fictício (37), e `null` para o BusinessMap e para o caso sem coleta ok. Sem isso, a paridade entre o mock e a API quebraria.
- `web/src/data/mock/nucleoMock.ts` e `nucleoMock.paridade.test.ts`: o núcleo do mock passa o aviso, e a paridade confere esse valor.
- `web/src/features/coleta/origem.test.tsx` e `web/src/features/exportar/modelo.test.ts`: só ganharam `foraDoRecorte: null` nas fixtures.

Não entrou nenhum componente de tela. A exibição do aviso é outro item.

## Ferramentas, testes e mutantes

- O brief pede rodar só com a carga de 1 minuto abaixo de 4. **Não cumpri isso nas duas rodadas.** A medida foi 4,71 antes da primeira e 5,02 antes dos mutantes. As duas usaram `--maxWorkers=2` e levaram menos de 1 minuto cada.
- Na worktree, `vitest run --maxWorkers=2` em `acelerato-coletor`, `acelerato-estatico`, `coletas` e `coletas.pg` deu 66 testes verdes e 2 pulados. Os pulados são o teste pg, porque não há PostgreSQL local, e ficam com o CI.
- Mutantes numa cópia por `git archive` em `mktemp -d` (`/tmp/claude-1000/tmp.J6KCvKHjwF`), rodando os mesmos 3 arquivos sem o pg:
  - M1: sem a guarda `prefixos.length === 0` (`coletor.ts:105`) → **vivo** (A1).
  - M2: o filtro `n === 'incidente'` vira `true` → morto.
  - M3: sem a guarda de domínio em `lerForaDoRecorte` (`repositorio.ts:100`) → morto.
  - M4: sem `c.status = 'sucesso'` → morto, mas só pela asserção do texto da consulta. A prova de comportamento é o teste pg, que roda no CI.
  - M5: `prefixoParaLike` sem escape → morto.
  - M6: sem o `BINARY` → morto, também pelo texto.
  - M7: grava a entidade antiga → morto.
- Não rodei a suíte inteira, o `pronto` nem o web, pela restrição de carga do brief. Eles ficam com o CI do PR.

## Achados

- A1 (recomendado) server/src/modulos/acelerato/coletor.ts:105 · A guarda sem prefixo de incidente não tem teste do ramo de falha (M1 vivo). Sem ela, o `expandir` recusa com `RangeError` depois de abrir a conexão. Sugestão: um teste só com prefixo de requisição, esperando `listas-vazias` e nenhuma conexão.
- A2 (recomendado) server/src/modulos/acelerato/coletor.ts:318 · A entidade `'fora_recorte_incidente'` está escrita como literal no coletor e também como `ENTIDADE_FORA_DO_RECORTE` em `operacao/repositorio.ts:92`, que é quem lê. Sugestão: uma constante só, importada pelos dois lados.
- A3 (recomendado) server/src/modulos/acelerato/coletor.ts:109 · Falta o espaço em "origem,com", um erro de digitação que o diff introduziu.
- A4 (recomendado) packages/metricas/src/core/coleta.ts:25 · Com o padrão `= null`, quem chama e esquece o argumento manda `null` sem nenhum aviso. Sugestão: tirar o padrão, porque os dois chamadores atuais já passam o valor.

## Observação ao Jarvis (não é achado)

A decisão 25b gravada diz "só os chamados com categoria de incidente (SSSC-I)", e é isso que o código conta: os prefixos `SSSC-I-` e `SSSC-I ` de `natureza_prefixo`. A fala do dono termina com "tudo que tiver incidente". Se ele quis incluir também categorias como `SSSC-DEV-INCIDENTE-*` ou prefixos de incidente de outras áreas, o número muda. Não decidi isso por inferência. Se houver dúvida, é uma pergunta ao dono.
