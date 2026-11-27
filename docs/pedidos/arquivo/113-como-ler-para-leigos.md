# Arquivo do pedido 113-como-ler-para-leigos

Etapas fechadas que o `brief gerar` tirou de docs/pedidos/113-como-ler-para-leigos.md (PEDIDO-ARQUIVA-SOZINHO); o `## Histórico` fica no pedido.

## Etapas
- E15.3 (node-backend): K-597 L1 e L2, Acelerato só com Incidente.
- E10.2 (node-backend): K-592 L1, contrato da amostra pequena.
- E12.2 (node-backend): K-594, faixas de dias úteis do O3 na biblioteca e no contrato.
- E12.3 (node-backend): K-594, testes das faixas do O3 e o teste de igualdade.
- E12.4 (node-backend): K-594, lint que barrou o envio das faixas do O3.
- E10.3 (node-backend): K-592 L1, typecheck que barrou o envio do contrato.
- E10.6 (node-backend): K-592 L2, biblioteca calcula a partir de 1 item.
- E10.7 (node-backend): K-592 L2, lint que barrou o envio.
- E11.2 (node-backend): K-593 L1 e L2, trava de mudança de critério só na produção.
- E10.21 (react-frontend): tirar da tela o mínimo de 20 itens e mostrar o valor com o selo de amostra pequena (K-592 L7).
- E18.289 (node-backend): lote integrado do back: três testes unitários quebram na junção (staging do K-567 L2 e QA F6).
- E18.292 (node-backend): K-644 sozinho na develop: cobertura do server abaixo de 100% (2 funções, 2 desvios, 2 instruções).
- E18.294 (react-frontend): K-628: fraseDoMotivo cobre todo MOTIVO_ do contrato (O22 aguardando carga cai na frase genérica).
- E18.298 (react-frontend): volta única do K-628: frases do O22 e do O12 para leigo, comentário da exclusão e teste de tela do QA.
- E18.301 (react-frontend): lote A do front: typecheck do e2e quebra em grade-sem-vazios-k625.spec.ts (capacidade fora do tipo do PACOTE).
- E18.303 (react-frontend): lote A do front: cobertura do useEtapasVisiveis abaixo de 100% (catch da leitura do sessionStorage).
- E18.304 (react-frontend): lote A do front: cobertura do useGradeSemVazios abaixo de 100% (ramo da largura real na grade).
- E18.305 (node-backend): lote junto do back: cobertura do server abaixo de 100% nos arquivos do K-620.
- E18.306 (node-backend): lote junto do back: cobertura do server abaixo de 100% nos arquivos do K-567 L2.
- E18.307 (react-frontend): lote A do front: orçamento F8b estourado (código próprio dos gráficos 10.87 KB, teto 10 KB).
- E18.309 (react-frontend): O20: desfazer o grupo apoio-graficos (contorno do F8b) e enxugar o código real.
- E18.310 (software-architect): ADR 0003: alteração datada do teto F8b para 12,5 KB (decisão 60a do dono).
- E18.311 (react-frontend): teto F8b para 12,5 KB nos dois portões de tamanho (decisão 60a do dono).
- E18.313 (react-frontend): volta do O20: o teste do portão de pronto não prende o teto F8b.
- E18.317 (react-frontend): marcas só na produção: resolver o conflito de CartaoMetrica.tsx com a develop do front.
- E18.318 (node-backend): regra dos 20 itens (11a): histograma de T7, O22 e S10, série mensal das EI e série/variação do P85 do O3 com valor abaixo de 20.
- E18.319 (node-backend): regra dos 20 itens (11a): situação por item do O2 e T7, statusMeta do O2, razão do S1, causas do O27 e ranking do T5 com valor abaixo de 20.
- E18.320 (react-frontend): regra dos 20 itens (11a) na tela: mostrar o número abaixo de 20 onde o contrato 0.6.0 já traz o valor.
- E18.321 (node-backend): K-592 L4b (decisões 11a e 18b): Apontamento com valor a partir de 1 apontamento e marca T2.6.
- E18.334 (node-backend): volta do L4b: marca T2.6 do Apontamento onde o L5 já gravou a linha businessmap.
- E18.335 (node-backend): K-592 L6: resolver o conflito com a develop do back.
- E18.336 (node-backend): L4b: lint e tipos do teste da rota do Apontamento antes do envio.
- E18.337 (devops-engineer): runbook 105: passo da marca de amostra pequena do Apontamento (K-592 L4b).
- E18.338 (node-backend): volta do L9: teto de linhas (o22.ts) sem mudar comportamento.
- E18.340 (react-frontend): volta única do L11: unidade do selo, Como ler coerente e testes que faltam.
- E18.342 (software-architect): O22 com histograma abaixo de 20: documento curto do aceite na v1 (ADR 0036, A1 a A4).
- E18.347 (node-backend): relógios com a develop: a rota do O22 dá 500 em primeiro-toque-versao-qa.test.ts.
- E18.348 (react-frontend): L11: termo minimo-20 em duas frases (A9) e Como ler do O8 (A10).
- E18.350 (node-backend): L4b: teste de banco real dos critérios de amostra pequena depois da referência própria do Apontamento.
- E18.351 (react-frontend): K-649: dataEmDiaMesAno confere faixa de dia e mês.
- E18.368 (devops-engineer): comandos exatos das ações do dono (reprojeção na homolog, K-274 B3 e B2, branches antigas, consultas só leitura, liberações de ambiente).
- E18.442 (node-backend): junta a develop 5a8ff6b2f na regularidade B2 e no K-600 modos (conflitos do lote no Apontamento), um depois do outro.
