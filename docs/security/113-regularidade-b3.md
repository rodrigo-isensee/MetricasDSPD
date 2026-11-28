---
tipo: revisao-seguranca
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-regularidade-b3
commit: a6ac0aadaf1d89483cd2aa5cacd62dfa8730de86
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-25
---
# Review de segurança: 113-como-ler-para-leigos, Regularidade do apontamento, lote B3 (E18.261, revalidado na E18.273)

Li `6e85bc67..5488d11b` (30 arquivos; o B3 é `80902547` e `5488d11b`, sobre o B2) contra o parecer do desenho `docs/security/113-regularidade-apontamento.md` (branch `docs/113-regularidade-apontamento`, commit `066f7967`, com o delta da 55b), os aceites do dono (`docs/security/aceites/113-como-ler-para-leigos.md`, 56a, e o complementar do L-13, `10e2fa6d`) e as decisões 50a, 55b e 57b. Na E18.273, revalidei o delta `5488d11b..a6ac0aad`. Não abri o `.env`, a lista do RH nem a lista privada de colaboradores, e não li nenhum nome.

Resultado: **aprovado, sem achado.** O código cumpre M-R1 a M-R6 e A2, A3, A5 (lado da rota) e A8. Não cria papel, GRANT, migração, tabela nem view. M-R7 é do B1, M-R8 e AB-R7 (navegador), AB-R9 e AB-R13 são do F1, e não entram aqui.

Gatilhos: dados pessoais (classificação diária por pessoa, 13 meses, terceiros incluídos), banco (perímetro do `dspd_api_apontamento`), rota nova da API.

## Revalidação (E18.273): delta `5488d11b..a6ac0aad`

Li só o delta (`forge-check parecer delta`, 6 arquivos, 76 linhas a mais e 2 a menos). As linhas `arquivo:linha` da rodada 1, mais abaixo, valem para o `5488d11b`, e o delta não as altera. Resultado: **continua aprovado, sem achado.**

- **Interruptor da R10-8 (A5, AB-R12).** `regularidadeLigada` (`server/src/entradas/interruptores.ts:2`) liga só com o texto exato `'1'`. A entrada da API usa essa função (`server/src/entradas/api.ts:19`), sem comparação própria.
  - Teste: `server/tests/apontamento-config.test.ts:228-243`. Ele cobre `'0'`, vazio, ausente, `true`, `sim`, `TRUE`, `' 1'`, `'1 '`, `'01'`, `'2'` e `on`, faz a prova ponta a ponta pela configuração e confere a fonte de `api.ts`.
  - A configuração continua `z.enum(['0','1']).default('0')` (`server/src/plataforma/config.ts:65`), então a falha é fechada nas duas camadas.
- **Disponibilidade (registro, sem afrouxar).** Com um valor inválido em `REGULARIDADE_APONTAMENTO`, a API inteira recusa a partida, e não só a rota. Esse é o comportamento já previsto no A5. Um erro de digitação no ambiente derruba a API até ser corrigido, mas não expõe dado, e quem consegue mexer no ambiente já controla a API. Por proporcionalidade, isso fica registrado como efeito e não vira achado. O D1 (`devops-engineer`) precisa considerar esse efeito quando fixar `"0"` na produção.
- **Contrato mais estrito (A4).** `respostaRegularidadeSchema` (`packages/contratos/src/regularidade.ts:111-123`) agora exige três coisas:
  - a janela fecha 13 meses civis seguidos, de `de` a `ate`;
  - os meses de cada pessoa seguem essa sequência;
  - só o último mês pode estar `em-andamento`.

  O schema é o serializador da resposta 200 (`server/src/modulos/apontamento/rotas.ts:110`). Se a saída divergir, a resposta vira 500 pelo tratador genérico: a falha é fechada e não sai dado. As mensagens novas trazem só o caminho e um texto fixo, sem valor. O teste está em `packages/contratos/src/regularidade.test.ts:100-123`. O delta não toca SQL, GRANT, migração, log nem cabeçalho. O teste de `server/tests/apontamento-rota.test.ts:638-639` aperta o CA-AP-5: na rota irmã, a única exceção é o `pessoaRef`.
- **Execuções minhas (vitest com 2 workers, na worktree, sobre o `a6ac0aad`):**
  - `apontamento-config`: 121 de 121;
  - `apontamento-regularidade` e `apontamento-rota`: 167 de 167;
  - `contratos/regularidade`: 25 de 25.

  Não rodei o teste com banco, e o delta não mexe no SQL. Não há PR, então a suíte inteira fica para o CI, e este parecer não afirma CI verde.
- **Sonda aritmética (sem achado).** Comparei a janela do servidor (`mesesAntes`, `server/src/modulos/apontamento/regularidade.ts:21`) com a sequência do contrato em todos os 1212 meses de 2000-01 a 2100-12: 0 divergência. A virada de ano não derruba a rota com 500.
- **Mutantes.** Rodei 5 mutantes numa cópia por `git archive`, numa pasta do `mktemp -d` já apagada. Todos morreram:
  - `valor !== '0'`: falha o teste da leitura da entrada;
  - `valor?.trim() === '1'`: falha o mesmo teste;
  - sem a checagem da sequência: falha "mês fora da sequência";
  - sem a checagem de `em-andamento`: falha "em-andamento só no último mês";
  - sem a checagem da janela: falha "janela que não fecha 13 meses".
- **Riscos aceitos.** O delta não cria risco novo e não amplia L-2, L-3, L-11, L-12 nem L-13.

## Rodada 1 (`6e85bc67..5488d11b`, E18.261)

### Conferência contra o desenho

- **M-R1 (perímetro).** As três leituras novas (`server/src/modulos/apontamento/repositorio.ts:226`, `:241` e `:251`) usam só colunas que já estão no GRANT por coluna da aba (`server/src/plataforma/db/grants.ts:15`, `:22` e `:28`). `grants.ts`, `lgpd.ts` e as migrações não estão no diff. Datas e o código do subgrupo vão por parâmetro. Teste: AB-R2 e AB-R8 da rota.
- **Vigência do RH só como booleano.** `lerVinculosRh` (`repositorio.ts:241`) lê `pessoa_ref` e `bool_or(vigente_ate IS NULL)`, sem `centro_custo` nem `vigente_de`. Há um teste próprio ("a vigência do RH sai só como booleano").
- **A3 e AB-R1 (consulta).** `consultaRegularidadeSchema` é `{}` estrito (`packages/contratos/src/regularidade.ts:33`). A janela vem do relógio do servidor (`server/src/modulos/apontamento/regularidade.ts:56`), e nada sai de `req.query`. Não há chave de paginação (`pagina`, `limite`, `offset` nem `cursor`).
- **M-R2, A2 e A8 (saída).** O contrato é estrito em todos os níveis (`regularidade.ts:42-100` do pacote de contratos).
  - Por mês, saem só contagens, `diasForaDaConta` num campo único e `pctCompleto` como única porcentagem (57b).
  - Nenhum campo traz hora, segundo, card, subgrupo ou "ausencia".
  - O mapeamento `mesDoContrato` (`server/.../regularidade.ts:45`) descarta as outras porcentagens da biblioteca.
  - Teste: AB-R3, que injeta `media`, `posicao` e `segundos` e espera a quebra.
- **M-R3 (ordem).** A ordem é alfabética pelo rótulo (`regularidade.ts:79`), sem parâmetro de ordem.
- **M-R4 (sem cópia e sem log).** O cálculo roda a cada requisição, sem cache. O `no-store` vale no escopo inteiro (`rotas.ts:74`), inclusive no 404 do interruptor. O log da falha traz só a classe e o SQLSTATE, e o serializador da aba registra só o método e o caminho. Teste: AB-R7 (cabeçalho e log).
- **M-R5 e AB-R6.** A rota fica no mesmo escopo da aba. O `Host` e o `Origin` são conferidos antes do interruptor (`rotas.ts:78`): o 421 vem antes do 404.
- **M-R6, AB-R4 e 50a.** `quemAparece` (`regularidade.ts:31-42`) decide quem aparece:
  - a pessoa sem `pessoa_ref` ou excluída é filtrada no SQL;
  - o CLT aparece só com vigência aberta;
  - o terceiro aparece até o 30º dia, contado até a última coleta concluída, e some a partir do 31º;
  - sem coleta concluída, nenhum terceiro aparece.
- **A5, AB-R11 e AB-R12 (interruptores).** `REGULARIDADE_APONTAMENTO` vale `'0'` por padrão e recusa a partida com valor inválido (`server/src/plataforma/config.ts:65`). Desligado, o `onRequest` da rota (`rotas.ts:103-104`) devolve 404 sem corpo antes de validar a consulta e de ler o banco. O nome segue a mesma regra da aba (`nomesDaRequisicao`: rede interna e falha fechada).

### Sondas e mutantes (executados por mim, sem bloqueante)

- **Testes do lote**, na worktree (`tests/apontamento-regularidade.test.ts` e `tests/apontamento-config.test.ts`, 2 workers): 163 de 163 passaram. Com o banco falso, o p95 foi de 74 ms, com um corpo de 220 kB para 84 pessoas.
- **Sonda da rota** (script na pasta temporária da sessão, sobre `buildApp` com banco falso):
  - desligada, HEAD, `%72egularidade` e `?` vazio dão 404 sem corpo, com `no-store` e 0 consulta ao banco;
  - desligada, barra final, maiúsculas, `//` e `;x` caem no 404 genérico da aplicação, com 0 consulta;
  - ligada, HEAD dá 200 sem corpo e OPTIONS dá 404, ou seja, sem CORS.
- **Mutantes** (cópia por `git archive` numa pasta do `mktemp -d`, já apagada). Os dois morreram:
  - interruptor sempre ligado: falham 3 testes (AB-R6, AB-R7 e AB-R12);
  - `DIAS_DO_TERCEIRO = 31`: falha o AB-R4.
- **Observação, sem achado.** Desligada, a rota dá 404 sem corpo, enquanto uma rota inexistente dá 404 com o corpo `ROTA_NAO_ENCONTRADA`. Com isso, quem chama consegue saber que a rota existe. Isso já é público em `docs/api/openapi.json`, e não dá acesso a nenhum dado. Por proporcionalidade, não vira achado.

### Fora deste lote (conferir no D1 e no L6)

- **O "`0` literal na produção" do A5.** `docker-compose.prod.yml:44` fixa `APONTAMENTO_NOMES: "0"`, mas ainda não fixa `REGULARIDADE_APONTAMENTO`. Hoje, o padrão `'0'` do código já mantém a tela desligada. A linha explícita é do lote D1 (`devops-engineer`), e o L6 a confere.
- **O teste com banco** (`apontamento-regularidade.pg.test.ts`: AB-R2 com 42501 para o `dspd_api` e AB-R4 com o SQL real) não foi rodado por mim. Cito a execução do autor sobre o `80902547` (histórico do pedido, 17:24: "p95 real 132 ms"). O `5488d11b` mexe só na constante e no teste de unidade, que rodei, e não toca o SQL nem o teste com banco. Não há PR desta branch: a suíte inteira fica para o CI do PR, e este parecer não afirma CI verde.

## Riscos aceitos e ferramentas

Os riscos L-2, L-3, L-11 e L-12 (56a) e o L-13 (complementar) foram aceitos pelo dono no desenho. O B3 não cria risco novo nem amplia nenhum deles: o dado alcançável é o que o parecer do desenho previu.

Este parecer é `aprovado` porque o lote não depende de aceite novo. A tela fica desligada na produção (A5), e o review do L6 pede de novo o aceite sobre o commit final. Ligar a tela em produção continua dependendo do L-1 (aviso às pessoas e base legal com o DPO).

Ferramentas: as de varredura de segredo, de dependências e de análise estática não estão no PATH desta estação. Isso fica registrado como lacuna, e as varreduras ficam com o CI. O diff não adiciona dependência: o arquivo de travas não está nele.
