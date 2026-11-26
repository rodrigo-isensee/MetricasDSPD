Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-textos-demais   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E8.6

## Objetivo
K-586, volta do review dos textos dos outros painéis.

## Entregar
- "E8.6 (react-frontend): K-586, volta do review dos textos dos outros painéis." (E8.6)
- (E8.6) (E8) e (E1) aqui, volta do review. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-demais (branch feature/113-textos-demais) (outro repositório: o front, head 4c87276e (outro repositório)). Volta única do review reprovado em docs/reviews/113-textos-demais.md (nesta worktree, head 4c87276e (outro repositório)): corrija os 4 bloqueantes, cada um uma frase, pelo texto sugerido no parecer e conferindo o cálculo em packages/metricas/src do back (repositório /home/rodrigoisensee/Metricas/MetricasDSPD, só leitura): A1, T4 em tatico/notas.ts: divide o total de chegadas pelo total de entregas (t4.ts), não razão de medianas; A2, T4: semanas completas do período escolhido no painel, não últimas 12 semanas; A3, S2 em sustentacao/notas.ts: período do painel, não últimas 12 semanas; A4, S5: escalado é o chamado resolvido em N2, N3 ou Fornecedor (s5.ts), não do N1 para o N3. Os recomendados não entram (viram cartão). Ajuste o teste de texto se algum citar a frase antiga. Typecheck do web rc 0 e vitest --maxWorkers=2 das pastas tatico e sustentacao, carga abaixo de 4; não rode o pronto nem e2e. Não commite. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/tatico/, web/src/features/sustentacao/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E8.6` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 3b5db011da3b90f66615e5cc1e8237b8b3a776a9ff5bf5b5215e8b63681b1e72 (14 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E8.1, E8.2, E8.3, E8.4, E8.5, E9.1, E9.2, E10.1, E12.1, E13.1 · outras delegações
- E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E16.1, E16.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-demais/web/src/features/tatico/notas.ts` · existe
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
