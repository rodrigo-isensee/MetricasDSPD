---
tipo: revisao-seguranca
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k668-ap-projeto-b2
commit: 199b30cd47301622618d68d3767d90dbcaf272ae
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-27
---

# Review de segurança: 113-como-ler-para-leigos, K-668 B2, revalidação por delta (E18.465)

Gatilhos: contrato público da API (`docs/api/openapi.json`) e versão dos pacotes (`R-SEGURANCA`). A rodada anterior (E18.424, aprovado em `9d6330270`) fica no git.

## Resumo

Aprovado. Delta lido com `forge-check parecer delta` no intervalo `9d6330270..199b30cd4`. No domínio entram quatro arquivos:

- **`docs/api/openapi.json`** (commit `199b30cd4`): o item do parâmetro `projeto` de `/api/apontamento` passa de `pattern ^\d{1,12}$` para `anyOf` com esse padrão ou o `enum` `["sem-projeto"]`, ainda com `maxItems: 200`. É o espelho do esquema que já foi revisado (`packages/contratos/src/apontamento.ts:159`, `z.union([idNumerico, z.literal(ID_SEM_PROJETO)])`). Não entra campo novo, e o parâmetro não traz pessoa nem texto livre. `pnpm run openapi:verificar` na worktree responde "openapi.json em dia", então o documento gerado bate com o código.
- **`packages/{contratos,metricas,mock}/package.json`**: a versão vai de 0.8.0 para 0.9.0, e só o campo `version` muda. O merge `cf003acd2` traz a `chore/118-pacotes-0.9.0` (`9547d9e56`, que mexe nos três `version` e num changelog). `pnpm-lock.yaml` não muda no intervalo e nenhuma dependência entra.
- O restante do merge é igual ao da base `origin/develop` (`1244d3986`), segundo a ferramenta. A garantia desses arquivos é a catraca do CI. Fora do domínio ficam um changelog e `apontamento.test.ts`.

O ramo SQL (`repositorio.ts`), o GRANT por coluna e a validação 400 não mudam no delta. Os achados da rodada anterior: nenhum.

Suíte: a suíte inteira fica com o CI do push de `199b30cd4`. Localmente rodei só a verificação do contrato (acima), porque o lote integrado estava parado (pid morto).

## Riscos aceitos e ferramentas

Nenhum risco aceito. `gitleaks git --redact` em `9d6330270..199b30cd4` (10 commits): nenhum vazamento. A trava de dependências não muda, então a auditoria de dependências não tem nada novo para olhar.
