---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-equipe-nome-front
commit: b4b95fa5cdafe19bc93750d26543a10f303e82f8
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 1
data: 2026-11-19
---

# Parecer de QA - front das equipes só do setor escolhido (E2.325)

Head `b4b95fa5` (worktree `urg-equipe-nome-front`, pacotes 0.3.0). Mudança lida: `cascataSetor.ts`, `useFiltros.ts` (`comCascata` em leitura e `aplicar`), `BarraFiltros.tsx` (só o aviso de quem saiu), `setor.test.tsx`, `cascataSetor.test.ts`. Sem PR nem check-run `bateria`: a suíte inteira fica para o CI do PR. Por instrução (máquina carregada), a suíte do web não foi rodada aqui; só os arquivos de `web/src/features/filtros`, um de cada vez.

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Com setor escolhido, a lista de Equipe traz só as dele | `setor.test.tsx` "com setor escolhido, a lista de Equipe mostra só as equipes dele"; `cascataSetor.test.ts` "com setor escolhido..." | equipe sem setor fica fora; vários setores somam | ok |
| Sem setor, todas as equipes | `cascataSetor.test.ts` "sem setor escolhido" (`[]` e `undefined`) | vazio | ok |
| Resposta sem `setorId` em nenhuma equipe não restringe a lista (contrato 0.3.0, campo opcional) | `cascataSetor.test.ts` "resposta sem a relação" | campo ausente | ok; mutante (c) cai |
| Trocar o setor tira a equipe de outro setor e o anúncio acessível avisa | `setor.test.tsx` "ao trocar o setor..." (`role=status`: "Plataformas Web saiu da seleção") | anúncio | ok; mutante (d) cai |
| Remover o chip de um de dois setores tira a equipe que era só dele | `setor.test.tsx` "remover o chip de um de dois setores..." | caminho do chip | ok; ver mutante (a) |
| Link `?setor=plataformas&equipe=eq-corp`: URL corrigida, sem chip de equipe | `setor.test.tsx` "link com setor e equipe de outro setor..." | caminho do link | ok; mutante (b) cai |
| Sustentação (Acelerato) não sofre a cascata, mesmo com `setorId` | `setor.test.tsx` "Sustentação (Acelerato)..." | BusinessMap e Acelerato separados | ok |

## Execução (um arquivo por vez, `TZ=UTC`, `--maxWorkers=2`), todos rc=0
cascataSetor 4/4, setor 27/27, buscaPendente 5/5, codec 21/21, duas-fontes 19/19, filtros-componentes 68/68, filtros-url 9/9, k039 4/4, memoria 3/3, paineis 2/2, periodo 3/3, qa-f6-tipo-produto 2/2, useFiltros 25/25.

## Mutação (cópia em `$TMPDIR/mutqa325`, árvore do autor intocada)
| Mutante | Resultado |
|---|---|
| (a) `aplicar` sem `comCascata` (só o ramo do chip/definir) | sobrevive: setor.test.tsx 27/27 rc=0. O corte na leitura já tira a equipe do estado e da URL lida; a camada em `aplicar` é redundante para o que a tela mostra |
| (a') `aplicar` e leitura sem `comCascata` | morre: 3 testes caem (trocar setor, remover chip, link), rc=1 |
| (a'') `comCascata` neutra | morre: os mesmos 3 testes, rc=1 |
| (b) leitura sem `comCascata` (link) | morre: "link com setor e equipe de outro setor..." cai, rc=1 |
| (c) `temRelacao` sempre `true` (restringe sem relação) | morre: `cascataSetor.test.ts` "resposta sem a relação" cai, rc=1 (o `setor.test.tsx` passa 27/27: a guarda só está no unitário) |
| (d) sem o aviso de quem saiu | morre: "ao trocar o setor... anúncio acessível avisa" cai, rc=1 |

O pedido (a) do brief (não aplicar ao remover o chip) cai quando se tira a cascata dos dois pontos (a', a''), não só de `aplicar`: o sobrevivente de (a) é camada dupla, não buraco de comportamento observável.

## Anúncio acessível
Ao trocar o setor pelo diálogo, `role=status` diz "Equipe X saiu da seleção: não pertence ao setor escolhido." (teste e mutante (d)). Ao remover o chip do setor ou abrir link, a equipe sai sem anúncio (`BarraFiltros.tsx`: o aviso só nasce em `definirComAviso`; `envolver` o limpa). Ver A1.

## Vermelho antes do verde
Rodei a prova por mutação acima (cada regra nova tem mutante que a derruba); o `forge-testes --vermelho` não existe neste repositório e não foi rodado contra a base.

## Achados
- A1 (recomendado) web/src/features/filtros/BarraFiltros.tsx:213 · equipe que sai pela remoção do chip de setor ou pelo link some sem anúncio acessível (só o diálogo avisa); leitor de tela não sabe que o filtro mudou. Virar cartão baixo, sem teste hoje.

## Observação
Sem achado bloqueante. Sem gatilho de segurança; nenhum dado de pessoa envolvido (ids e nomes de equipe).
