# Estado antes do terceiro desligamento do WSL (2026-11-20, 09:00)

Este arquivo substitui os estados anteriores de hoje.

## Agente em voo
O QA E2.597 (delta da F2) está rodando e pode cair. Se cair, refazer com docs/briefs/110-ship-to-production-qa-engineer-101.md. Antes, apagar e2e/tests/tmp-qa-e2597.spec.ts na worktree front-f2, se tiver sobrado.

## Back (develop 08ec989de)
- Back completo para a 0.4.0, sem promoção: lote 3, K-215, K-088 com K-432, K-431, K-433, K-435 com K-442 e K-443 (docs).
- Passo 1 da 0.4.0, plano E2.347: merge da develop na fix/110-visao-geral-real (worktree /home/rodrigoisensee/MetricasDSPD-wt/visao-geral-real, head 1fefee4b) feito sem commit, com MERGE_HEAD e um conflito só: docs/contratos/metricas/VISAO_GERAL.md, página gerada. Na volta: node-backend resolve, de preferência regenerando com docs:gerar, e o assistente commita.
- Passo 2: o tech-lead faz a troca de versão para 0.4.0 num commit só no topo dessa branch (pacotes contratos, metricas e mock em 0.3.0 hoje; changelog), abre o MR e promove. Depois disso, o PR de release homolog para main, que é do dono.
- Depois da 0.4.0: B1 (!80), K-146 passo 1, K-439.

## Front
- Na homologação: lotes A e B.
- Fila do assistente, que ele relança na volta:
  1. lote C com o K-438;
  2. F6a;
  3. K-436 com a F9a (e99decc6, aprovada).
- F2 (feature/ux-ocultar-lembrado, 4485fdf no remoto):
  - UX E2.598 aprovado.
  - Review E2.596 reprovado com A4 bloqueante: o Desfazer de um cartão que já estava no padrão apaga o padrão (ProvedorPainelPreferencias.tsx:194). A correção é o Aviso guardar o padrão e a visita de antes e o Desfazer os restaurar, com teste da sequência padrão [o5], Mostrar O5 nesta visita, Ocultar O5, Desfazer, terminando em ['o5'].
  - Próximo passo: depois do QA E2.597, segunda volta ao react-frontend com o A4 e o que o QA achar.
- Cartões novos: K-444 (13 links sozinhos com 44 px), K-445 (F2b nas Preferências) e K-446 (Desfazer com cronômetro e Mostrar sem rótulo).

## Esperando o dono
- K-211 V2, logo depois da coleta de 2026-11-21 às 06:00.
- K-435: levar ao DevOps da Unifique o texto da seção 6 de docs/devops/110-k435-e2e-ci.md.
- O12: número do campo Responsabilidade do atraso e os valores (Q-099-14 = D).

## Para retomar
1. Ler as respostas novas do assistente (fila910 e a volta do QA).
2. Refazer o E2.597, se tiver caído.
3. Segunda volta da F2.
4. Passo 2 da 0.4.0 com o tech-lead.
A última etapa registrada é a E2.598.
