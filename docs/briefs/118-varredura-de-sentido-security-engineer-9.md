Agente destino: forge:security-engineer
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: seguranca   Cobre: E4.18

## Objetivo
Revalidação da segurança do K-621/K-670.

## Entregar
- "E4.18 (security-engineer): revalidação da segurança do K-621/K-670 depois da volta E4.16." (E4.18)
- (E4.18) (E3) Worktree /home/rodrigoisensee/MetricasDSPD-wt/k670 (branch fix/118-k670-limite-o1, head c3dedcfa8); a volta E4.16 trouxe: A8 descrição e motivo da versão de critério 118:limite-o1-por-pessoa citam o piso; A3 time sem limite no BusinessMap e com menos de 2 pessoas na view (inclusive 0, ausente da view) tem limite 0 e aviso, sempre que pessoas_por_time existir (decisão do dono P-K621-1); A10 sem o ?? 2; times_abaixo_do_piso removido de modelo.ts e mapa.ts (fora do contrato HTTP, que segue com avisoPisoPessoas); testes novos em painel-real-f6. Revalidação: confira só a volta contra os seus achados anteriores. Antes de cada vitest confira uptime e só rode com o load1 abaixo de 9, --maxWorkers=1; os .pg rodam pelo assistente. Segurança: A3 fechado e modelo.ts (mudou depois do parecer) sem coluna de pessoa nova nem dado individual exposto; a contagem por time não identifica pessoa. Parecer atualizado em docs/security/118-k621-k670.md na worktree.
- (E4.18) O aviso na tela é o K-751. (E1) (E2) (E4) (E5) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E4.18` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- aplicáveis a E4.18 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-26 16:47): P-118-C, dono 26/11 via assistente: um só concluído em todo o Estratégico, o do E1 (data em que o projeto passou a entregue); o E4 passa a usá-lo; muda E4 e EI-FL3 com versão de critério datada; o lote só depois do diagnóstico (liga ao K-679 e ao K-731) → "1a" · atributos: confere=seguro; forge=0.47.18
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente (30 dias): base em 4 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 2 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15 · outras delegações
- E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13, E6.14 · outras delegações
- E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k670/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
