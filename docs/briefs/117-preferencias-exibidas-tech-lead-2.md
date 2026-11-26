Agente destino: forge:tech-lead
Pedido: 117-preferencias-exibidas
Tipo: review
Etapa: review   Cobre: E1.6

## Objetivo
Revalida o review do desenho 117 pela volta e a ADR 0040.

## Entregar
- "E1.6 (tech-lead): revalida o review do desenho 117 pela volta E1.5 e a ADR 0040." (E1.6)
- (E1.6) Seu parecer docs/reviews/117-preferencias-exibidas.md reprovou o desenho até A1 a A6. A volta E1.5 ajustou docs/architecture/117-preferencias-exibidas.md (A1 e S6 com revisao_base única e 409; A2 com o item D6 novo, cópia local e esqueleto com 1,5 s; A3 com o papel em grants.ts, gerador, 00_papeis_e_banco.sql, init e Compose, B3b em B3b-1 e B3b-2, risco R6; A4 pela DECISÃO DO TIME do pedido, limite de 300 ms mantido e a CI medindo a marcação padrão e a pior caso; A5 com a ADR nova docs/architecture/adr/0040-marcacao-de-exibicao-com-codigo-de-edicao.md, proposta; A6 com os cortes; segurança S1 a S10; A7 a A12 respondidos), neste repositório. Com revalida: sim, confira cada A1 a A6 e os ajustes de segurança contra o parecer docs/security/117-preferencias-exibidas.md, e diga se B1 pode começar. Atualize o parecer. Só documento, sem commit.
- (E1.6) (E1) aqui, review. (E2) aqui, onde fica guardado.

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E1.6` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até ac19607c0429f27cb608e2f63503798fac0ad0b494c8a4522cf7d074294d0176 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0008, ADR 0003
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/architecture/117-preferencias-exibidas.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
