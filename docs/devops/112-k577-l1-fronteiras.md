---
tipo: revisao-devops
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/112-k577-l1-fronteiras
commit: bc0137004df7ec88eb60a6be84285c63da44e531
parecer: aprovado
revisor: forge:devops-engineer
data: 2026-11-27
---

# Review de devops: K-577 L1 (fronteiras BM x AC em `tools/fronteiras`)

Aprovado, sem achado bloqueante. Escopo: `git diff origin/develop...HEAD -- .github package.json` mais leitura de `tools/fronteiras/`, `e2e/scripts/gate.mjs` e `scripts/fronteiras.test.sh`. Sem workflow executado; suíte não rodada (carga de 1 min abaixo de 4 na conferência).

## O que muda no pipeline

- `.github/workflows/ci.yml` job `rapida`: passo novo `node tools/fronteiras/verificar-fronteiras.mjs` depois do `typecheck`. Sem `continue-on-error`, sem segredo, sem entrada não confiável; `permissions: contents: read`, `timeout-minutes: 10` e ações fixadas por SHA ficam como estavam. O script só lê texto de `packages/{metricas,mock}/src` e não instala nada.
- Job `build`: só o `name:` do passo do gate muda (texto livre). O comando (`pnpm --filter @metricas-dspd/e2e run gate`) é o mesmo; o `gate.mjs` agora chama também o verificador de `tools/fronteiras` e o hash da base mock no novo caminho.
- `package.json`: `scripts/fronteiras.test.sh` entra no `test:trava`.

## Conferências

- YAML válido (`yaml.safe_load` ok); `package.json` é JSON válido; `prettier --check` limpo em `package.json`, `tools/fronteiras` e `e2e/scripts`.
- Ruleset: nenhum `name:` de job mudou (`rapida`, `testes`, `filtro`, `banco`, `openapi`, `imagem`, `build`, `e2e`, `perf`, `seguranca` intactos). Só mudou nome de passo, que não é check de status. O passo novo roda dentro de `rapida` (check já exigido), então não cria check novo nem pede mudança no ruleset (do dono, `R-CONFORMIDADE`).
- Referências cruzadas: `e2e/package.json`, `gate.mjs` e `packages/provar-empacotado.mjs` apontam para os novos caminhos; nenhum workflow ou script referencia o caminho antigo do `hash-base-mock.mjs`.
- Custo: `verificar-fronteiras.mjs` leva ~0,08 s e `fronteiras.test.sh` ~0,23 s (medido na worktree). Custo de CI desprezível; zero dinheiro (`R-CUSTO`). A checagem corre duas vezes por push (em `rapida` e dentro do `gate` do `build`): redundância barata que dá feedback rápido em `rapida`.
- Nada escreve na `main` (`R-MAIN`); nenhum teste pulado nem check afrouxado (`R-VERIFY`). A mudança em `.github/` aciona a catraca: o PR pode precisar do rótulo `afrouxa-regra` do dono (aviso ao `tech-lead`).

## Achados

- A1 (recomendado) package.json:16 · test:trava tem "&&bash scripts/trava-versao-contratos.test.sh" sem espaço; funciona em bash e passa no prettier, só estética (dono: node-backend).

## Revalidação no head bc0137004 (E1.574)

Desde 08d59b2ca: voltas E1.538 e E1.571 e merge da develop (af8c7c6ac). Aprovado, sem achado novo.

- O diff de `.github/` contra a develop segue sendo só o passo `Fronteiras BM x AC` em `rapida` e o nome do passo do gate em `build` (4 linhas). Nenhum `name:` de job mudou; ruleset intacto. Nada em `.github/` mudou desde o parecer anterior.
- `package.json`: `scripts/fronteiras.test.sh` continua no `test:trava`; a linha só mudou pelo merge da develop.
- `eslint.config.js`: bloco novo para `tools/fronteiras/*.mjs` (`disableTypeChecked`, `projectService: false`), restrito aos `.mjs`; não afrouxa regra de `packages/`. O teste movido para `packages/metricas/src/incidente.ac.test.ts` não ganhou isenção.
- Provas leves (carga alta, só o leve): `verificar-fronteiras.mjs` rc 0 (0,14 s); `fronteiras.test.sh` rc 0, "tudo ok" (1,1 s); vitest de `incidente.ac.test.ts` 23 de 23; eslint de `tools/fronteiras` e do teste movido rc 0; prettier limpo em `tools/fronteiras`, `package.json` e `eslint.config.js`. Pronto, suíte e lint do repositório não rodados (ordem do dono).
- Custo de tempo no CI: segue desprezível (menos de 2 s somados), zero dinheiro (`R-CUSTO`).
- `actionlint` em `ci.yml`: um aviso SC2155 do shellcheck em `ci.yml:221`, fora do diff desta branch (vem da develop); não bloqueia.

## Detalhes

Ferramenta ausente: `actionlint` fora do PATH, não executado; sintaxe conferida por parse do YAML e leitura. Instalação por `scripts/preparar-estacao.sh`. Usadas: `prettier --check`, `yaml.safe_load`, execução de `verificar-fronteiras.mjs` e `fronteiras.test.sh`.

## Riscos e rollback

Risco baixo, só orquestração. Rollback: reverter o commit remove o passo de `rapida` e restaura o gate anterior; sem migração, sem mudança de ruleset.
