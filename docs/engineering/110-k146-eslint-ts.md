---
contrato: 0
---

# 110 E2.545: plano do K-146 (eslint 10, @eslint/js 10, TypeScript 6 e 7)

Plano do tech-lead, só leitura, para o cartão K-146. Origem: decisões do dono no pedido 035
(2026-10-17, 2026-10-20 e 2026-10-21): eslint 10 com @eslint/js 10, TypeScript 6 e TypeScript 7
ficaram fora das correções do Dependabot e viraram cartões próprios. Nada foi instalado nem rodado
(sem `pnpm`); as versões instaladas vêm do `package.json` de cada `node_modules` já presente, lido com
`node -e`. Back = `develop` em `ae1eed32` (worktree `plano-k146`); front = repositório
`metricas-dspd-frontend`, worktree `front-e2e-develop` em `c8fe2f9`.

**O que é fato e o que é conferência.** As versões e os `peerDependencies` abaixo foram lidos nos
arquivos. O que quebra em cada subida vem das notas de versão do ESLint 10 e do TypeScript 6.0 como
conhecidas até meados de 2026; cada cartão começa relendo as notas da versão que for instalar e o
`peerDependencies` publicado no registro, e corrige este plano se divergir. Nada aqui decide regra de
negócio.

## 1. Versões atuais

| Pacote                      | Back: declarado (instalado)                                                | Front: declarado (instalado) | Peer que trava a subida                                           |
| --------------------------- | -------------------------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------- |
| `eslint`                    | `^9.39.5` raiz e `server/` (9.39.5)                                        | `^9.39.5` (9.39.5)           | —                                                                 |
| `@eslint/js`                | `^9.39.5` raiz e `server/` (9.39.5)                                        | `^9.39.5` (9.39.5)           | anda junto com o `eslint` (mesma maior)                           |
| `typescript`                | `^5.9.3` raiz, `server/`, `tools/docs-contratos`, `tools/pesquisa` (5.9.3) | `^5.9.3` (5.9.3)             | —                                                                 |
| `typescript-eslint`         | `^8.72.2` raiz e `server/` (8.71.2 no checkout principal)                  | `^8.71.2` (8.73.0)           | peer `eslint ^8.57 \|\| ^9 \|\| ^10`; `typescript >=4.8.4 <6.1.0` |
| `eslint-plugin-jsx-a11y`    | `^6.10.2` raiz (6.10.2)                                                    | `^6.10.2` (6.10.2)           | peer `eslint ^3 … ^9`: **não declara o 10**                       |
| `eslint-plugin-react-hooks` | `^7.1.1` raiz (7.1.1)                                                      | `^7.1.1` (7.1.1)             | peer já inclui `^10.0.0`                                          |
| `globals`                   | `^17.14.0` (17.13.0)                                                       | `^17.13.0` (17.14.0)         | sem peer                                                          |

Node: os dois repositórios exigem `node >=24`, acima do mínimo do ESLint 10 (`^20.19 \|\| ^22.13 \|\| >=24`).

Configs lidas:

- Back: `eslint.config.js` (raiz: `web/`, `packages/`, `tools/`, `e2e/`; ignora `server/**`; usa
  `strictTypeChecked` com `projectService`) e `server/eslint.config.js` (fronteiras do coletor, só
  `tseslint.configs.recommended`, `noInlineConfig`). `tsconfig.base.json` e os `tsconfig*.json` de
  `server/`, `packages/*`, `tools/*`, `web/` e `e2e/`.
- Front: `eslint.config.js` (o da raiz do back portado, ADR 0034, sem o ignore de `server/**`),
  `tsconfig.base.json` (igual ao do back), `web/tsconfig.{app,node,test}.json` e `e2e/tsconfig.json`.

Os dois repositórios já usam flat config (`eslint.config.js`, `tseslint.config(...)`); não há
`.eslintrc*` nem comentário `/* eslint-env */` no código lido.

## 2. O que quebra em cada subida

### 2.1 eslint 10 com @eslint/js 10 (sobem juntos)

| Mudança do ESLint 10                                                                                                            | Efeito aqui                                                                                                                                                                                                                                                                                                                                                                                                                                  | Onde                 |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Fim do eslintrc (`ESLINT_USE_FLAT_CONFIG`, `.eslintrc`, `/* eslint-env */` vira erro)                                           | nenhum: já é flat config                                                                                                                                                                                                                                                                                                                                                                                                                     | os dois              |
| A config é procurada a partir da pasta de cada arquivo (era a flag `v10_config_lookup_from_file` no 9)                          | **o maior risco do back**: o `pnpm run lint` da raiz roda `eslint .` com `server/**` ignorado e depois `eslint .` em `server/`. No 10, um arquivo de `server/` passa a achar `server/eslint.config.js` primeiro. A prova é do passo da raiz (seção 3, passo 4): `eslint --debug` rodado da raiz num arquivo de `server/`, mostrando qual config foi carregada e que o arquivo segue ignorado pela raiz e verificado só pela config do server | back                 |
| API removida dos plugins (métodos antigos de `context` e `SourceCode`)                                                          | `eslint-plugin-jsx-a11y` 6.10.2 não declara o 10 no peer: a raiz do back e o front esperam a versão do plugin que declare o 10, sem `@eslint/compat` (decisão registrada na seção 6). `react-hooks` 7.1.1 e `typescript-eslint` 8.7x já declaram o 10                                                                                                                                                                                        | raiz do back e front |
| `js.configs.recommended` do @eslint/js 10 ganha regras (`no-unassigned-vars`, `no-useless-assignment`, `preserve-caught-error`) | achados novos no `web/`, `packages/` e `tools/` (raiz usa `recommended`) e no `server/`; cada achado é corrigido no código ou registrado no PR; nada de desligar regra em lote                                                                                                                                                                                                                                                               | os dois              |
| Escopo passa a contar referências de JSX                                                                                        | o `no-unused-vars` de núcleo já está desligado pelo `strictTypeChecked`; conferir se aparece diferença no `.tsx`                                                                                                                                                                                                                                                                                                                             | raiz do back e front |
| `tseslint.config()` em depreciação (troca por `defineConfig` de `eslint/config`)                                                | aviso, não quebra; a troca fica fora do K-146 (outro cartão, se quiserem)                                                                                                                                                                                                                                                                                                                                                                    | os dois              |

Testes que usam a API do ESLint e provam a subida: `server/tests/fronteira-eslint.test.ts`
(`calculateConfigForFile`), `server/tests/apontamento-config.test.ts` (pool R4-5 e `noInlineConfig`),
`server/tests/plataforma2.test.ts` (SQL proibido) e, no front e na raiz do back,
`web/src/test/lint.meta.test.ts` (`overrideConfigFile: true`, confere cada regra de fronteira por
fixture).

### 2.2 TypeScript 6

`typescript-eslint` 8.7x aceita `typescript <6.1.0`: o 6.0 entra sem trocar o typescript-eslint. O
`vite`, o `vitest` e o `tsx` não usam o `tsc` para transpilar; quem muda é o `typecheck` e o `build`
dos pacotes.

| Mudança do TypeScript 6.0                                                                                                                                                | Efeito aqui                                                                                                                                                                    | Onde                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| `baseUrl` depreciado (erro sem `ignoreDeprecations: "6.0"`)                                                                                                              | `web/tsconfig.app.json` usa `"baseUrl": "."` com `paths` `@/*`: trocar por `"paths": { "@/*": ["./src/*"] }` sem `baseUrl`, sem `ignoreDeprecations`                           | front e `web/` do back |
| `types` passa a valer `[]` por padrão                                                                                                                                    | nenhum: todo `tsconfig` lido declara `types` (`node`, `vitest/globals`, `vite/client`, `@testing-library/jest-dom`)                                                            | os dois                |
| `rootDir` passa a ser a pasta do `tsconfig`                                                                                                                              | nenhum: os builds que emitem (`server/tsconfig.build*.json`, `packages/*/tsconfig.build*.json`) já fixam `rootDir`                                                             | back                   |
| `paths` sem `baseUrl` resolve relativo ao `tsconfig`                                                                                                                     | já é o caso em `packages/metricas` e `packages/mock` (`../contratos/dist/...`): sem efeito                                                                                     | back                   |
| Padrões novos (`strict` ligado, `module` `esnext`, `target` mais novo, `noUncheckedSideEffectImports` ligado)                                                            | `strict`, `module` e `target` já estão explícitos; o `noUncheckedSideEffectImports` cobra resolução de `import './x.css'`, coberto pelo `vite/client`; conferir no `typecheck` | os dois                |
| Removidos ou proibidos: `moduleResolution` `node10`/`classic`, `module` `amd`/`umd`/`system`, `outFile`, `esModuleInterop: false`, `target: es5`, `import ... assert {}` | nenhum uso encontrado (`server/` e `e2e/` usam `esModuleInterop: true`, permitido)                                                                                             | os dois                |
| `lib` `dom` passa a incluir `dom.iterable`                                                                                                                               | `web/tsconfig.app.json` lista os dois: redundante, não quebra                                                                                                                  | front e `web/` do back |

Do lado do `typescript-eslint`, o TS 6 pode mudar tipos inferidos e trazer achados novos no
`strictTypeChecked` (raiz do back e front): corrigir no código, nunca desligar a regra.

### 2.3 TypeScript 7 (o que se sabe)

O TypeScript 7 é o compilador nativo (reescrita em Go). O que trava hoje, lido nos arquivos: o peer do
`typescript-eslint` instalado é `<6.1.0`, e o lint dos dois repositórios usa `projectService` e
`strictTypeChecked`, que dependem da API de compilador em JavaScript. Sem `typescript-eslint` com o 7
no peer, o 7 não entra. O 6 é a ponte: o que ele deprecia, o 7 remove, então zerar os avisos do 6
(sem `ignoreDeprecations`) é a preparação. Status do 7 e do suporte no `typescript-eslint`: conferir
no registro quando o cartão do 7 abrir; nada aqui foi verificado na rede.

## 3. Ordem

Back e front são repositórios e cartões separados; um pacote por vez, cada um com o `pnpm run pronto`
verde antes do próximo. O ESLint do `server/` vem antes do TypeScript porque o risco do coletor está no
lint e deve ser provado com o TypeScript parado (uma variável por vez). Pela decisão da seção 6, o
TypeScript 6 não espera os passos do ESLint que dependem do `jsx-a11y`: o `typescript-eslint` 8.7x
aceita o eslint 9 e o `typescript <6.1.0`, então a raiz do back e o front sobem o TS 6 ainda no eslint 9.

| Passo | Repositório | Cartão (proposto)                                                                                  | Pré-condição                                                    |
| ----- | ----------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1     | back        | eslint 10 + @eslint/js 10 em `server/` (fronteiras do coletor)                                     | —                                                               |
| 2     | back        | TypeScript 6 (raiz, `server/`, `tools/docs-contratos`, `tools/pesquisa` juntos: um `typecheck` só) | passo 1                                                         |
| 3     | front       | TypeScript 6 (`baseUrl` sai de `web/tsconfig.app.json`)                                            | passo 2                                                         |
| 4     | back        | eslint 10 + @eslint/js 10 na raiz (`web/`, `packages/`, `tools/`, `e2e/`)                          | passo 1; versão do `jsx-a11y` que declare o eslint 10 (seção 6) |
| 5     | front       | eslint 10 + @eslint/js 10                                                                          | passo 4 (mesma versão do `jsx-a11y`)                            |
| 6     | os dois     | TypeScript 7: só investigação, até o `typescript-eslint` declarar o 7                              | passos 2 e 3; peer do `typescript-eslint`                       |

Os passos 4 e 5 ficam parados até o gatilho da seção 6; nenhum outro passo depende deles.

O `typescript` sobe junto em todos os `package.json` do repositório num mesmo cartão: versões maiores
diferentes no mesmo workspace dariam `typecheck` com dois compiladores.

## 4. Risco para as regras de fronteira do coletor (`server/eslint.config.js`)

O que a config faz e precisa continuar fazendo: módulos só se importam pelo `index.ts`; `businessmap` e
`acelerato` nunca se importam; a biblioteca do coletor só entra em `modulos/businessmap` (ADR 0020,
item 3); o pool do `dspd_api_apontamento` só em `modulos/apontamento` (ADR 0020 revisão 4, R4-5); SQL
proibido (`SELECT *`, `ON CONFLICT` sem alvo, `DO UPDATE`; ADR 0014); relógio e sorteio fora de
serviço e repositório; `noInlineConfig` em todo `**/*.ts`.

| Risco                                                                                                                                        | Severidade | Como o cartão prova que não aconteceu                                                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Busca de config por arquivo muda quem lint `server/` (raiz ignorando, server aplicando)                                                      | alta       | no passo da raiz (passo 4), `eslint --debug` rodado da raiz num arquivo de `server/` (por exemplo, de `src/modulos/acelerato/`), com a saída no PR, mostrando a config carregada e o arquivo fora do lint da raiz. O `fronteira-eslint.test.ts` não prova isso: cria o `ESLint` com `cwd` em `server/` e resolve o mesmo `server/eslint.config.js` no 9 e no 10 |
| Regra silenciosa: `no-restricted-imports` (opção `regex`, `group`, `paths`) ou o seletor com regex de `no-restricted-syntax` muda de sentido | alta       | mutantes declarados por regra: um import `acelerato` → `businessmap`, um `coletor` fora de `businessmap`, um `apontamento` fora do módulo, um `SELECT *`, um `Date.now()` em `servico.ts`, e cada um precisa falhar o lint (os testes de `apontamento-config` e `plataforma2` já cobrem parte)                                                                  |
| `noInlineConfig` passa a ser ignorado ou trocado de nome                                                                                     | alta       | teste existente da diretiva inline em `apontamento-config.test.ts` verde                                                                                                                                                                                                                                                                                        |
| Regras novas do `recommended` trazem achados no `server/`                                                                                    | baixa      | achados corrigidos no código; nenhuma regra desligada em lote                                                                                                                                                                                                                                                                                                   |

O TypeScript 6 não toca essas regras (o `server/` usa `tseslint.configs.recommended`, sem tipos).

## 5. Custo estimado

Seis cartões (passos da seção 3): cinco de subida e um de investigação. Cada subida é pequena em
código (troca de versão, `pnpm-lock.yaml` gerado, ajuste de config e correção dos achados novos);
nenhuma deve passar do teto de 150 linhas por item. Se os achados novos do `recommended` ou do
`strictTypeChecked` passarem disso, a correção dos achados vira cartão próprio antes da subida.

| Cartão                   | Esforço    | Risco                             | Portões                                             |
| ------------------------ | ---------- | --------------------------------- | --------------------------------------------------- |
| 1 server eslint 10       | pequeno    | alto (fronteira)                  | review, QA, segurança (fronteira de dado de pessoa) |
| 2 back TypeScript 6      | pequeno    | baixo                             | review, QA                                          |
| 3 front TypeScript 6     | pequeno    | baixo                             | review, QA                                          |
| 4 raiz do back eslint 10 | médio      | médio (busca de config por pasta) | review, QA; parado até o gatilho da seção 6         |
| 5 front eslint 10        | pequeno    | baixo                             | review, QA; parado até o gatilho da seção 6         |
| 6 TypeScript 7           | só leitura | —                                 | review                                              |

Custo de CI: um push por cartão, com o comando local verde antes (R-CUSTO). Nenhum gasto novo.

## 6. Decisão sobre o `jsx-a11y`

Decisão técnica registrada no histórico do pedido 110 em 2026-11-20 (03:24, E2.545), não é de produto,
custo ou risco do dono: opção c. Sobe só o `server/` para o eslint 10 agora (ele não usa o
`eslint-plugin-jsx-a11y`); a raiz do back e o front ficam no eslint 9 até o plugin aceitar o eslint 10,
sem `@eslint/compat`. Ordem: server eslint 10, TypeScript 6 do back, TypeScript 6 do front.

Gatilho de reabertura dos passos 4 e 5: publicação de uma versão do `eslint-plugin-jsx-a11y` que declare
o eslint 10 no `peerDependencies`. O cartão do passo 4 começa lendo esse peer no registro.
