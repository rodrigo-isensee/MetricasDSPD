Agente destino: forge:security-engineer
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: seguranca   Cobre: E6.60

## Objetivo
Segurança do K-711.

## Entregar
- "E6.60 (security-engineer): segurança do K-711 (dado do Acelerato)." (E6.60)
- (E6.60) (E3) Worktree /home/rodrigoisensee/MetricasDSPD-wt/k711 (branch fix/118-k711-reincidencia-s12, head a881c76df sobre a develop 5a8ff6b2f; git diff --stat: 9 arquivos, +61 -8): 09beb2ed9 o servidor entrega a extensão da reincidência ao S12 como já fazia ao S8 (servico.ts, parte-sem-dado.ts com a proteção da exceção de SLA sem fonte para não publicar 0% falso, teste em painel-real-f6); a881c76df versão de critério datada criterio-2026-11-26-s12-reincidencia que afeta só o S12, com teste da marca em criterios.te-lotes.test.ts, pacotes contratos, metricas e mock em 0.8.0 e fragmento de changelog. Diagnóstico de origem: docs/tecnica/118-bd-diagnostico.md. Decisão do dono que vale: P-112-L5-1 (exceção de SLA por chamado no campo Exceção de SLA por registro posterior; enquanto o campo não existir, a tela diz que não é medida). Regras invioláveis: Acelerato e BusinessMap nunca se misturam; nenhum dado de pessoa. Rode os testes de dentro de cada pacote (pnpm --filter), nunca da raiz (da raiz o setup do marco zero não carrega e aparecem falsos vermelhos de T2.6); --maxWorkers=1 e load1 abaixo de 9, num laço. Segurança: nenhum campo novo do Acelerato fora da allow-list, nenhum dado de pessoa nem texto livre chega à resposta, o papel dspd_api não lê coluna de pessoa. Parecer em docs/security/118-k711.md na worktree.
- (E6.60) Textos do S8 e do S12 são do K-753. (E1) (E2) (E4) (E5) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.60` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até b7e4ab602805407467b2441dd55be3f7a669ad2931bf116403b27c72336e4f2c (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0023, ADR 0029
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente (30 dias): base em 4 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 2 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45, E6.46, E6.47, E6.48, E6.49, E6.50, E6.51, E6.52 · outras delegações
- E6.53, E6.54, E6.55, E6.56, E6.57, E6.58, E6.59 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k711/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
