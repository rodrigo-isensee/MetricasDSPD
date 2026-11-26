Agente destino: forge:security-engineer
Pedido: 117-preferencias-exibidas
Tipo: review
Etapa: seguranca   Cobre: E1.3

## Objetivo
Modelo de ameaças da escrita da marcação com código de edição.

## Entregar
- "E1.3 (security-engineer): modelo de ameaças da escrita da marcação com código de edição (S1 a S6 do desenho), antes do código da rota." (E1.3)
- (E1.3) Decisões do dono no bloco Decisões do pedido: P-117-1 (marcação simples para todos, guardada no servidor) e P-117-4 = 4b (quem tiver um código de edição muda na aba Preferências; exceção à ADR 0008, API somente leitura), com P-117-3 = a e P-117-2 = a. Desenho em docs/architecture/117-preferencias-exibidas.md (neste repositório), com os requisitos de segurança S1 a S6 e os lotes B1 a B3b e F1 a F8. Código de leitura nas worktrees /home/rodrigoisensee/MetricasDSPD-wt/qa-115-back (back, e2216dd4 (outro repositório)) e /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661 (front, a8f62b82 (outro repositório)). Só documento, sem commit. Modelo de ameaças curto da rota PUT /exibicao sem login, protegida por código de edição com hash no .env: força bruta e limite de tentativas, comparação em tempo constante, transporte, registro e auditoria (sem guardar o código), papel próprio no banco só com inserção na tabela de versões, CSRF e origem, rotação do código, o que um atacante ganha (só mudar lugar de cartão, nunca cálculo nem dado de pessoa). Confirme ou ajuste S1 a S6 e diga o que é portão para B3 e F8. Parecer em docs/security/117-preferencias-exibidas.md.
- (E1.3) (E1) aqui, segurança. (E2) aqui, onde fica guardado.

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E1.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até ac19607c0429f27cb608e2f63503798fac0ad0b494c8a4522cf7d074294d0176 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0008, ADR 0003
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente (30 dias): base em 4 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 2 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/architecture/117-preferencias-exibidas.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
