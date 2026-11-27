Agente destino: forge:qa-engineer
Pedido: 118-varredura-de-sentido
Tipo: qa
Etapa: qa   Cobre: E6.169

## Objetivo
Revalida o QA do K-756 e grava o parecer na branch do front. Acordo da noite: o arquivo /tmp/lote-integrado-rodando traz pid e hora de fim; com ele presente e o pid vivo, teste LEVE pode (vitest de até 3 arquivos com --maxWorkers=1 e tsc de um pacote), teste PESADO não (pronto, test-pg, playwright, suíte de pasta inteira); pid morto conta como livre. Worktree do front: o remoto é gitlab-front (não origin). Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m.

## Entregar
- "E6.169 (qa-engineer): revalida o QA do K-756 depois da volta única e leva o parecer ao lugar certo." (E6.169)
- (E6.169) (E5) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k756 (branch fix/118-k756-t2-sle, head 1e6a37c (outro repositório), no gitlab-front). Decisão do dono de 23/11 16:53 (11a): "a estatística aparece a partir de 1 item, sempre com o aviso amostra pequena e quantos itens entraram, em todas as métricas do sistema (responde também a P-K592-2: semáforo da meta, SLE, Monte Carlo, histograma e contagem do O15 entram, todos com o aviso)". A volta única E6.164: leitura e rótulo da barra com (amostra pequena: n itens) no molde do T1; dentroDoSle null diz SLE não definido para esta prioridade (n itens), e n=0 diz Sem entregas nesta prioridade no período, sem limiar de 20 no front; notas.ts reescrita; fixtures na forma do contrato e casos n=1, n=19 e pct ausente com n>0; 49 de 49. O prazo em dias e o semáforo abaixo de 20 ficaram para o back (cartão K-771), fora deste item. Só o delta; teste leve (até 3 arquivos, --maxWorkers=1); node_modules por link temporário do front-115-textos-tatico (raiz e web), removido no fim. QA: seus A1 e A2 fechados; mutantes leves (sem aviso na leitura, sem aviso na barra, limiar de 20 de volta, n=0 com valor) numa cópia em subpasta própria do scratchpad. O parecer anterior foi gravado por engano no repositório principal (commit bd1a90c52 na branch docs/jarvis-2026-10-23 de /home/rodrigoisensee/Metricas/MetricasDSPD): grave o parecer atualizado em docs/qa/118-k756.md DESTA worktree do front, commit fora do sandbox e push para gitlab-front com o nome explícito; depois, no repositório principal, desfaça o engano com git revert --no-edit bd1a90c52 (commit novo, sem reset nem push).
- (E6.169) Sem mexer no back. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.169` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até b7e4ab602805407467b2441dd55be3f7a669ad2931bf116403b27c72336e4f2c (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0023, ADR 0029
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45, E6.46, E6.47, E6.48, E6.49, E6.50, E6.51, E6.52 · outras delegações
- E6.53, E6.54, E6.55, E6.56, E6.57, E6.58, E6.59, E6.60, E6.61, E6.62, E6.63, E6.64, E6.65, E6.66, E6.67, E6.68, E6.69, E6.70, E6.71, E6.72, E6.73, E6.74, E6.75, E6.76, E6.77, E6.78, E6.79, E6.80, E6.81, E6.82, E6.83, E6.84, E6.85, E6.86, E6.87, E6.88, E6.89, E6.90, E6.91, E6.92 · outras delegações
- E6.93, E6.94, E6.95, E6.96, E6.97, E6.98, E6.99, E6.100, E6.101, E6.102, E6.103, E6.104, E6.105, E6.106, E6.107, E6.108, E6.109, E6.110, E6.111, E6.112, E6.113, E6.114, E6.115, E6.116, E6.117, E6.118, E6.119, E6.120, E6.121, E6.122, E6.123, E6.124, E6.125, E6.126, E6.127, E6.128, E6.129, E6.130, E6.131, E6.132 · outras delegações
- E6.133, E6.134, E6.135, E6.136, E6.137, E6.138, E6.139, E6.140, E6.141, E6.142, E6.143, E6.144, E6.145, E6.146, E6.147, E6.148, E6.149, E6.150, E6.151, E6.152, E6.153, E6.154, E6.155, E6.156, E6.157, E6.158, E6.159, E6.160, E6.161, E6.162, E6.163, E6.164, E6.165, E6.166, E6.167, E6.168 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k756/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
