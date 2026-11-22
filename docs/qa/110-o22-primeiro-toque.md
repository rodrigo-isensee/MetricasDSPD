---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/105-o22-b7c-b8
commit: 2b70daf045a90daf69051cbc539abcfb9ed656f9
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# Parecer de QA - O22 (tempo até a primeira atualização), E2.357

Head testado: e9f14598 (worktree `/home/rodrigoisensee/MetricasDSPD-wt/o22-b7c`, árvore limpa). Escopo: Bug interno fora da carga (P4 = A), O22 real e nota de fora do cálculo (P2 = A). A suíte inteira roda só no CI do PR (nenhum PR citado; máquina carregada).

## Execução (um arquivo por vez, linha de base no head)

| Arquivo                                         | Resultado   |
| ----------------------------------------------- | ----------- |
| `packages/metricas/src/businessmap/o22.test.ts` | 11/11, rc=0 |
| `packages/contratos/src/origem.test.ts`         | 26/26, rc=0 |
| `server/tests/toque-coleta.test.ts`             | 22/22, rc=0 |
| `server/tests/primeiro-toque-leitura.test.ts`   | 3/3, rc=0   |
| `server/tests/primeiro-toque-servico.test.ts`   | 1/1, rc=0   |
| `server/tests/qa-f6-painel.test.ts`             | 6/6, rc=0   |

## Mutação temporária (restaurada e conferida com `git status`: só ficou o `?? docs/security/110-o22-primeiro-toque.md`, de outra etapa)

| Mutante                                                            | Arquivo                                          | Teste que cai                                                                                           | Resultado     |
| ------------------------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | ------------- |
| (a) `EXCLUIR_BUG_INTERNO_DA_CARGA = false`                         | `server/src/modulos/businessmap/toque-coleta.ts` | `toque-coleta.test.ts`: 3 falhas (fila da carga, incremental, portão)                                   | morto         |
| (b1) `autor_pendente` vira `null` (sem toque) no cálculo           | `packages/metricas/src/businessmap/o22.ts`       | `o22.test.ts` "nota de fora do cálculo"                                                                 | morto         |
| (b2) `autor_pendente` entra como `null` em `primeiroToqueDeLinhas` | `server/src/modulos/metricas/repositorio.ts`     | `primeiro-toque-leitura.test.ts` e `primeiro-toque-servico.test.ts` (`qa-f6-painel` não pega, esperado) | morto         |
| (c) `t <= criado_em` vira `t < criado_em` (instante igual conta)   | `o22.ts`                                         | `o22.test.ts` "instante igual ao da criação não conta" (n=21 em vez de 20)                              | morto         |
| (d) `foraDoCalculo` zerado na saída                                | `o22.ts`                                         | `o22.test.ts` "nota de fora do cálculo"                                                                 | morto         |
| (d') `toqueForaDoCalculo: {}` na ligação do serviço real           | `server/src/modulos/metricas/servico.ts:354`     | nenhum (os 2 testes do serviço passam)                                                                  | **sobrevive** |

## Parecer

Os quatro comportamentos pedidos (a a d) são guardados por teste que cai sob mutação. O único buraco da 1ª passada, a fiação do serviço na base real (achado A1, recomendado, mutante d'), está fechado na revalidação abaixo; o cálculo puro e a leitura do repositório estão cobertos. Sem bug crítico, alto, médio ou baixo.

## Revalidação (head 2b70daf0, 2026-11-22)

Desde e9f14598: merge da develop (98360480), estilo dos pareceres (c44f6b96) e hash da extensão do mock (2b70daf0). Rodado com a carga de 1 minuto abaixo de 4 (esperei cair de 13 para 3,6), 2 workers, só os arquivos da entrega, sem pg nem suíte inteira. A suíte inteira roda só no CI do PR.

| Verificação                                                                                 | Resultado                                                                                                      |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `packages/mock`: `tsc --noEmit` e vitest com cobertura (pronto do pacote)                   | tsc rc=0; 16 arquivos, 277/277; cobertura 100% (linhas, ramos, funções)                                        |
| Hash da extensão: `extensaoTambem.test.ts` duas vezes, espera `24ebdd3a`                    | 9/9 nas duas rodadas, mesmo hash (determinístico)                                                              |
| `toque-coleta`, `primeiro-toque-leitura`, `primeiro-toque-servico`, `qa-f6-painel` (server) | 4 arquivos, 35/35 (eram 32; o serviço ganhou casos); inclui "Sem dado real" até a carga do passado e modo mock |
| Mutante d' (cópia por `git archive`, `toqueForaDoCalculo: {}` em `servico.ts:367`)          | morto: `primeiro-toque-servico.test.ts:53` (esperado 1/1, obtido 0/0)                                          |

O A1 do parecer anterior foi atendido: o teste do serviço passou a afirmar `foraDoCalculo` e o mutante d' deixou de sobreviver. Sem achado aberto e sem bug.
