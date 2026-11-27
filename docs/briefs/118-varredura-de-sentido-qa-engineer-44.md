Agente destino: forge:qa-engineer
Pedido: 118-varredura-de-sentido
Tipo: qa
Etapa: qa   Cobre: E6.121

## Objetivo
QA do PN-6. Acordo da noite: o arquivo /tmp/lote-integrado-rodando traz pid e hora de fim; com ele presente e o pid vivo, teste LEVE pode (vitest de até 3 arquivos com --maxWorkers=1 e tsc de um pacote), teste PESADO não (pronto, test-pg, playwright, suíte de pasta inteira); pid morto conta como livre.

## Entregar
- "E6.121 (qa-engineer): QA do pacote da noite PN-6." (E6.121)
- (E6.121) (E5) Worktree /home/rodrigoisensee/MetricasDSPD-wt/pn6-server (branch fix/118-noite-pn6-server, head 3c5ed2a58 sobre a develop 5a8ff6b2f): 55c0a7f40 K-762, o id entra no nome em nomesDeColuna (mapa.ts, de propósito pela ADR 0016, para a biblioteca não juntar duas colunas de mesmo nome); o autor tirou o id só na publicação do O1, O19 e BLOQUEADOS em servico.ts, por um mapa exato rótulo para nome montado da ref_coluna, sem cortar parênteses do texto; efeito: duas colunas de mesmo nome no mesmo quadro aparecem com o mesmo nome no O1 (julgue se isso confunde o leitor e se vira pergunta, ou se o id deve ficar só nesses casos); o BLOQUEADOS da Visão geral não passa pela troca. 3c5ed2a58 K-763, painel-real-f6.test.ts dividido em três arquivos (69 casos mantidos, helpers em tests/apoio/painel-real-f6.ts, teto de 30 s igual). O autor rodou git stash e stash pop por engano (diz que restaurou). Teste leve, --maxWorkers=1; o QA instala com store dentro da worktree e apaga no fim, só quando o review tiver saído. QA: vermelho na base e verde no head do K-762 (nome com id na base, sem id no head, colunas de mesmo nome), mutante no mapa; os três arquivos do K-763 com 69 casos, cada um abaixo do teto. Parecer em docs/qa/118-pn6.md na worktree, commit fora do sandbox.
- (E6.121) Outros pacotes fora. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.121` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E6.93, E6.94, E6.95, E6.96, E6.97, E6.98, E6.99, E6.100, E6.101, E6.102, E6.103, E6.104, E6.105, E6.106, E6.107, E6.108, E6.109, E6.110, E6.111, E6.112, E6.113, E6.114, E6.115, E6.116, E6.117, E6.118, E6.119, E6.120 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/pn6-server/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
