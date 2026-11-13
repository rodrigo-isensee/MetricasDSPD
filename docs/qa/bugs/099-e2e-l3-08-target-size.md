# 099-e2e-l3-08 - axe target-size no leia-junto-o15 (e2e L3-08), não reproduzido
- Severidade: média (falha intermitente de CI que bloqueia merge; nenhuma regressão de produto provada)
- Responsável sugerido: react-frontend (se virar defeito de layout do leia-junto) ou devops-engineer (se for ambiente do runner)
- Ambiente: CI run 43156161503 (pull_request, head b125e941, job e2e-parte 2/2); reprodução local em WSL2, Chromium 1248, projeto `chromium`, `CI=1`, build `VITE_FONTE=mock`

## Passos para reproduzir
1. Worktree `/home/rodrigoisensee/Metricas/MetricasDSPD-041b`, `git checkout --detach <sha>`.
2. `cd e2e && CI=1 E2E_PORTA=4183 E2E_SEM_ALT=1 pnpm exec playwright test tests/operacional-lote3.spec.ts:142 --project=chromium --retries=0`
3. Repetição sob carga: o mesmo com `--repeat-each=12 --workers=3`.

## Resultado esperado
L3-08 passa (zero violações bloqueantes do axe).

## Resultado obtido
No CI, no head b125e941 (merge do PR 347 com a develop 696ca87c), falhou na 1ª tentativa e no retry: `target-size` (serious), 1 nó, alvo `div[data-testid="leia-junto-o15"] > .gap-x-3.list-none.p-0 > li:nth-child(3) > a`. Esse é o link "O17 Defeitos por causa raiz e sistema · visão Sustentação, fonte Acelerato" (texto longo, quebra de linha dentro da lista flex-wrap). Os outros 390 testes da parte 2/2 passaram.

Local, NÃO reproduziu em nenhum sha:
| sha | o que é | L3-08 local |
|---|---|---|
| 96d9b69f | base do PR (develop sem o 344) | passou |
| 15a34f64 | PR antes do update-branch (CI verde) | passou |
| b125e941 | head que reprovou no CI | passou (1x) e 12 de 12 em `--repeat-each=12 --workers=3` |
| d4edc6d1 | develop atual | passou |

Com `--workers=8 --repeat-each=6` a máquina local saturou e o arquivo inteiro falhou por timeout (32 de 60), sem o `target-size`: ruído de carga, não serve de prova.

## Diagnóstico
- A develop NÃO está com a falha: d4edc6d1 passa local, e as execuções de PR do CI com o 696ca87c dentro (6555837b run 43156478157, 7aa11c56 run 43156778618) passaram o e2e completo, L3-08 incluso.
- Nenhum commit entre 96d9b69f e d4edc6d1 toca `LeiaJunto.tsx`, `tokens.css` (`.alvo`) nem o catálogo do O15 (o último commit em `LeiaJunto.tsx` é 96d9b69f, que só tirou o selo). O diff 96d9b69f..1525bed8 do L4 é só texto: `CatalogoPage.tsx`, `catalogo/linhas.ts`, `complementares/notas.ts`, `estrategico/notas.ts`, `tatico/notas.ts`, testes e `e2e/tests/complementares.spec.ts`. Não há commit culpado provado.
- O 696ca87c (PR 344) mexe em `nucleoMock.ts`, `BarraFiltros.tsx`, `useFiltros.ts` e códec de filtros; não tocam o leia-junto. Combinação PR + develop não explica a falha: o mesmo conteúdo passa local.
- Hipótese mais forte: falha de ambiente/medição do runner, não de produto. O link do 3º item é o único longo, em linha que quebra (`flex-wrap`, `gap-x-3`, sem espaçamento vertical entre linhas), então o `target-size` do axe depende da geometria e da fonte no instante da medição; a parte 2/2 levou 18,8 min (lenta), e os dois ataques (tentativa e retry) caíram na mesma carga. Isso NÃO foi provado: o contexto de erro e o screenshot do CI mostram só o topo da página, sem a caixa do link.
- Evidência baixada: artefato `e2e-relatorio-2` do run 43156161503 (trace.zip e error-context.md da tentativa e do retry).

## Próximo passo recomendado
1. Reexecutar o job e2e do PR 347 (`gh run rerun --failed`, ação do tech-lead); se passar, registrar o flake como cartão (média) e seguir.
2. Se a falha voltar no CI, abrir o `trace.zip` (`pnpm exec playwright show-trace`) e medir a caixa do link do 3º item no instante do axe; a correção provável é do react-frontend (dar `py` ou `gap-y` ao `ul` do `LeiaJunto.tsx` para os alvos de linhas quebradas ganharem folga de 24 px, ou o texto do 3º link mais curto).
3. Não marcar `skip` nem relaxar o axe para passar.

## Evidência
- Log: `gh run view 43156161503 --log-failed`.
- Estado final da worktree: branch `fix/099-l4-textos-sem-simulado`, `git status` vazio, nada editado, nenhum commit feito por este diagnóstico.
