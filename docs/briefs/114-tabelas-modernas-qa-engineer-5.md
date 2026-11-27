Agente destino: forge:qa-engineer
Pedido: 114-tabelas-modernas
Tipo: qa
Etapa: qa   Cobre: E2.22

## Objetivo
QA da branch das tabelas no head novo.

## Entregar
- "E2.22 (qa-engineer): QA da branch das tabelas (L1 a L4a) no head novo, depois da E2.21." (E2.22)
- (E2.22) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, head 4424db6 (outro repositório); a branch já traz L1, L2, L3 e L4a em linha, o merge da develop do front 0ac6217 (outro repositório) e o review E2.20 em d49e678 (outro repositório)). A volta E2.21 trouxe: TabelaDados com a prop semSeletorLinhas, usada só na AP-PROJETO (decisão do time no Histórico: a P-114-P1 vale para as 7 tabelas que tinham Expandir; a AP-PROJETO volta ao Ver todos e 10 maiores do 097, com uma região de anúncio só); dez-maiores e sem-projeto-fixo voltaram a exigir role=status. Vitest só com load1 abaixo de 9, --maxWorkers=1. QA: as 7 tabelas com o seletor (decisão 1a), a AP-PROJETO sem seletor e com um só anúncio depois de Ver todos, vermelho na base e verde no head por lote (L1 a L4a), mutantes nas guardas novas (semSeletorLinhas, role=status), acessibilidade (axe e teclado), e2e das telas com tabela com 1 worker e carga baixa. Parecer em docs/qa/114-tabelas.md (ou o nome que já existe) na worktree.
- (E2.22) Nada fora das tabelas. (E1) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.22` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até acc99490447caa361c37f9929e188bc0e2299ace08259186ab3a340190876258 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.23 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
