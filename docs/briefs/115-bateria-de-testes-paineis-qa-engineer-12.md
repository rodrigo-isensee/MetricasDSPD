Agente destino: forge:qa-engineer
Pedido: 115-bateria-de-testes-paineis
Tipo: qa
Etapa: qa   Cobre: E2.43

## Objetivo
QA do F3 (K-659).

## Entregar
- "E2.43 (qa-engineer): QA do F3 (K-659)." (E2.43)
- (E2.43) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-f3-t2 (branch fix/115-f3-mapa-calor-t2, commit 35c7249 (outro repositório) sobre a develop do front 0ac6217 (outro repositório)): lote F3 de docs/architecture/115-consertos-calculo.md (seção F3) para o K-659, decisão do dono P-115-1 = 1b (a Fila conta no mapa de calor do T2, aparece separada das etapas do relógio, com a frase antes de o relógio começar). MapaCalor ganhou a prop opcional separada (sem ela renderiza como antes), CartaoT2 passa a Fila, comoLer do T2 explica; testes em web/src/features/tatico/mapa-calor-fila.test.tsx; E2E e2e/tests/tatico-fila-separada-k659.spec.ts escrito e não executado (roda no lote do assistente). A worktree não tem node_modules: para rodar vitest, use um link temporário para o node_modules da worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico (mesmo lockfile) e remova o link no fim. Antes de cada vitest confira uptime e só rode com o load1 abaixo de 9, --maxWorkers=1. QA: vermelho na base 0ac6217 (outro repositório) e verde no head; mutantes (tirar a frase, juntar a Fila às outras colunas, alterar contagem) têm de morrer; acessibilidade da divisória e da frase (leitor de tela). Parecer em docs/qa/115-f3-k659.md na worktree.
- (E2.43) Os demais lotes do front do 115 ficam fora. (E1) (E3) nada aqui.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.43` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações
- E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.44 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-f3-t2/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
