---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/k428-reporter-playwright
commit: c10058c2b95d9c4a5f267ed1e85476ba8306232c
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: K-428 do front, `@playwright/test` em versão exata (E2.217)

Commit `c10058c` (`fix(e2e): @playwright/test exato em 1.64.1, igual ao core (K-428)`), 2 arquivos, +10 −10, lido com `git show`. `e2e/package.json:30` passa de `^1.64.1` para `1.64.1`; o `pnpm-lock.yaml` muda só `@playwright/test` e `playwright` de 1.65.1 para 1.64.1 (importer, `packages` e `snapshots`), sem outra resolução tocada.

Ferramentas citadas, sem refazer: prova do assistente, COMP-01 com o reporter do config, 8 passed, rc 0, sem `TypeError`; CT-65 do Apontamento com um caso vermelho só pelo target-size do K-416, que não está na `develop` do front (fora deste diff). O front não tem CI com jobs: não há CI de head para citar (mesma pendência do `110-front-raiz.md`).

## A correção é a certa?

**Sim, versão exata em vez de subir o override.**

- **Causa.** O 1.65.1 entrou na regeneração do lockfile da raiz nova do front (`71473f3`): o `^1.64.1` deixou o pnpm resolver 1.65.1, enquanto o override `playwright-core: "1.64.0"` (`pnpm-workspace.yaml:10`) prende o core. O `playwright` 1.65.1 chama `codeFrame` do core, que o 1.64.0 não tem: o `TypeError` do reporter html.
- **Subir o override para 1.65.x** mudaria o core de todos os consumidores e a revisão do navegador (o `browsers.json` vem do core; hoje chromium revisão 1248, 156.0.8078.4), com novo `playwright install` no ambiente e risco de mudança de renderização nos casos visuais e de acessibilidade. É mudança de versão, não correção; fica para uma atualização própria do Playwright.
- **A versão exata** devolve o runner à linha 1.64 do core e impede o caret de puxar outra minor na próxima regeneração do lockfile. Mínima e reversível.

Resta um desalinhamento de patch: o `playwright@1.64.1` declara `playwright-core: "1.64.1"` exato (`node_modules/.pnpm/playwright@1.64.1/.../package.json:48`) e o override entrega 1.64.0. A prova COMP-01 mostra que funciona, e dentro do patch a API é a mesma; mesmo assim é a classe de divergência que causou o K-428 (A1).

## Algo mais usa o core 1.64.0?

Sim, pelo override, e todos ficam iguais ao que eram:

- `@axe-core/playwright@4.14.0`: peer `playwright-core` (lockfile 152-155 e 4818-4821).
- `@mermaid-js/mermaid-cli@12.2.0` → `@mermaid-js/mermaid-zenuml` → `@zenuml/core@3.50.1`: peer opcional `playwright-core` (lockfile 2064-2068 e 6740-6759).
- O `playwright` (runner) do próprio `@playwright/test`.

Nenhum deles muda neste diff. O motivo do override (`bac6dfa03`, no back: peers resolvendo 1.57.0 duplicavam os tipos e quebravam o typecheck do e2e) continua valendo; o diff não o afrouxa. `e2e/scripts/lighthouse.sh`, `setup-chromium-local.sh` e `evidencias-fase-a.mjs` usam o `@playwright/test`/`playwright install`, que seguem o core 1.64.0: navegador coerente com o runner.

## Cabe uma guarda?

Cabe, e barata: um passo no `pronto` do e2e que lê o `pnpm-lock.yaml` e falha se `@playwright/test`, `playwright` e `playwright-core` resolvidos não tiverem a mesma versão (ou, no mínimo, a mesma minor), com teste do ramo de falha. Teria pego o K-428 na regeneração do `71473f3`, antes do QA. É item próprio (código de controle, com mutante declarado), não ajuste deste diff (A2).

## Checklist (leitura)

1. Faz o que o K-428 pede, nem mais nem menos: sim, 1 dependência e o lockfile dela.
2. Regras invioláveis e ADRs: não tocadas. Sem dependência nova.
5. Segurança: as integridades do lockfile são as do registro para 1.64.1; nenhum override de segurança (`tmp`, `uuid`, `basic-ftp`, `katex`) alterado.
7. Teste: o comportamento é o rc do reporter; a prova é a execução COMP-01, não teste novo. A guarda do A2 é o teste que falta para a classe.
9. Commit: Conventional Commits em português, escopo claro. O título diz "igual ao core", mas o core é 1.64.0 (ver A1).

## Achados

- A1 (recomendado) pnpm-workspace.yaml:10 · O runner 1.64.1 declara core 1.64.1 exato e o override dá 1.64.0. Alinhe os três: override para "1.64.1" ou `@playwright/test` em "1.64.0", com lockfile regenerado; o título do commit diz "igual ao core" e não é.
- A2 (recomendado) e2e/package.json:30 · Sem guarda contra a divergência voltar: passo no pronto que falha quando @playwright/test, playwright e playwright-core do lockfile divergem, com teste do ramo de falha; cartão próprio.
