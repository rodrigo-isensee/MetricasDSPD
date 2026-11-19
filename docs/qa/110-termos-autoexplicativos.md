---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-termos-autoexplicativos
commit: 34906eeb53cff99a3c0925aecd12deb2da829b0f
parecer: reprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# Parecer de QA - termos autoexplicativos (E2.345)

Especificação: `docs/ux/110-percentis-autoexplicativos.md` (CA-1 a CA-17) e `docs/ux/110-revisao-termos.md`. Worktree `front-termos`, head 34906eeb. Não rodei a suíte inteira (restrição do brief); sem PR e sem check-run `bateria`, ela fica para o CI do PR. Mutantes em cópia descartável em `$TMPDIR` (apagada ao fim).

## Execução, um arquivo por vez (`TZ=UTC pnpm exec vitest run <arquivo>`, todos rc=0)
| Arquivo | Testes |
|---|---|
| `web/src/content/termos.test.ts` | 8 passaram |
| `web/src/components/ui/TermoDica.test.tsx` | 9 passaram |
| `web/src/components/ui/termos-uso.test.tsx` | 4 passaram |
| `web/src/components/ui/ui.test.tsx` | 19 passaram |
| `web/src/features/operacional/termos-o2.test.tsx` | 1 passou |
| `web/src/features/operacional/diaria.test.tsx` | 11 passaram |
| `web/src/features/operacional/ramos.test.tsx` | 15 passaram |
| `web/src/features/ajuda/AjudaPage.test.tsx` | 3 passaram |
| `web/src/features/complementares/previsao*.test.tsx` | não existe (previsão sem teste próprio) |

## Mutantes (cópia em `$TMPDIR`, nome único, apagada)
| Mutante | Resultado | Quem matou |
|---|---|---|
| (a) colunas P50/P85/P95 das tabelas de previsão (`previsao.tsx` 80-82, 96-98, 383-385) voltam a `termo: 'p50'/'p85'/'p95'` | **SOBREVIVEU** | ninguém. Rodei `ramos`, `estados`, `t8-dado-real`, `t15-tamanho-sprints`, `secao`, `TermoDica`, `termos-uso` e `termos.test`: todos verdes (36, 162, 7, 3, 15, 9, 4, 8) |
| (b) `LegendaPercentis` do O2 some (`CartaoO2.tsx:151`, `ref?.status === 'ok'` vira `false`) | morto | `termos-o2.test.tsx`: não acha `legenda-percentis` |
| (c) P90 publicado (`PERCENTIS_PUBLICADOS` + termo `p90`) | morto | `TermoDica.test.tsx` (2 testes CA-14) e `termos.test.ts` (id desconhecido falha alto) |
| (d) texto de P85 novo fora de `termos.ts`, em arquivo fora da lista | morto | `termos.test.ts` CA-17 (sigla em arquivo novo; e cópia literal do texto curto) |

## Critério -> teste -> resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| CA-1, CA-9 (dica "O que é P85?" em tabela) | `termos-uso` CA-9/CA-1; `TermoDica` CA-1/CA-8 | texto padrão da fonte única | ok |
| CA-2, CA-3 (legenda só dos percentis presentes, janela, mínimo 20) | `TermoDica` (LegendaPercentis), `termos-o2` | só P50 e P95; janela por prop (A2) | ok |
| CA-6 (mesmo texto em legenda, dica e Ajuda) | `termos-o2`, `AjudaPage` | fonte única | ok |
| CA-7 (link "O que é percentil?" para `/ajuda#percentis`) | `TermoDica` CA-7 | âncora | ok |
| CA-8 (dica: clique, Esc, foco no gatilho) | `TermoDica` CA-1/CA-8, `componentes.test` | foco mantido | ok |
| CA-10 (número grande, forma expandida) | `termos-uso` CA-10 | texto lido por leitor de tela | ok |
| CA-11 (Pede atenção com dica fora do link) | `termos-uso` CA-11 | gatilho fora do `<a>` | ok |
| CA-12 (legenda "Como a previsão é feita") | `termos-uso` CA-12 | legenda presente | ok |
| A1 do UX (colunas da previsão explicam simulação) | só `TermoDica` A1 (o termo isolado) | uso da dica certa em `previsao.tsx` | **falha de cobertura**: mutante (a) sobrevive |
| CA-14 (nunca P90) | `TermoDica` CA-14 (2), `termos.test` | percentil fora de 50/85/95 | ok (mutante c morto) |
| CA-17 (sem texto à mão fora de `termos.ts`) | `termos.test` CA-17 (2 testes, lista fechada e lista sem sobra) | arquivo novo | ok (mutante d morto) |
| CA-13 (amostra insuficiente) | `termos.test`/`AmostraInsuficiente` não exercitado nos arquivos pedidos | menos de 20 itens | não verificado aqui |
| CA-15, CA-16 (alvo e contraste) | nenhum teste medido (`@axe` não rodado neste pedido) | contraste de `text-texto-2`/`text-xs` | não medido |

## Acessibilidade da Dica
- `aria-describedby`: `TermoDica` A6 prova `toHaveAccessibleDescription(termo('p85').curto)` com a dica aberta; `Dica.tsx:46` liga o gatilho ao texto só quando aberta.
- Teclado: Esc fecha e devolve o foco ao gatilho (`TermoDica` CA-1/CA-8, `componentes.test`). Lacuna: nenhum teste abre a `TermoDica` com Enter ou Espaço (o `button` nativo cobre, mas não há prova); `ui.test` testa Enter e Espaço só na nota metodológica.
- Axe automático (CA-15, CA-16) não rodado: fora da lista do brief.

## Achados
- A1 (bloqueante) web/src/features/complementares/previsao.tsx:80 · Mutante (a) sobrevive: voltar as colunas P50/P85/P95 da previsão (também 96-98 e 383-385) à dica de tempo de ciclo não derruba teste. Falta um teste que renderize T6 e E5 e confira o botão "O que é P85 da previsão de prazo?" e o da quantidade.
- A2 (recomendado) web/src/components/ui/TermoDica.test.tsx:1 · Nenhum teste abre a TermoDica por Enter ou Espaço (CA-8, só teclado); acrescentar um `userEvent.keyboard('{Enter}')` com foco no gatilho.

## Delta E2.350 (commit 9cf29fb6)
`forge-check parecer delta` listou no domínio: `TermoDica.test.tsx`, `previsao-termos.test.tsx` (novo) e `preferencias.test.tsx`. Código de produção não mudou.

| Item | Teste | Resultado |
|---|---|---|
| A1 (uso das dicas da previsão em T6 e E5) | `previsao-termos.test.tsx` (2 testes) | 2 passam (rc=0). Com o mutante (a) (colunas voltam a `termo: 'p50'/'p85'/'p95'`, 9 linhas em `previsao.tsx`) os 2 caem (rc=1). Arquivo restaurado; `git status` sem `previsao.tsx` |
| A2 (Enter abre a dica) | `TermoDica.test.tsx` | 10 passam (rc=0), inclui o novo "A2/CA-8" |
| CA-4 (dia útil lido do glossário) | `preferencias.test.tsx` | 39 passam (rc=0) |

Mutante (a): morto. Os mutantes (b), (c) e (d) seguem mortos (produção não mudou).

Veredito para 9cf29fb6: A1 e A2 resolvidos; nenhum achado aberto. A suíte inteira fica para o CI do PR.
