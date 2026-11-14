Agente destino: forge:security-engineer
Pedido: 102-forge-0460
Tipo: review
Branch: fix/forge0442-001   Base: develop   Base-sha: 62823ca0546a88289b2fd387604292f4448115a4
Etapa: seguranca   Cobre: E1.22
Revisar-sha: bdb6669e3c7176d78d5a31452df49f5b00e651e2

## Objetivo
Delta da segurança do fix/forge0442-001 depois da retomada: package.json (heap no eslint da raiz, lint do server) e scripts/suite-unica.test.sh (trava própria em diretório temporário).

## Entregar
- "E1.22 (secur…" (E1.22)
- (E1.22) Revisão estática do delta: forge-check parecer delta do parecer de segurança do forge0442 (pasta de segurança da branch, de 11/11) e git diff até 3ab93fda em package.json e scripts/. Confira: o NODE_OPTIONS do heap não abre execução de código nem lê variável do ambiente sem controle; a trava própria do teste 4 (METRICAS_DSPD_SUITE_DIR em diretório temporário) não escapa nem apaga fora do que criou. Worktree /home/rodrigoisensee/MetricasDSPD-056. Revalide o parecer no mesmo arquivo, SEM commit nem push (o QA commita). Nada em /tmp; leve.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E1.2 …" · outra
- "E1.3 …" · outra
- "E1.4 …" · outra
- "E1.5 …" · outra
- "E1.6 …" · outra
- "E1.7 …" · outra
- "E1.8 …" · outra
- "E1.9 …" · outra
- "E1.10 …" · outra
- "E1.11 …" · outra
- "E1.12 …" · outra
- "E1.13 …" · outra
- "E1.14 …" · outra
- "E1.15 …" · outra
- "E1.16 …" · outra
- "E1.17 …" · outra
- "E1.18 …" · outra
- "E1.19 …" · outra
- "E1.20 …" · outra
- "E1.21 …" · outra
- "E1.23 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/forge0442-001` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
