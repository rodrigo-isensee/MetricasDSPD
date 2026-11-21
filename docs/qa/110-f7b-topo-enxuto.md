---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-topo-enxuto-b
commit: 22bd45e
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# QA da F7b do K-074: avisos agrupados e "Detalhes da coleta" (E2.626, delta E2.651)

## Escopo
`GrupoAvisos` ("N avisos sobre estes dados", recolhido por padrão), `AvisosDeContextoFontes` no lugar de `FaixaCalibracaoFonte` (Visão geral, painéis, BlocoResumo) e "Entenda" renomeado para "Detalhes da coleta". Chromium, build `VITE_FONTE=mock`, porta 4391, sem semente alternativa. Não rodei o pronto nem a suíte inteira; a suíte completa fica para o CI do PR. Primeira passada no commit a1dfea80 (reprovado por A1); este parecer cobre o delta no head 22bd45e.

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Calibração agrupada, recolhida, alcançável após abrir, sem rolagem horizontal, axe | CA-F7b-1 (375 e 1280) | recolhido (`toBeHidden`), aberto, `scrollWidth <= clientWidth` | aprovado (2/2) |
| "Dados fictícios" e falha de coleta fora do grupo e sempre visíveis | CA-F7b-2 (375 e 1280) | visibilidade sem abrir nada; axe | aprovado (2/2) |
| "Entenda" vira "Detalhes da coleta" | CA-F7b-3 (375 e 1280) | zero links `/Entenda/` | aprovado (2/2) |
| Abre e fecha pelo teclado; link alcançável (conferência à mão, 1ª passada) | spec temporário, apagado | Enter abre, Espaço fecha, Enter reabre, Tab chega ao link | aprovado (375 e 1280) |
| Fixos fora do grupo (conferência à mão, 1ª passada) | spec temporário, apagado | `grupo-avisos` count 0 no semanal; axe | aprovado (375 e 1280) |
| Specs vizinhos de coleta e cabeçalho | integracao-real, sustentacao-no-operacional, cabecalho-fonte-200 | n/a | 96 passed no head 22bd45e (A1 resolvido) |

## Mutante (1ª passada)
Mutação em `web/src/features/coleta/FrescorFonte.tsx` (`<p hidden ... data-testid={`falha-coleta-...`}>`, equivale a a falha ir para dentro do grupo recolhido): CA-F7b-2 caiu nos dois viewports (2 failed, 4 passed). Morreu. Arquivo restaurado.

## Vermelho antes do verde
Não rodei `forge-testes --vermelho` (repositório do front, sem a ferramenta). A prova de que CA-F7b-2 cai sem a regra é o mutante acima.

## Delta no head 22bd45e (E2.651)
Specs rodados no chromium, de dentro de `e2e/`: `avisos-agrupados-f7b`, `integracao-real`, `sustentacao-no-operacional`, `cabecalho-fonte-200`: 96 passed, 0 failed (2.6m). O CT-06/07 que falhava (A1 anterior) passa: o commit abre o grupo, se houver botão, antes da asserção. A1 resolvido; o defeito alto está fechado.

Conferência à mão (spec temporário em `e2e/tests/`, apagado no fim; a árvore ficou só com os arquivos não rastreados dos outros pareceres):
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| 1 aviso: a faixa aparece direto | CA-F7b-1 (375 e 1280); Visão geral `/` mostra 1 `grupo-avisos` e 0 `grupo-avisos-botao` | zero botão com N=1 | aprovado |
| 2 ou mais: o botão nomeia o conteúdo | `avisos-agrupados.test.tsx` (vitest, 6 passed): "2 avisos sobre estes dados: calibração do BusinessMap e calibração do Acelerato", `aria-controls` | N=2 | aprovado só em unitário; no navegador o mock só tem calibração no Acelerato, então 2 avisos não é alcançável sem mudar o mock |
| Reserva de altura enquanto carrega | `?mock=carregando`: `grupo-avisos-reserva` com `aria-hidden`, `visibility:hidden`, altura 30 px (1280) e 44 px (375) | n=0 e carregando | aprovado (existe e é invisível) |
| CLS do topo | PerformanceObserver `layout-shift`, `/operacional?cadencia=sustentacao` | soma sem entrada do usuário | 1280: 0; 375: 0,0502, igual à base (seção "CLS do topo a 375 px contra a base"); as 0,072 e 0,165 antigas não se repetem |
| Axe a 375 e 1280 | CA-F7b-1 e CA-F7b-2 com `rodarAxe` | `bloqueantes` vazio | aprovado, zero crítica ou séria |

Medida: a reserva tem 30/44 px; a faixa de 1 aviso tem 66 px (1280) e 546 px (375). A reserva só segura a altura do botão (caso de 2 ou mais); no caso de 1 aviso a faixa que chega é maior. A reserva não foi vista na rota normal (o estado chega rápido no mock), e o deslocamento a 375 também mexe em blocos acima do grupo (`DIV`, `P`), sem causa isolada. Comparado à base d05d018 em E2.657 (seção abaixo).

## CLS do topo a 375 px contra a base (E2.657)
Medida: PerformanceObserver `layout-shift` (sem entrada do usuário), `/operacional?cadencia=sustentacao`, chromium, build `VITE_FONTE=mock` por `vite preview`, 5 contextos novos por caso, espera de `load`, `networkidle` e 3 s. Head 22bd45e e base d05d018 (a develop de onde a branch saiu), cada um em checkout temporário por `git archive` sob `$TMPDIR`.
| Versão | Largura | 5 rodadas | Mediana | p85 |
|---|---|---|---|---|
| base d05d018 | 375 | 0,0502 x5 | 0,0502 | 0,0502 |
| head 22bd45e | 375 | 0,0502 x5 | 0,0502 | 0,0502 |
| base d05d018 | 1280 | 0 x5 | 0 | 0 |
| head 22bd45e | 1280 | 0 x5 | 0 | 0 |

Conclusão: o CLS a 375 px não vem da F7b. É igual na base (0,0502, abaixo do limite de 0,1 da ADR 0003) e a F7b não o altera. É um único salto de 24 a 27 px por volta de 1 s, nos mesmos elementos nas duas versões: o botão "Copiar link desta visão", a linha "Dados até ... · Fonte", o texto "Estamos atendendo e restaurando..." e o bloco "Atualizado em ...", todos acima do conteúdo que chega. Nenhum arquivo da F7b é causa.
Os valores 0,072 e 0,165 da rodada anterior não se reproduziram em 10 rodadas (todas 0,0502): variaram com a carga da máquina (Playwright em paralelo), não com o código. A hipótese "reserva de 44 px menor que a faixa de 1 aviso" também cai: a faixa de 1 aviso não aparece entre os elementos deslocados. O A2 anterior fica retirado por prova contrária.

## Resultado
Aprovado: A1 resolvido, specs vizinhos verdes, axe limpo nos dois viewports. CLS a 375 px é anterior à F7b e abaixo do limite; sem achado aberto.
