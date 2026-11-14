Agente destino: forge:qa-engineer
Pedido: 102-forge-0460
Tipo: qa
Branch: fix/k236-k243-testes-tecnicos   Base: develop   Base-sha: 7cb86b2690418692de0ad605a4c7b17072e29161
Etapa: qa   Cobre: E1.30
Revisar-sha: 7e6f0b56aba5b356e7e85c2c238a7290710fd8b7

## Objetivo
QA do lote técnico K-236 (teste geral de colunas legíveis pelo dspd_api em bm, ac e core) e K-243 (constante do controle da coleta e dublê do teste), com review aprovado.

## Entregar
- "E1.30 (qa-en…" (E1.30)
- (E1.30) QA na worktree /home/rodrigoisensee/MetricasDSPD-052h (branch fix/k236-k243-testes-tecnicos, head 2bfd2ed3; código em 7e6f0b56): NÃO suba banco local nem docker; a prova dos .pg é o job banco do CI (run 43554308380, verde). Rode os testes sem banco tocados (acelerato-e10-recusa) com --maxWorkers=2; confira por leitura que o teste .pg pega um GRANT indevido (por exemplo uma coluna de COLUNAS_PESSOA liberada em gerarGrants): descreva o mutante e por que ele derrubaria o teste, sem rodar banco; mate à mão o mutante do K-243 no teste sem banco (restaure pelo conteúdo do HEAD via git show). Parecer na pasta de QA conforme o forge-check (## Achados vazio se não houver achado), commit só dele, push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k236-k243-testes-tecnicos); forge-check pelo caminho do plugin. Não abra PR. Leve, nada em /tmp.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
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
- "E1.22 …" · outra
- "E1.23 …" · outra
- "E1.24 …" · outra
- "E1.25 …" · outra
- "E1.26 …" · outra
- "E1.27 …" · outra
- "E1.28 …" · outra
- "E1.29 …" · outra
- "E1.31 …" · outra
- "E1.32 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k236-k243-testes-tecnicos` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
