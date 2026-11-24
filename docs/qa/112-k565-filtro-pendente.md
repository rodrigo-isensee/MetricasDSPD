---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k565-filtro-pendente
commit: feda25cd3c0a85366bc34299a06bc613a798307a
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-565 (filtro perdido em máquina lenta: busca pendente vale até a navegação, não por relógio)

Diff conferido contra a base 9084c835: dois arquivos, `web/src/features/filtros/buscaPendente.ts` e seu teste. Defeito classe N, sem gatilho de segurança, sem contrato de API tocado. Sem plano antecipado (correção sem especificação nova). A obrigação é a do cartão: a segunda ação do usuário (troca de cadência) depois de um filtro não pode desfazer o filtro, por mais lento que seja o render.

## Critério → teste → resultado

| Obrigação                                                        | Prova                                                                                    | Fronteira protegida         | Resultado                       |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------- | ------------------------------- |
| Filtro mantido com segunda ação depois de mais de 3 s sem render | `buscaPendente.test.ts` "K-565: a pendente não expira por relógio" (timers falsos, 60 s) | prazo fixo de 3 s removido  | vermelho na base, verde no head |
| Navegação normalizada (URL nunca registrada) descarta a pendente | "URL renderizada que o app nunca registrou"                                              | URL desconhecida            | vermelho na base, verde no head |
| Navegação interrompida expira por contagem, não por tempo        | "rede de segurança" (`MAX_CONSULTAS_SEM_AVANCO` = 20 leituras, a 21ª expira)             | limite exato 20/21          | vermelho na base, verde no head |
| Ação encadeada mantém intermediárias                             | "segunda ação encadeada"                                                                 | duas pendentes em sequência | verde                           |
| IF-I05 E2E sob CPU lenta mantém o filtro na URL final            | `e2e/tests/intensivo-filtros.spec.ts` IF-I05, 3 repetições, 1 worker                     | CPU 6x e 24x                | 3/3 a 6x; 3/3 a 24x             |

## Execução

- `vitest run src/features/filtros --maxWorkers=2` (worktree): 12 arquivos, 186 testes, 0 falhos.
- IF-I05 a 6x (spec original, `--repeat-each=3 --workers=1`, projeto chromium, `E2E_SEM_ALT=1`): 3 passed (5,1 s, 5,2 s, 5,4 s); o `expect.poll` do teste exige a URL final `cadencia=semanal&equipe=fluig`.
- IF-I05 a 24x: cópia da pasta `e2e` em diretório temporário (spec com `rate: 24` só no IF-I05, worktree intocada), 3 repetições, 1 worker: 3 passed (13,7 s, 16,7 s, 12,8 s), mesma exigência de URL final.
- Vermelho antes do verde (cópia por `git archive`, `buscaPendente.ts` da base + só o `export` de `MAX_CONSULTAS_SEM_AVANCO` para o módulo carregar): `Tests  3 failed | 5 passed (8)`; caem o teste de relógio (`expected '' to be '?equipe=fluig'`), o da URL não registrada e o da rede de segurança. No head: 8 de 8.

## Mutação no diff (cópia por `git archive`, 7 mutantes, suíte `src/features/filtros`)

| Mutante                                     | Resultado                                                                                      |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `consultas > MAX` para `>=`                 | morreu (1 falha)                                                                               |
| remover `                                   |                                                                                                | !aguardando` | morreu (1 falha)                                                                                                      |
| remover o ramo `ultima` em `registrarBusca` | morreu (6 falhas)                                                                              |
| remover `consultas += 1`                    | morreu (1 falha)                                                                               |
| remover `anteriores.delete(search)`         | sobreviveu: equivalente (a guarda `pendente.search === search` já devolve a busca renderizada) |
| remover `pendente.search === search         |                                                                                                | `            | sobreviveu: equivalente pelo mesmo motivo (o `delete` já exclui essa busca de `anteriores`); equivalentes só isolados |
| remover `pendente.pathname !== pathname     |                                                                                                | `            | sobreviveu: guarda sem teste (A1)                                                                                     |

Achado A1 da rodada anterior (guarda de rota sem teste): resolvido em feda25cd3; o teste agora lê `buscaVigente` antes de registrar e o mutante de rota morre. Sem achados abertos.

## Observações

- Carga da máquina: lotes de outros agentes mantiveram a carga de 1 min entre 3,4 e 7,5. Esperei abaixo de 4 antes das rodadas de e2e a 24x; a primeira rodada do IF-I05 a 6x começou com leitura de 5,7 e algumas rodadas curtas de vitest (1 worker) da mutação e do vermelho começaram entre 4,2 e 5,0. Todos os resultados saíram como esperado, sem sinal de instabilidade.
- Chamadores: `useFiltros`, `useParametroLocal` e `useVisaoOperacional` leem `buscaVigente` antes de `registrarBusca`, então o caso `ultima` nulo na primeira escrita não ocorre no app.
- `VALIDADE_MS` segue exportado só para o FiltroMulti; fora do escopo.
- A suíte inteira fica para o CI do PR; sem PR ainda.

## Revalidação (E1.389): feda25cd3 sobre d82ff3e36

Delta (`forge-check parecer delta`): `buscaPendente.ts`, `useFiltros.ts` e seus testes (`informarRenderizada`, efeito em `useFiltros`, contagem de leituras que recomeça quando a renderizada avança). Resultado: aprovado, 0 bugs.

| Obrigação                                               | Prova                                                                                                                                             | Fronteira protegida                            | Resultado                       |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------- |
| Voltar depois de a pendente renderizar não a ressuscita | `buscaPendente.test.ts` "K-565: Voltar depois de a pendente renderizar..." e `useFiltros.test.tsx` "depois de mudar o filtro e apertar Voltar..." | `anteriores` com a URL do Voltar               | vermelho na base, verde no head |
| Contagem recomeça ao avançar para intermediária         | "a contagem de leituras recomeça..."                                                                                                              | 20 leituras, avanço, 20 leituras, a 21ª expira | vermelho na base, verde no head |

- `vitest run` dos dois arquivos com `--maxWorkers=2`: 2 arquivos, 36 testes, 0 falhos, nos dois repositórios (back feda25cd3, front 9d1057f; mesmo diff).
- Vermelho (cópia por `git archive` de d82ff3e36 + os dois testes do head + `informarRenderizada` vazio só para o módulo carregar): `Tests  3 failed | 33 passed (36)`; caem os 2 de `buscaPendente` e o de `useFiltros` com Voltar.
- Mutação (cópia por `git archive` de feda25cd3, 7 mutantes):

| Mutante                                                           | Resultado                                                                                                                           |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| remover `pendente.search === search`                              | sobreviveu: equivalente (`registrarBusca` faz `anteriores.delete(search)`, então `anteriores.has` já é falso para a busca pendente) |
| `!pendente.anteriores.has(search)` para `false`                   | morreu (1 falha)                                                                                                                    |
| remover `pendente.pathname !== pathname`                          | morreu (1 falha); fecha o A1                                                                                                        |
| remover `if (mudou) pendente.consultas = 0`                       | morreu (1 falha)                                                                                                                    |
| `mudou` invertido                                                 | morreu (2 falhas)                                                                                                                   |
| remover a chamada `informarRenderizada` no efeito de `useFiltros` | morreu (1 falha)                                                                                                                    |
| deps do efeito `[]`                                               | morreu (1 falha)                                                                                                                    |

- E2E do Voltar com filtro: sem spec que cubra (IF-B40 trata só Voltar com URL inválida); o Voltar com filtro está provado no teste de `useFiltros` com `MemoryRouter` e `navigate(-1)`. Não rodei e2e.
- Carga: rodadas começaram com a carga de 1 min entre 3,2 e 3,8; a do vermelho começou com 7,0 (lotes de outros agentes), só vitest com 2 workers, sem instabilidade.
