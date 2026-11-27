---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/112-k577-l1-fronteiras
commit: bc0137004df7ec88eb60a6be84285c63da44e531
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---

# QA: K-577 L1, fronteiras de packages em `tools/fronteiras` (ADR 0038)

## Rodada 2 (E1.573, head bc0137004)

Escopo: o delta desde a rodada reprovada de `08d59b2c` (volta E1.538, merge da develop `af8c7c6ac`, volta E1.571). Teste leve, por ordem do dono (27/11 09:20): verificador, `fronteiras.test.sh`, vitest do teste movido, eslint e prettier do diff; sem pronto, pg, suíte nem playwright. Mutantes em cópia `mktemp -d` só do verificador e do `.test.sh` (worktree intocada); scripts `mut.sh` e `aplica.cjs` no scratchpad.

### Execução

- `node tools/fronteiras/verificar-fronteiras.mjs` na árvore integrada: rc 0, "OK: nenhuma violação de fronteira em packages/".
- `bash scripts/fronteiras.test.sh`: 37 linhas `ok`, 0 `FALHOU`, "fronteiras.test: tudo ok" (eram 7 na rodada anterior).
- `cd packages/metricas && npx vitest run src/incidente.ac.test.ts`: 1 arquivo, 23 testes, todos verdes.
- Teste movido (A5): `acelerato/incidente.test.ts` virou `src/incidente.ac.test.ts` (sem isenção); o diff contra a base da volta só mexe em caminhos de import (`./calcular`, `./acelerato/comum` etc.) e em `new URL('./acelerato/', import.meta.url)` nas duas leituras de pasta; nenhuma asserção mudou.
- `npx eslint tools/fronteiras/*.mjs packages/metricas/src/incidente.ac.test.ts`: 0 erros (o bloco novo do `eslint.config.js` para `tools/fronteiras/*.mjs`, A4, funciona; `eslint.config.js` em si é ignorado pelo config, só aviso). `prettier --check` limpo nos `.mjs` e no `.ts`; `bash -n` ok no `.test.sh`.
- HEAD atual `f21b63aa6` só soma o doc do devops sobre `bc0137004`; o `commit:` acima é o código revisado.

### Prova de que o verificador pega os dois sentidos (árvore de exemplo)

Casos do `.test.sh` (árvore temporária via `FRONTEIRAS_RAIZ`): AC importando BM (`import ... from '../businessmap/b'`) sai com 1 e cita `acelerato -> businessmap: packages/metricas/src/acelerato/x.ts`; BM reexportando AC (`export * from '../acelerato/a'`) sai com 1 e cita `businessmap -> acelerato: .../businessmap/y.ts`. Também cobertos: import dinâmico, specifier de pacote `@metricas-dspd/metricas/acelerato`, `packages/mock` (BM x AC e global) e `packages/contratos`. Ao tirar a checagem do lado (M1, M2) o teste cai em 6 asserções cada.

### Mutantes (rodada 2, 24 mutantes no verificador)

Mortos: M1, M2, M4 (import dinâmico), M8 a M16 (um por global do regex), M17 (isenção de teste), M18 (exit 0), M19 e M20 (mock e metricas fora da lista), M22, M24 (guarda de zero arquivo), M25 (global fora de metricas e mock). Resolve A1 e A2 da rodada anterior (M4, M9 a M16 e M19 agora morrem) e A3 em parte (M17 morre).

Sobreviventes:

| Mutante | Leitura |
| --- | --- |
| M3 `from\s*` vira `from ` | equivalente prática: só muda `from'x'` sem espaço, que o prettier do projeto não gera |
| M7 specifier de pacote tratado como relativo | equivalente: o caminho resolvido ainda termina em `/acelerato`; o caso `pacote` passa nos dois, mas a regra segue guardada |
| M23 corte da linha de `//` em início de linha | equivalente: o `.replace(/\/\/.*$/, '')` seguinte faz o mesmo |
| M21 corte da linha de comentário `*` e `/*` | real, baixo risco: o caso de comentário só tem `//` e `/* ... */` de uma linha; falta uma linha de JSDoc multilinha (` * usa Date.now()`) |
| M26 pular `node_modules` | real, baixo risco: sem caso de `node_modules` dentro de `src` |

## Achados

- A1 (recomendado) scripts/fronteiras.test.sh:82 · M21 sobrevive: falta um caso de JSDoc multilinha com global numa linha ` * ...`; um caso curto (cartão depois do merge).
- A2 (recomendado) scripts/fronteiras.test.sh:91 · M26 sobrevive: sem caso de `node_modules` dentro de `packages/*/src`; um caso curto (cartão depois do merge).

Os achados A1 a A4 da rodada de `08d59b2c` estão resolvidos: A1 e A2 (casos por global, mock, dinâmico, pacote) por mutantes mortos; A3 em parte (M17 morto, M21 acima); A4 (`&&bash` sem espaço) conferido, 0 ocorrências em `package.json`.

## Critério → teste → resultado

O pedido não traz `CA-n` para o L1; as obrigações vêm da ADR 0038 L1 e do brief.

| Obrigação | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Árvore limpa passa | `fronteiras.test.sh` "árvore limpa sai com 0" | árvore sem violação | conforme |
| AC não importa BM | casos `ac`, `mock-ac`, `outro-pacote` | import relativo estático, pacote mock e contratos | conforme (M1 morre) |
| BM não reexporta AC | casos `bm`, `dinamico`, `pacote` | `export from`, `import()`, specifier de pacote | conforme (M2, M4 morrem) |
| Global proibido cita a linha | `gl` e `g-*` (8 globais), `mock-global` | cada global do regex; mock | conforme (M8 a M16, M19 morrem) |
| Global só em metricas e mock | caso `fora` | pacote contratos | conforme (M25 morre) |
| Teste e comentário não contam | caso `iso` | `*.test.ts`, `//` e `/* */` de uma linha | conforme (M17, M22 morrem); JSDoc multilinha sem caso (A1) |
| Zero arquivo lido não é verde | casos `vazia` e `inexistente` | raiz vazia e ausente | conforme (M24 morre) |
| Teste do K-597 fora de `acelerato/` segue verde | vitest `incidente.ac.test.ts` | 23 testes, asserções intactas | conforme |
| Lint das ferramentas `.mjs` | eslint do diff | `tools/fronteiras/*.mjs` | conforme |

## Provas

- Vermelho antes do verde: `tools/fronteiras` não existe na base, então o teste novo cai por ausência do arquivo; por regra, os 24 mutantes acima fazem o papel (cada global e cada lado morrem quando a regra é tirada).
- Carga no início: 1 min 6,5 (WSL recém-reiniciada); rodei só teste leve.
