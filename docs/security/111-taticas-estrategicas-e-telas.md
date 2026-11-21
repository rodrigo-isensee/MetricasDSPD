---
tipo: revisao-seguranca
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k469-e4-decimais
commit: a00979a449f1d17b9669b0efc0e68919f7cdf897
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-21
---

# Review de segurança: front no contrato 0.5.0 (pedido 111, E4.46, K-469)

Intervalo lido (só leitura): `fa17a6a6..a00979a4` no repositório do front (2 commits, 15 arquivos). O `Revisar-sha` do brief (`604fe7f2`) não existe neste repositório (é do back-end); o commit revisado é a ponta da branch do front.

Gatilhos: cadeia de suprimentos (`pnpm-lock.yaml`, `web/package.json`).

## Detalhe

**Conferido sem achado (evidência):**

- `pnpm-lock.yaml:73-74`, `:104-108`, `:369-376`, `:4544-4555`: a única mudança do lock é `@metricas-dspd/{contratos,metricas,mock}` de `0.4.0` para `0.5.0`, mesmo registro (projeto 893 do GitDev, URL do tarball fixada) e mesmas dependências transitivas (`zod 4.6.7` e os próprios pacotes); nenhuma dependência nova, nenhuma outra versão trocada. O lock tem só 3 URLs de tarball não padrão, as três do 893.
- `web/package.json:25`, `:37-38`: versões exatas, iguais entre si; `metricas` e `mock` seguem em `devDependencies`.
- `.npmrc:1` sem mudança: só o mapeamento do escopo para o 893, sem token. `pnpm-workspace.yaml:4` (`onlyBuiltDependencies`) sem mudança.
- Pacotes instalados (`web/node_modules/@metricas-dspd/*/package.json`): versão `0.5.0`, sem `preinstall`/`install`/`postinstall`, sem `bin`, com `files` restrito; nenhum `child_process`, `process.env`, `fetch` nem URL no `dist` dos três.
- Dado de pessoa: `resultadoO14.porOrigem` (`contratos/dist/schemas.d.ts:3599-3622`) traz só `nome` da origem (6 categorias do campo 49), contagens e tipo; `fluxo.tsx` usa `l.nome` como rótulo de origem, não de pessoa. E4 (`previsao.tsx`) mostra contagem agregada (`iniciadosSemEntregaConcluida`); E9 e EI_FL3 só removem o seletor de tipo. Nenhum campo de pessoa novo chega à tela; nenhum `dangerouslySetInnerHTML`, `href` dinâmico nem armazenamento local novo no diff de produção.
- A1 de `docs/security/110-front-raiz.md` (integridade só em sha1, republicação no 893) continua valendo para `0.5.0`, sem agravamento; segue com o `devops-engineer`.

## Riscos aceitos e ferramentas

Nenhum risco aceito. `gitleaks`, `osv-scanner` e `semgrep` ausentes do PATH (lacuna registrada, não instaladas); auditoria de dependências fica para o CI do front (A4 de `110-front-raiz.md`). Suíte: não rodada aqui (restrição de carga do brief); sem PR, não há CI verde a citar; a suíte inteira fica para o CI do PR.
