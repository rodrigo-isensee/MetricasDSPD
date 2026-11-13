Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/docs-check-antigos   Base: develop   Base-sha: e5092e05d1c63bdc75d4308683a8f4e73b4a3931
Etapa: codigo   Cobre: E1.13

## Objetivo
Fazer o forge-check docs voltar a rc=0 na develop: três documentos antigos (042, 077 e 059) quebram a ferramenta, e por isso nenhum parecer novo consegue cumprir a prova de rc=0.

## Entregar
- "E1.13 (tech-…" (E1.13)
- (E1.13) Na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (branch fix/docs-check-antigos, em e5092e05 = ponta da develop): rode forge-check docs e corrija só a FORMA que ele aponta em docs/reviews/042-protecao-develop-r1.md (achados longos; parecer reprovado sem achado bloqueante: resolva pela forma que a ferramenta aceita sem mudar o veredito histórico, ou registre a razão), docs/reviews/077-l4a-tela-janela-fluxo.md (linha de achado fora do formato) e docs/architecture/features/059-dicionario-apontamento.md (frontmatter: contrato e tipo). Não mude conteúdo, veredito nem data. Se outro arquivo aparecer, corrija igual e liste. Depois forge-check docs com rc=0. Commit (mensagem de uma linha) e push sem -u nem force, git fora do sandbox (PATH do nvm por export): git push origin HEAD:refs/heads/fix/docs-check-antigos. Não abra PR (o Jarvis pede ao assistente do app). Leve na máquina, nada em /tmp.
- arquivos: docs/reviews/, docs/architecture/features/

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/docs-check-antigos` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 102-forge-0460 --branch fix/docs-check-antigos --base develop --base-sha e5092e05d1c63bdc75d4308683a8f4e73b4a3931 --etapa codigo` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
