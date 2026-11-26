Agente destino: forge:qa-engineer
Pedido: 113-como-ler-para-leigos
Tipo: qa
Branch: feature/113-dica-total   Base: develop   Base-sha: a7716db93f214c3dee78dccf3f34f4eab21ba01d
Etapa: qa   Cobre: E17.5
Revisar-sha: b2cbb864585b3df6d321fe5cd59d11a73c6a74e1

## Objetivo
QA do K-604 com execução (máquina liberada).

## Entregar
- "E17.5 (qa-engineer): QA do K-604 com execução (máquina liberada)." (E17.5)
- (E17.5) (E17) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. (E18) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-dica (branch feature/113-dica-total) (outro repositório: o front, head 3a764f7a (outro repositório)). Refaça o QA do K-604 no head 3a764f7a (outro repositório), agora executando: o seu parecer anterior nesta worktree ficou reprovado só por falta de execução, com a máquina carregada; o dono liberou a máquina. Rode o vitest --maxWorkers=2 com cobertura de web/src/components/charts, operacional e sustentacao. Casos: total certo em O4, O7 (Entrada e Saída) e S3; ordem igual à legenda; mês em andamento indicado; sem total em agrupado e percentual; coluna vazia com traço; aria-label e coluna Total da tabela. Rode o e2e de a11y (1 worker). Mutante numa cópia por git archive (com tsconfig.base.json; cópia sem mutação verde antes): total somando uma série a menos. Escreva os testes dos seus recomendados A1 (traço da coluna vazia) e A2 (ligação Barras e TooltipTema), se couberem. Atualize o parecer. Carga: a máquina é compartilhada com lotes de integração; o dono liberou a máquina (23/11 21:30): não espere a carga baixar, rode já; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/qa/, web/src/components/charts/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E17.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 772f507f9b5f96aad9a36462e4df444a4c0766a2ab7c91cd2b0cbd301a764cae (24 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0020, ADR 0039
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E8.8 · outras delegações
- E9.1, E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E10.6, E10.7, E10.8, E10.9, E10.10, E10.11, E10.12, E10.13, E10.14, E10.15, E10.16, E11.1, E11.2, E11.3, E11.4, E11.5, E12.1, E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9 · outras delegações
- E13.10, E13.11, E13.12, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E15.7, E15.8, E15.9, E15.10, E15.11, E15.12, E15.13, E15.14, E15.15, E15.16, E16.1, E16.2, E16.3, E16.4, E16.5, E16.6, E16.7, E16.8, E17.1, E17.2, E17.3, E17.4, E18.1, E18.2, E18.3, E18.4, E18.5 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-dica/web/src/components/charts/Barras.tsx` · existe
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
