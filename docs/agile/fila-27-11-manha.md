# Fila de 27/11 (manhã): o que pode começar agora

Pedido 118, etapa E6.203 (agile-coach). Medido em 2026-11-27, sem fetch: develop do back `origin/develop` 1244d3986; develop do front `gitlab-front/develop` 0ac6217. Marca: `medido` (git log das duas develops e Históricos dos pedidos 112, 113, 115 e 118), salvo onde está escrito `estimado`.

## Como ler

- "Pode começar" = está na Entrada, não tem dependência aberta (o que pede já está nas develops acima), não depende de resposta do dono, não está entregue nem aprovado esperando lote e não é cartão de outra coluna.
- Os lotes (fila do que está aprovado e ainda não entrou na develop; fonte: Histórico do pedido 118 e do 113) são, no back: K-471/K-758, K-668 B1/B2, K-663, K-695, K-679, K-728, K-738, K-621/K-670/K-737, K-600 L4a/L4b/L10/modos, 116 B2, 117 B1/B2, grupo BA (K-706, K-712), K-711, K-713, K-705 L1/L2, K-768, PN-1 a PN-4, PN-6, K-700/K-745, K-612/K-699 e K-741 (segurado). No front: grupos FA a FF, K-680, K-684, K-717, K-764, K-766, K-767, K-756, K-626, K-662, PF-1, PF-2, K-774, K-741 e K-750 (espera pacote). "Conflita" nesta tabela quer dizer: mexe no mesmo arquivo de um cartão dessa fila ou de Em andamento.
- Acordo da noite (`/tmp/lote-integrado-rodando`): o arquivo não existe agora (medido: `ls` com rc 2), logo a máquina conta como livre. Mesmo assim, cada linha diz se o teste é leve (vitest de até 3 arquivos com `--maxWorkers=1`, tsc de um pacote) ou pesado (pronto, test-pg, playwright, suíte de pasta).

## Fila ordenada (severidade, depois valor)

| # | Cartão | Autor | Arquivos prováveis | Teste | Conflita com a fila dos lotes? |
|---|---|---|---|---|---|
| 1 | K-666 [bug back, médio] capacidade.ts não preenche `parcialAte` quando a última coleta cai no fim do período (o K-661, de que dependia, já está na develop do front) | forge:node-backend | `server/src/modulos/apontamento/capacidade.ts` e o teste dela | leve | Não conflita por arquivo; mesma área (Apontamento back) do K-668 B1/B2, K-742 e K-743: o autor junta a develop depois dos lotes |
| 2 | K-701 [server] instabilidade da suíte sob carga (desempenho.test.ts, preparar-versao.pg): primeiro confirmar se é instável ou defeito; valor alto porque já vermelhou lote | forge:node-backend | `server/tests/desempenho.test.ts`, teste `preparar-versao` | pesado (pg) | Não; o CT-5 (K-702) foi resolvido no K-668 B1 e não entra aqui |
| 3 | K-722 [front] Apontamento: recorte de uma semana monta a tela em 10 a 12 s (N35); começa por diagnóstico (rede, cálculo ou render) | forge:react-frontend | `web/src/features/apontamento` do front (cartões e hooks) | leve para o diagnóstico | Possível com K-668 (Apontamento) e K-774 (tabela mensal, em andamento): corte por arquivo |
| 4 | K-620 front [parcial: back na develop, 172973a01] componente único "Ver os cards" no O12 e no O10, lista de card, nunca de pessoa (ADR 0020); começa pelo corte da UX | forge:ux-designer, depois forge:react-frontend | componente novo e `web/src/features/operacional` (O10, O12) | leve | Sim: K-658 (regra 4a em O10 e O12, em andamento) e K-662 |
| 5 | K-660 restante [parcial] textos do Operacional (D5 a D8, D11 a D14); Sustentação e Apontamento já estão na develop, Tático está aprovado no lote; D10 é regra de negócio e segue pergunta ao dono | forge:react-frontend | `operacional/notas.ts`, cartões do Operacional | leve | Sim: K-658 e K-662 (Operacional) |
| 6 | K-672 [ux front] mapa dia a dia: dia útil vazio e fim de semana só se distinguem por tom e borda (A2 da UX no K-661) | forge:react-frontend | componente do mapa dia a dia do Apontamento | leve | Não |
| 7 | K-533 [parcial] fatias F4, F12 e F14 do K-074 (F3, F6b e F11 já estão na develop do front: a981b304, 3e31eed3, 5d37f577); F1b conferir | forge:react-frontend | conforme `docs/ux/110-k074-k075-fatias.md` | leve por fatia; e2e pesado | Possível com FC (K-690, aviso a 375 px) |
| 8 | K-642 [ux] O1 sem limite: a frase aparece duas vezes; decidir o texto | forge:ux-designer | `docs/ux` e `CartaoO1.tsx` depois | sem teste | Não conflita (K-622 já está na develop); depois dele o K-751 (depende do K-621) |
| 9 | K-562 e K-579 [web sust] linha "Sem sistema informado" no S12 e no O17 (decisão 32a; pacote 0.8.0 já publicado na homolog); um agente só | forge:react-frontend | `CartaoS12`, `sustentacao.tsx`, `docs/ux/112-k501-sem-sistema.md` | leve | Sim: `sustentacao.tsx` é tocado por FE (K-709, K-710, K-715, K-717) e K-658 |
| 10 | K-639 e K-640 [web] recomendados do K-592 L7 lote 2 e do K-605 L4 (amostra insuficiente que sobra, testes do O5, notas.ts:71); conferir antes se o K-658 já cobre | forge:react-frontend | `SeletorLocal.tsx`, `SerieLinhas.tsx`, `sustentacao.tsx`, `notas.ts` | leve | Sim: K-658 (mesma regra 4a) |
| 11 | K-638 [web] recomendados do K-605 L1: teste do seletor do histograma, selo com parênteses aninhados | forge:react-frontend | seletor de histograma e `Selo` | leve | Possível com K-684 (histograma do O3, lote FA/FD) |
| 12 | K-748 [ux] selo de amostra pequena sem a unidade da base | forge:ux-designer | `docs/ux` (BadgeBase) | sem teste | Não |
| 13 | K-602 e K-770 [web, texto] notas.ts do Tático e dos outros painéis (siglas, SLE "só vale com 20"); um agente só | forge:react-frontend | `tatico/notas.ts`, `operacional/notas.ts` | leve | Sim: K-658, K-756 e K-771 (CartaoT2) |
| 14 | K-617 [arquitetura + server] regex do centro de custo aceita 0 e 0000000000 | forge:software-architect | `businessmap-dominio.json`, validação de setor | leve | Possível com K-600 L4a/L4b/L10 (lote) |
| 15 | K-744 [devops] `.gitignore` com `node_modules/` não ignora o link simbólico; trocar por `node_modules` nos dois repositórios | forge:devops-engineer | `.gitignore` do back e do front | leve | Não |
| 16 | K-557 [ci] ligar a trava de versão dos contratos no pronto/pre-push e no CI (K-485 e K-551 já estão na develop) | forge:devops-engineer | `.github/workflows`, scripts do pre-push | pesado (CI) | Possível com K-700/K-745 (scripts) |
| 17 | K-560 [teste] limites da trava de versão dos contratos (K-551 na develop) | forge:tech-lead | testes da trava em `tools/` | leve | Possível com os bumps 0.9.0 |
| 18 | K-678 [arquitetura] folga do F6 caiu de 13,24 KB para 3,33 KB; achar quem consumiu e atualizar a ADR 0003 (linha 134) | forge:software-architect | `docs/architecture/adr/0003-*`, medida do bundle | build do front (pesado) | Não |
| 19 | K-629 [web] tokens de rampa de cor sequencial para o O8 | forge:react-frontend | `tokens.css`, `tema.ts` | leve | Não |
| 20 | K-561 e K-525 [e2e] varredura de toque no Resumo de /operacional; rolagem dos gráficos com axe | forge:react-frontend (K-561), forge:qa-engineer (K-525) | `e2e/tests/mob-links-toque-k444.spec.ts`, spec de rolagem | pesado (playwright) | Não |
| 21 | K-581, K-582, K-585, K-608, K-610 [documentos e comentários] recomendados de ADR 0038, K-576, K-577 | arquiteto, UX, QA, QA, devops | `docs/architecture`, `docs/ux/design-system.md`, roteiros de QA, specs e2e | `docs:check` | K-610 conflita com K-612/K-699 (`docs/devops/105-implantacao-vm.md`); os outros não |

## Condicionados (não começam sem uma confirmação)

| Cartão | O que falta |
|---|---|
| K-615 [server] primeiro toque para em limite-requisicoes (prioridade do dono) | a Obs diz "confirmar depois do destrave"; o Jarvis confirma se o destrave já aconteceu (não achei evidência nem do contrário nas develops) |
| K-539 A1 e A3 (A2 depende da P-112-RESTAURAR) | conflita com o 117 (preferências exibidas); esperar o front do 117 |
| K-616 | provável superado pelo K-772 (subir o front para o contrato 0.9.0 e tirar o `foraDoRecorte` do mock); o Jarvis decide fechar ou juntar |
| K-734, K-732 | sem diagnóstico nem decisão do time; o K-732 ainda depende do K-656 (`s3.ts`, em andamento) |

## Não entram na fila (e por quê)

- Aprovados nos três portões esperando o lote (já feitos, fora da Entrada na prática; mantidos onde estão porque Pronto só com develop): K-670, K-671, K-681, K-682, K-684, K-685, K-687, K-688, K-689, K-690, K-691, K-692, K-695, K-697, K-698, K-703, K-706, K-707, K-709, K-710, K-711, K-712, K-713, K-715, K-717, K-721, K-723 a K-727, K-729, K-730, K-736, K-737, K-738, K-758, K-764, K-766, K-767, K-756, K-728, K-679, K-680, K-705, K-663, K-668 (B1/B2), K-621. Pacotes da noite: PN-1 (K-555, K-556, K-559, K-580; o K-702 saiu do pacote, causa resolvida no K-668 B1), PN-2 (K-633, K-635, K-667, K-609 back, K-618 vira pergunta), PN-3 (K-607, K-650, K-570, K-553, K-554), PN-4 (K-601, K-707), PN-6 (K-762, K-763), PF-1 (K-673, K-676, K-575), PF-2 (K-632, K-649).
- Dependência aberta: K-686, K-751, K-752, K-634 e K-746 (esperam K-621 ou K-728 na develop); K-693, K-694, K-696, K-740 (K-679); K-704, K-674 (K-695, API do T7); K-759, K-760, K-739, K-743 (K-600 modos); K-742 (K-668); K-753 (K-711); K-755 (K-728); K-761 (grupo FB); K-765 (PN-6); K-769, K-771 (K-766, K-756); K-750, K-772, K-773 (pacote 0.9.0); K-719 (K-680); K-714 e K-751 (K-664, K-621); K-645 a K-648, K-568 (K-567/K-568 L3b e notas); K-573 (K-234 L4); K-630, K-636 (tipos reais na develop do back); K-641 (contratos).
- Espera do dono: K-754, K-757, K-627, K-549, K-510, K-618, K-531 e K-529 (Bloqueado), K-603 e K-623 (Bloqueado).
- Guarda-chuva, adiado ou fora da fábrica: K-669, K-075, K-146, K-577, K-678 só o item acima.

## Conciliação feita no quadro (E6.203)

Para Pronto, com a evidência na Obs.: K-593, K-567, K-655, K-584, K-566, K-637, K-643, K-622, K-537. Parciais, com a parte que falta escrita: K-620, K-599, K-660, K-533.

## Divergências em outras colunas (não toquei; ao Jarvis)

- K-543 (Code review): d1c97bb já está na develop do front.
- K-587, K-592, K-605, K-604, K-600 (QA, Em andamento): tem commit nas develops (K-587, K-592, K-600, K-604 e K-605 aparecem em `git log`); conferir se o que falta é só o resto do cartão.
- K-235 e K-234 (Bloqueado e Em andamento): L3 e 2b na develop, faltam L4 e natureza, como dizem as Obs.
