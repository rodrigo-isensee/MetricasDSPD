---
tipo: revisao-seguranca
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/112-k577-l1-fronteiras
commit: bc0137004df7ec88eb60a6be84285c63da44e531
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-27
---

# Review de segurança: K-577 L1 (fronteiras em tools/), rodada 2

Etapa E1.575. Volta por delta: `forge-check parecer delta` lido no intervalo `08d59b2c..bc013700`, sem o que veio da develop (merge `af8c7c6a`). No domínio: `eslint.config.js`, `package.json`, `scripts/fronteiras.test.sh`, `tools/fronteiras/verificar-fronteiras.mjs`; fora (lido por ser a fronteira do controle): `packages/metricas/src/incidente.ac.test.ts`. A rodada 1 fica no git (commit `2c659099`).

Gatilhos: pipeline de CI; guarda de regra inviolável (BusinessMap x Acelerato nunca se misturam).

## O que o delta muda na fronteira BM x AC

1. **Verificador** (`tools/fronteiras/verificar-fronteiras.mjs:15-22`): BM x AC agora varre todo `packages/*/src`; globais proibidos seguem só em `metricas` e `mock` (`:15`, `:63`). A isenção de `.test.ts` (`:63`) vale só para globais: o laço de imports (`:57-62`) roda antes e pega teste também (sonda S1). Zero arquivo lido sai com 1 (`:73-78`). Nenhuma isenção nova.
2. **Bloco novo do eslint** (`eslint.config.js:168-176`): `files: ['tools/fronteiras/*.mjs']`, glob estreito, sem `ignores`. `tseslint.configs.disableTypeChecked` só traz `name`, `rules` e `languageOptions` (sem `files` que sobrescreva o glob); `--print-config` do verificador mostra 134 regras ativas. Os blocos BM x AC (`eslint.config.js:290-420`) não mudaram. Não esconde arquivo.
3. **Teste movido** (`packages/metricas/src/acelerato/incidente.test.ts` -> `packages/metricas/src/incidente.ac.test.ts`, similaridade 92%): só os caminhos dos imports e do `new URL` mudaram; asserções iguais. O teste monta os dois contextos para chamar `calcularMetrica` (a raiz que orquestra os dois, como `calcular.ts`) e afere só métricas do Acelerato; não há cálculo misturado. Na raiz de `src` o verificador não aplica BM x AC por desenho (sonda S2), o mesmo lugar de `calcular.ts`; não é isenção para teste.
4. **`package.json:16`**: só o espaço em `&& bash` (observação de estilo da rodada 1).

## Achados anteriores

- A1 resolvido: `verificar-fronteiras.mjs:73-78`; casos "raiz vazia" e "raiz inexistente" em `scripts/fronteiras.test.sh`.
- A2 resolvido: `verificar-fronteiras.mjs:16-22` (todo `packages/*/src`); caso `outro-pacote` (contratos) em `scripts/fronteiras.test.sh`. `web/src` não tem pasta `acelerato` nem `businessmap` hoje.
- A3 aberto, sem mudança: `e2e/package.json:23` segue chamando só `scripts/verificar-fronteiras.mjs`.

## Achados

- A3 (recomendado) e2e/package.json:23 · o script "fronteiras" do e2e só checa "painel não calcula"; os roteiros de QA (FRONT-01, EXT-04) mandam rodá-lo para BM x AC. Fazer o script chamar também ../tools/fronteiras/verificar-fronteiras.mjs ou renomeá-lo. Dono: node-backend.

## Sondas

- S1 · `packages/metricas/src/acelerato/x.test.ts` com `import { b } from '../businessmap/b'` · espera: rc=1 · obtido: rc=1, cita o arquivo
- S2 · `packages/metricas/src/y.ac.test.ts` importando `./acelerato/a` e `./businessmap/b` · espera: rc=0 (raiz orquestra por desenho) · obtido: rc=0
- S3 · `packages/metricas/src/acelerato/sub/z.ts` com `export * from '../../businessmap/b'` · espera: rc=1 · obtido: rc=1, cita o arquivo

## Riscos aceitos e ferramentas

Nenhum risco aceito. As sondas rodaram em árvore temporária em pasta própria (`FRONTEIRAS_RAIZ`), nunca na worktree. Suíte inteira: não rodada (ordem do dono de 27/11, teste leve); vale o CI do head. Rodados no head `bc013700` (carga de 1 minuto 8,6): `node tools/fronteiras/verificar-fronteiras.mjs` rc=0; `bash scripts/fronteiras.test.sh` rc=0, 37 linhas `ok`, "tudo ok"; `vitest run src/incidente.ac.test.ts` 23 testes passaram; eslint dos arquivos do diff rc=0 (`eslint.config.js` é ignorado por `**/*.config.js`, como antes); prettier ok. Ferramentas ausentes no PATH (lacuna, não instaladas): varredor de segredos, `zizmor`, `actionlint`, SAST e auditor de dependências; busca manual no diff: nenhum segredo.
