---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k418-e2e-espera
commit: 39fc7ca41ce24e65c1aafc67009eead74b1eeb52
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-22
---

# Review: K-418, SIS-INV-03 em um teste por painel (112-prontos-e-recomendados, E1.303)

Diff revisado: só o delta sobre o K-492, `efb699a8..39fc7ca4`, 1 commit (`test(e2e): SIS-INV-03 em um teste por painel, sem estourar o tempo sob carga (K-418)`), 1 arquivo: `e2e/tests/intensivo-sistemico.spec.ts` (+21 -11). Classe T, só teste; nenhuma linha de código de produção, fora do teto H1.

## Conferência

- **Asserções iguais:** o laço dos 4 painéis (`/operacional?cadencia=semanal`, `/tatico`, `/estrategico`, `/operacional?cadencia=sustentacao`) tem a mesma tabela `[rota, fonte, outra]`, os mesmos passos (`goto`, `prontos`, `abrirMaisMetricas`, `codigos`) e a mesma condição `t.includes(\`Fonte: ${outra}\`)` (`:557-570`). O bloco do EI-SUST (`:573-600`) tem as mesmas duas cargas, o mesmo `semChips`, o mesmo `toBe` dos números e a mesma lista de termos proibidos. Nenhuma linha de asserção mudou de texto.
- **Nenhuma cobertura perdida:** antes, 1 teste com 4 painéis + EI-SUST e um `expect(problemas).toEqual([])` final; agora 5 testes, cada painel com o seu `expect(problemas).toEqual([])` e o EI-SUST com o dele. A listagem confirma os 5: `playwright test tests/intensivo-sistemico.spec.ts --list --grep SIS-INV-03` → `Total: 5 tests in 1 file` (4 em `:557:5` com títulos distintos por rota, 1 em `:573:3`). Ganho de diagnóstico: antes, uma falha no `toBe` do EI-SUST escondia os problemas de fonte dos painéis; agora cada um falha sozinho.
- **Sem aumentar timeout:** nenhum `test.setTimeout`, `test.slow` ou mudança no `playwright.config.ts`; o orçamento de 30 s por teste fica, cada teste com 1 ou 2 cargas de página.
- **Títulos únicos:** o modelo inclui `${rota}`, então os 4 testes gerados não colidem. Referências externas ao SIS-INV-03 (`docs/qa/intensivo-sistemico.md:44`, `docs/qa/bugs/IS-004-...md`) citam o ID, não o título antigo, e continuam valendo.
- **Comentário K-418** (`:548-550`) explica o porquê do corte; legível.
- **Regras invioláveis:** o teste continua guardando "BusinessMap e Acelerato nunca se misturam" na interface, com o mesmo alcance.

## Execução

Não rodei o e2e: a carga de 1 minuto ficou entre 4,48 e 5,89 durante o review (o brief pede abaixo de 4), e o e2e builda o `vite preview`. Cito o autor: 15/15 em 3 rodadas (5 testes x 3). A suíte inteira fica para o CI do PR. Sem guarda nova (classe T, a única condição, `if (t.includes(...))`, só mudou de indentação), sem mutante a declarar.

## Achados

- A1 (recomendado) docs/qa/intensivo-sistemico.md:85 · o registro histórico diz "68 testes" no spec; hoje, com o corte do K-418 (+4), `--list --project chromium` dá `Total: 70 tests in 1 file`. É histórico de rodada, não bloqueia; atualizar na próxima rodada do intensivo do QA.
