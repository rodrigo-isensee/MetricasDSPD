---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k432-lint-extra
commit: 43aa8b373524ecf195e039a2bb317e416c26c153
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-20
---
# Review de segurança: K-432, sobras do K-088 no lint da fronteira do coletor (E2.489, voltas E2.493, E2.502 e E2.515)

Volta por delta, a terceira e última do item. Li o delta com `forge-check parecer delta`, intervalo `2b58c2b59..43aa8b373`. No domínio entrou só `server/eslint.config.js:83-88` (comentário e C4, C5 e C7). `docs/engineering/110-k088-lint-coletor.md` e `server/tests/fronteira-coletor-eslint.test.ts` ficam fora do domínio; li só o trecho dos limites. A rodada anterior (commit `2b58c2b59`, aprovado com A6 e A7) fica no git.

Gatilhos: R-SEGURANCA, dado pessoal (identidade em memória na biblioteca do coletor, ADR 0020 item 3).

**Veredito: aprovado, sem achado aberto.** C4, C5 e C7 entraram em `server/eslint.config.js:86-88` iguais, caractere a caractere, ao texto do detalhe do A6 da rodada anterior (C6, opcional, ficou de fora). S5 a S10 dão `fronteira/import-calculado` por `ESLint.lintText`. O corpus legítimo segue livre. `eslint .` em `server/` dá rc=0, e o teste da fronteira roda 134 de 134. Uma forma de contorno nova (L1, abaixo) vai para a lista de limites do doc, como registro. Não é achado: o brief manda registrar, e os limites deste lint já foram aceitos neste parecer porque a fronteira forte é a allow-list do coletor e o GRANT por coluna.

## Achados anteriores (estado)
- A6 (recomendado): fechado · `server/eslint.config.js:86-88`. C4, C5 e C7 aplicados como escritos; S5 a S10 recusados.
- A7 (recomendado): fechado · `docs/engineering/110-k088-lint-coletor.md:58`. O contorno agora é "renomeie o campo"; S11 segue recusado, como o doc passa a dizer.
- A3, A4, A5, A1, A2 e os cartões do K-088: continuam fechados.

## Sondas
- S5 · `export const f = (k: string) => (process as unknown as object as Record<string, unknown>)[k];` em `src/zz-sonda.ts` · espera: fronteira/import-calculado · obtido: fronteira/import-calculado
- S6 · `export const f = (k: string) => (Math.random(), process as unknown as Record<string, unknown>)[k];` · espera: fronteira/import-calculado · obtido: fronteira/import-calculado
- S7 · `export const f = (k: string) => (Math.random(), globalThis as unknown as Record<string, unknown>)[k];` · espera: fronteira/import-calculado · obtido: fronteira/import-calculado
- S8 · `export const f = (k: string) => (Math.random(), Reflect).get(process, k);` · espera: fronteira/import-calculado · obtido: fronteira/import-calculado
- S9 · `export const f = (k: string) => (globalThis as unknown as { Reflect: typeof Reflect }).Reflect.get(process, k);` · espera: fronteira/import-calculado · obtido: fronteira/import-calculado
- S10 · `export const f = (k: string) => globalThis.globalThis.Reflect.get(process, k);` · espera: fronteira/import-calculado · obtido: fronteira/import-calculado
- S11 · `export const f = (o: { process: Record<string, number> }, k: string) => o['process'][k];` · espera: fronteira/import-calculado (falso positivo registrado) · obtido: fronteira/import-calculado
- S12 · `export const f = (k: string) => (globalThis as unknown as object as Record<string, unknown>)[k];` · espera: passa (G3, limite registrado) · obtido: passa
- S13 · `export const f = (k: string) => ((Math.random(), process) as any)[k];` · espera: passa (L1, limite novo) · obtido: passa

## Limite novo para o doc (registro, não achado)
**L1.** `((a, process) as any)[k]` (S13): vírgula dentro de um embrulho de tipo. O C5 olha a vírgula só como filho direto do membro, e o C4 só o identificador como filho direto do embrulho. Por isso, a vírgula entre os dois tira o nome do alcance. É evasão deliberada, como G3, e passa pelo code review (R-REVIEW). Registro sugerido em `docs/engineering/110-k088-lint-coletor.md`, seção "Limites que ainda passam", ao lado de G3: "`((a, process) as any)[k]` (vírgula dentro de embrulho de tipo) passa". Dono do doc: `node-backend`. Se o dono quisesse fechar, um seletor provável seria `:matches(TSAsExpression, TSNonNullExpression, TSSatisfiesExpression, TSTypeAssertion) > SequenceExpression.expression`. Não o provei contra o corpus, e ele não é pedido.

## Detalhe
O método é o das rodadas anteriores. Um script fora do repositório cria o motor de lint com `cwd: server` sobre a config do head `43aa8b373` e chama `ESLint.lintText` no caminho `src/zz-sonda.ts`. Também foram recusadas `((process as any) as Record<string, unknown>)[k]`, `(<any>(<unknown>Reflect)).get(process, k)` e `(Math.random(), (Math.random(), process))[k]`. O corpus segue livre: passam `process.env[k]`, `globalThis.process.env[k]`, `(process.env as Record<string, string>)[k]`, `(globalThis as any)['fetch']`, OK5 `(e as Error).constructor.name` e OK6 `(e as Error)['constructor'].name`. `eslint .` e o arquivo de teste rodaram pelos binários locais, sem o gerenciador de pacotes. Nada foi gravado no repositório além deste parecer.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Os limites do lint (doc, "Limites que ainda passam", mais L1) já foram julgados aceitáveis na rodada anterior, porque a fronteira forte é a allow-list do coletor e o GRANT por coluna do `dspd_api`. Ferramentas: só leitura, o motor de lint e o executor de testes locais. O diff não toca dependência nem segredo, então a varredura de segredos, a auditoria de dependências e o SAST não se aplicam. A suíte inteira fica para o CI do PR.
