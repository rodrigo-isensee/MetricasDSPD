---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/112-k485-versao-pacotes
commit: a7d33f01bc61a33744f49310cece2e34b83c77c2
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: versão 0.6.0 dos contratos, metricas e mock (K-485; E1.304)

- Branch `chore/112-k485-versao-pacotes`, base `develop` em `9084c835`, head `a7d33f01` (1 commit). Diff: `packages/{contratos,metricas,mock}/package.json` (`version` 0.5.0 → 0.6.0, 3 linhas) e `changelog.d/chore-112-k485-versao-pacotes.md` (+7). Classe N, gatilho `package.json`; sem guarda nova, sem mutante; 3 linhas de código, dentro do teto H1.
- Sem suíte nem `pronto` (brief: lotes de integração rodando; carga de 1 minuto entre 3,4 e 5,9 na sessão). Nenhum teste no diff para rodar. Ferramentas citadas: `node scripts/changelog.mjs conferir` → "4 fragmento(s) válido(s)"; `forge-check docs` nesta worktree: rc=0. A suíte fica no CI do MR.

## Escolha de 0.6.0 (conferida por leitura)

Publicação de referência: o registro de publicação é a `homolog` (`scripts/trava-versao-contratos.sh` do K-551). Primeiro commit da primeira linha da `origin/homolog` com 0.5.0: `347dd5b1` (2026-11-21 04:06), que bate com o Histórico do pedido 111 ("o registro tem só a 0.5.0 de 04:07"). Diff de `packages/contratos/src` (sem `*.test.ts`) de `347dd5b1` a `a7d33f01`: `cartoes.ts`, `origem.ts`, `schemas.ts`, `tambem.ts`.

- E6 (`tambem.ts:375`): `semEntradaNoCompromisso: z.number().optional()` entra em `resultadoE6 = fechado(...)`, e `fechado` é `z.object(forma).strict()` (`tambem.ts:25`). Ausente em `347dd5b1` (0 ocorrências). Um front fixado na 0.5.0 recusa a resposta: quebra. Confere.
- S12 (`schemas.ts`): `semSistema` e `semSistemaJanela` novos (0 ocorrências em `347dd5b1`); `resultadoS12` não é `.strict()`, então o front 0.5.0 descarta e a soma deixa de fechar com o total, como diz o fragmento. `sistema` com `.regex(/\S/)` no O17 e no S12. Confere.
- E4 (`origem.ts:110`, `cartoes.ts`): entra em `METRICAS_ORIGEM_REAL` e sai de `COM_EXTENSAO_MOCK`. Confere.
- `@deprecated` de `MOTIVO_AGUARDANDO_CAMPO` (`origem.ts:117-119`): novo desde `347dd5b1` (lá só o export, `:114`), export mantido. Confere com a seção Alterado do fragmento.
- Em 0.x a MINOR absorve a quebra: 0.6.0 é a menor versão que comunica. Os três pacotes na mesma versão, como nas versões anteriores (0.1.0 a 0.5.0 na `homolog`). `metricas` e `mock` também mudaram desde `347dd5b1` (26 arquivos de `src`), logo sobem com razão própria.

## Trava do K-551 e publicação

- `scripts/trava-versao-contratos.sh` (branch `fix/112-k551-trava-versao`, ainda fora da `develop`): com `ATUAL_V` 0.6.0 e `PUB_V` da `origin/homolog` 0.5.0, `maior` dá verdadeiro e sai 0 ("sobe sobre a publicada") antes de olhar `src`. Passaria. Lido, não executado (a conformidade recusou a cópia por `GIT_DIR` calculado; a conta é direta).
- Nada publicado em 0.6.0: `origin/homolog` `aa973827` e `origin/develop` seguem em 0.5.0 nos três; `origin/main` em 0.1.0. A publicação só acontece no push da `homolog`, e o MR é para a `develop`. O registro não foi consultado (sem credencial nesta sessão).
- Ordem de release no fragmento (publicar 0.6.0 antes de promover à `homolog` a `develop` com o K-545; o front fixa a 0.6.0 depois) segue a ADR 0034 (back antes do front). Dependências internas são `workspace:*`; nada mais a mudar no back.

## Achados

- A1 (recomendado) packages/contratos/src/origem.ts:118 · JSDoc e fragmento dizem que o export sai "na próxima versão que quebrar o contrato", e a 0.6.0 já quebra; tirar o export (front sem uso) ou dizer "depois da 0.6.0".

## Entregar × commits

- E1.304: `a7d33f01` cobre os três `package.json` e o fragmento pedidos no brief. Nenhum item pendente.

## Parecer

Aprovado em `a7d33f01`.
