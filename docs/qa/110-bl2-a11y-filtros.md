---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-bl2-a11y-filtros
commit: fb5a5b491950c3faabddadacd6500b12821e1499
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - lote 2 do backlog no front, K-300 e K-338 (E2.413)

Head `b3a7a9eb` (merge da develop do front sobre `b769ae0`, o único commit próprio: `FiltroEquipeBloco.tsx` e `equipe.test.tsx`). Não há especificação de UX com `CA-n` para estes dois cartões; as obrigações vêm do texto de K-300 e K-338 no `KANBAN.md` (D1, D2, D3 e A7 do K-338). Sem PR: a suíte inteira fica para o CI do PR. Plano antecipado inexistente (correção sem especificação nova); os testes do autor foram lidos depois do código, sem independência.

K-338: o pedido registra que já estava no código pelo K-336. O diff do lote não toca `FiltroMulti.tsx`; o QA confirmou o comportamento por teste e por mutante, não por diff.

## Execução (um módulo por vez, vitest do web, sem a suíte inteira)
- `src/features/operacional/resumo/`: 5 arquivos, 103 testes, todos passam.
- `src/features/filtros/`: 13 arquivos, 193 testes, todos passam.
- Ambiente: a worktree não tinha `node_modules`; usei links temporários para o `node_modules` da worktree `front-resumo` (mesmo `pnpm-lock.yaml`, md5 `f399960c`) e os removi ao fim. `git status` final da worktree sem arquivo rastreado alterado.

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| K-300: região viva do Equipe existe desde o carregando e é o mesmo nó quando chega o vazio | `equipe.test.tsx` "a região existe já no carregando e é o mesmo nó quando a mensagem de vazio chega" | nó estável entre estados | ok (M1 derruba) |
| K-300: com opções a região fica montada e vazia, o filtro fora dela | "com as opções carregadas a região segue montada, vazia, e o filtro fica fora dela" | vazio; controle fora da região | ok (M1 derruba) |
| K-300: erro segue no `alert`, sem duplicar na região | "o erro continua no alert e a região estável não o duplica" | erro x região | ok (M1 derruba) |
| K-338 D1: só a lista que tinha o foco o recupera | `filtros-componentes.test.tsx` "só a lista que tinha o foco o recupera..." e "foco que saiu da lista durante a tentativa não volta" | foco em outra lista | ok (M3 derruba os dois) |
| K-338 D1: foco sem destino segue contado | "foco que foi ao vazio (sem destino) segue contado na lista" | foco perdido | ok (M2 e M3 derrubam) |
| K-338 D2: "Tentando de novo" em região viva | "Tentando de novo é anunciado na região viva (D2)" | região vazia antes | ok; leitor de tela real (NVDA, VoiceOver) não conferido |
| K-338 D3 e A7: lista vazia sem botão deixa o foco na região de vazio | "lista vazia sem botão depois da tentativa deixa o foco na região de vazio" | tabindex -1; não cair no body | ok (M2 e M3 derrubam) |
| K-338 A5: com opções o foco vai ao campo de busca | "com opções depois da tentativa, o foco vai ao campo de busca" | busca x região | ok (M2 e M3 derrubam) |
| Teclado: Enter abre o filtro com erro e o foco vai ao Tentar de novo | "só com teclado: Enter abre o filtro com erro..." | só teclado | ok (M2 derruba) |
| Acessibilidade automática (`@axe`) | não rodada neste escopo | n/a | não medida |

## Mutação (temporária, restaurada com `git show HEAD:<arquivo> > <arquivo>`, `git status` limpo depois de cada uma)
- M1 `FiltroEquipeBloco.tsx`: o `<div role="status" aria-live="polite" data-testid="regiao-equipe-...">` trocado por `{anuncio}` solto (sem a região viva). `equipe.test.tsx`: 5 testes caem (os 3 novos do K-300 e os 2 antigos "carregando: o botão fica desabilitado..." e "vazio: botão desabilitado..."). Morto.
- M2 `FiltroMulti.tsx:137`: `?.focus()` trocado por `?.blur()` (o foco volta ao body ao fim da tentativa). `filtros-componentes.test.tsx`: 6 testes caem (4 de "foco ao fim da nova tentativa", "só com teclado: Enter abre o filtro com erro..." e "durante a nova tentativa o botão fica..."). Morto.
- M3 `FiltroMulti.tsx:136`: guarda `&& focoNaLista.current` removida (todas as listas puxam o foco). 5 testes caem (os da D1, D3 e A5). Morto.
Vermelho antes do verde por mutante: os testes novos do K-300 e os do K-338 falham sem a região e sem o foco; o `forge-testes --vermelho` não se aplica (repositório do front, sem base de teste separada).

## Pendências sem bloqueio
- D2 do K-338 (conferir com NVDA e VoiceOver) é verificação manual, fora do que o vitest prova.
- Acessibilidade automática (`@axe`) e o E2E `resumo-equipe.spec.ts` (o `test.skip` do CA-6, A2 do K-300) ficam para o CI do PR; o diff do lote não os toca.

## Delta (b3a7a9eb..fb5a5b49): textos do leitor de tela (E2.431)
Escopo incremental: nomes acessíveis sem `aria-label` no "Tentar carregar X de novo", "Tentando de novo..." dito só pela região viva, "N opções" sem `aria-hidden`, frase das marcações fora da busca, "Limpar equipes/setores", aviso consolidado do Equipe em região `status` sempre montada (A6). Testes ajustados pelo autor no mesmo delta; lidos depois do código.
- `src/features/operacional/resumo/`: 5 arquivos, 103 testes, passam. `src/features/filtros/`: 13 arquivos, 193 testes, passam (um módulo por vez, `node_modules` da própria worktree).
- Mutantes (restaurados com `git show HEAD:<arquivo> > <arquivo>`; `git status` sem `web/` alterado):
  - MA `FiltroEquipeBloco.tsx`: o aviso consolidado deixa de estar em `role="status"` (div sem role). `equipe.test.tsx`: cai "CA-4 e CA-5: com duas equipes há o aviso consolidado..." (o `closest('[role="status"]')`). Morto.
  - MB `FiltroEquipeBloco.tsx`: a região viva `regiao-equipe-*` perde `role` e `aria-live`. `equipe.test.tsx`: 3 testes caem ("carregando: o botão fica desabilitado...", "vazio: botão desabilitado...", "a região existe já no carregando e é o mesmo nó..."). Morto.
- Não medido: leitor de tela real; `@axe` e E2E ficam para o CI do PR. Sem achados.
