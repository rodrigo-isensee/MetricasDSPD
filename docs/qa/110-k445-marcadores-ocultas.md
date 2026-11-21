---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: feature/ux-marcadores-ocultas
commit: a997451d8a158615a189ee15e427782ab48dfc42
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - Marcadores de métricas ocultas nas Preferências (K-445 F2b, E2.3)

Head testado: `2d890f8` (worktree `front-f2b`, repositório do front). Obrigação de origem: item U2 da linha F2 de `docs/ux/110-k074-k075-fatias.md` ("item Marcadores de métricas ocultas: mostrar / esconder nas Preferências; padrão mostrar; a linha do topo continua informando a contagem"). Execução local no chromium, de dentro de `e2e/`, 1 worker, só os specs pedidos; a suíte inteira fica para o CI do PR (sem PR ainda). Sem commit, sem o pronto. Mutante e checagem da base feitos na própria worktree e revertidos (`git status` limpo de alterações de código ao fim).

## Execução
`npx playwright test --project=chromium --workers=1 tests/preferencias.spec.ts tests/ocultar-lembrado-k074-f2.spec.ts`: 22 passaram, 1 falhou (F2-A1, ver A1). Reexecução só do `ocultar-lembrado-k074-f2.spec.ts`: 3 passaram, 1 falhou (mesma falha, determinística).

## Critério -> teste -> resultado
| Obrigação (U2) | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Esconder nas Preferências faz o marcador sumir do painel | `preferencias.spec.ts` PREF-16 (`marcador-oculta-O3` e `metrica-O3` com contagem 0) | marcador x opção | ok |
| A linha do topo segue contando | PREF-16 (`faixa-ocultas` contém "1 métrica oculta: O3" com a opção em Esconder) | contagem sem marcador | ok |
| Recarregar mantém a escolha | PREF-16 (`page.reload()`: faixa segue, marcador segue ausente) | persistência (chave própria `CHAVE_MARCADORES`) | ok |
| Voltar a Mostrar devolve o marcador | PREF-16 (radio Mostrar, painel mostra `marcador-oculta-O3`) | reversão | ok |
| Padrão é Mostrar | PREF-16 (`radio Mostrar` marcado de início); `fonte.test.ts` (ausente/ilegível vira mostrar) | vazio, valor desconhecido | ok (lido no diff de testes; não reexecutei o vitest) |
| Ocultar lembrado (F2a) não regride | `ocultar-lembrado-k074-f2.spec.ts`: 3 de 4 | visita x padrão | F2-A1 corrigido (teste velho da F5), 4 de 4 |

Conferência à mão do fluxo (esconder some os marcadores, contagem do topo segue, recarregar mantém, voltar a mostrar devolve): feita pelos passos do PREF-16, que percorre exatamente essa sequência; não abri navegador interativo.

## Mutante (ignorar a opção)
`CartaoMetrica.tsx`: `if (oculto && !marcadoresVisiveis) return null` virou `if (false && oculto && !marcadoresVisiveis) return null`. Resultado: PREF-16 falhou em `toHaveCount(0)` do `marcador-oculta-O3` (esperado 0, obtido 1). Mutante morto; arquivo restaurado com `git checkout HEAD --`.

## Base x head (F2-A1)
Com `web/src` restaurado ao pai (`2d5ad93`), F2-A1 falha do mesmo modo (3 passaram, 1 falhou). Logo não é regressão deste diff (que não toca esse caminho). No parecer da F2a (`110-f2-ocultar-lembrado.md`) o spec passava no head `b8acc01`; a quebra veio entre aquele head e o `2d5ad93`.

## Revalidação (E2.8)
Head `a997451` (merge da F5 corrigida; o commit `b78bf32` ajusta F2-A1 para confirmar o "Mostrar todas" antes de esperar a faixa sumir). F2-A1 era teste velho da F5, não defeito de produto. Mesmo comando, de `e2e/`, chromium, 1 worker: 23 passaram, 0 falharam (ocultar-lembrado-k074-f2 4/4, preferencias 19/19, PREF-16 incluso). Bug K445-f2a1 fechado. A suíte inteira fica para o CI do PR.

## Resultado
Aprovado. Sem achados abertos.
