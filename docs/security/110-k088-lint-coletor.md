---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k088-lint-coletor
commit: 74de4cb2ed11c03a58aaa017d1ca019d4a7b662e
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-20
---
# Review de segurança: K-088, fronteira do coletor no lint (E2.427, revalidações E2.439 e E2.445)

Segunda revalidação por delta. A rodada de `52b69a536` está no git. Delta lido com `forge-check parecer delta`, intervalo `52b69a536..74de4cb2e`. No domínio só entrou `server/eslint.config.js`. Fora do domínio entraram `docs/engineering/110-k088-lint-coletor.md` e `server/tests/fronteira-coletor-eslint.test.ts`, lidos só para conferir os casos novos e a lista do que ficou aberto. Os pareceres de review e QA não fazem parte deste domínio.

Gatilhos: R-SEGURANCA, dado pessoal (identidade em memória na biblioteca do coletor, ADR 0020 item 3).

**Veredito: aprovado, sem achado aberto.** Os três recomendados que faltavam (A4, A6 e A7) estão fechados. As sondas S8 a S11 rodaram com `ESLint.lintText` sobre a config do head e todas foram recusadas pela regra esperada. O corpus legítimo segue passando, e `src/` inteiro (167 arquivos) não dispara `fronteira/*`, `no-eval` nem `no-new-func`. O que o autor deixou aberto pode ir para cartão, e o motivo está na seção abaixo.

## Achados anteriores (estado)
- A1, A2, A3 e A5 continuam fechados, como na rodada anterior. O delta não afrouxa nenhuma dessas regras: os seletores de `createRequire` e `getBuiltinModule` foram unidos numa regex e passaram a cobrir também template e chave literal.
- A4 fechado · `server/eslint.config.js:98`: `no-eval` e `no-new-func` estão ligados no CODIGO, fora de `tests/**`. A ausência de `no-implied-eval` é aceita, porque o Node recusa `setTimeout` e `setInterval` com texto (`ERR_INVALID_ARG_TYPE`). S8 e S9 dão a regra esperada, inclusive pelas variantes `globalThis.eval`, `(0, eval)` e `globalThis['eval']`.
- A6 fechado · `server/eslint.config.js:43-49`: a lista PERCENT recusa `%` no `source` de import, export e `import()`, no template do `import()`, no `import type` e no `import =`. O `require` não precisa entrar na lista, porque não decodifica `%` e já é recusado como `fronteira/import-calculado`. O escape `\u` no template foi fechado com a troca de `value.raw` por `value.cooked` nos seletores de TemplateElement (linhas 36 e 58). S10 e S11 dão `fronteira/coletor`.
- A7 fechado · `server/tests/fronteira-coletor-eslint.test.ts:104-111`: o teste compara os nomes do index do businessmap com os do index do coletor e confere a identidade de função e objeto. Ele quebra se o `index.ts` publicar a biblioteca, inclusive com outro nome.

## O que fica aberto (aceitável como cartão)
O lint é defesa em profundidade contra import **acidental**. A fronteira forte é o dado e o GRANT (ADR 0020 item 3, I-2). Para ser contornado, cada item abaixo exige código escrito de propósito para esconder o alvo, e esse código passa por code review. Nenhum é usado em `server/src` hoje (grep). Por isso nenhum deles é vulnerabilidade com caminho de ataque realista.
- Chave calculada por variável: `process[k]` e `Reflect.get(process, 'getBuiltinModule')` (S14b passa). O lint não vê isso sem informação de fluxo.
- `node:vm` e `worker_threads` com `eval: true` (S12 e S13 passam). Proposta para o cartão: `no-restricted-imports` de `node:vm` e `vm`, e `eval: true` em `new Worker`, por seletor.
- Construtor de função sem o nome `Function` escrito: `new globalThis.Function(...)` e `(() => 0).constructor(...)` passam (S9c e S9d), porque o `no-new-func` só pega o identificador. Proposta para o cartão: `no-restricted-properties` para `globalThis.Function` e seletor para `.constructor(` chamado com argumento string. Pode ir no mesmo cartão do `vm`.
- Reexportação por ligação local dentro de businessmap: o lint não vê, e o teste do A7 cobre o efeito que importa.
- Teste de bundle de `web/` (`houveTroca` fora do bundle): pertence ao B-2, mas não a esta branch. `houveTroca` não aparece em `web/src` (grep).

## Sondas
- S8 · src/plataforma/zz.ts: export const x = eval("import('@metricas-dspd/metricas/col" + "etor')"); · espera: no-eval · obtido: no-eval
- S9 · src/plataforma/zz.ts: export const x = new Function("return 1")(); · espera: no-new-func · obtido: no-new-func
- S10 · src/plataforma/zz.ts: import { houveTroca } from '../../../packages/metricas/src/%63oletor/houveTroca.js' · espera: fronteira/coletor · obtido: fronteira/coletor
- S11 · src/plataforma/zz.ts: export const m = await import(`@metricas-dspd/metricas/coletor`); · espera: fronteira/coletor · obtido: fronteira/coletor

## Detalhe
O método é o mesmo das rodadas anteriores. Um script fora do repositório cria `new ESLint({ cwd: server })` e chama `lintText` e `lintFiles` sobre a config do head, sem gravar nada no repositório.

Variantes que deram o resultado esperado:
- `no-eval`: `globalThis.eval`, `(0, eval)` e `globalThis['eval']`.
- `no-new-func`: `Function(...)` sem `new`.
- `fronteira/coletor`, com `%`: `export { } from`, `import()` com template e `typeof import()`.
- `fronteira/coletor`, com escape: `\u` em literal e `\x` em `import` estático.

Corpus legítimo sem nenhuma dessas regras: o `./coletor.js` do acelerato, o coletor importado dentro de `modulos/businessmap`, o `import { register }` de `node:module` e `encodeURIComponent('a%b')` fora de import.

O arquivo de teste rodou sozinho pelo binário local do vitest, sem o gerenciador de pacotes: 63 de 63.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas: só leitura e o motor de lint da stack em memória. O diff não toca dependência nem segredo, então varredura de segredos, auditoria de dependências e SAST não se aplicam. A suíte inteira fica para o CI do PR.
