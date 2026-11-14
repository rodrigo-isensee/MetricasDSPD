Agente destino: forge:react-frontend
Pedido: 097-resumo-filtro-time
Tipo: codigo
Branch: fix/k295-l6-web   Base: develop   Base-sha: e5092e05d1c63bdc75d4308683a8f4e73b4a3931
Etapa: codigo   Cobre: E4.59

## Objetivo
Junção do K-295 (PR 402) com a develop: conflito em web/src/features/filtros/codec.ts, onde o K-295 (mapa de tipos num lugar só, TIPO_POR_ID) e o K-287 (sem o apelido dos ids da Sustentação, já na develop) mexeram.

## Entregar
- "E4.59 (react…" (E4.59)
- (E4.59) Na worktree /home/rodrigoisensee/MetricasDSPD-052g (branch fix/k295-l6-web, head 97a2cfca): git fetch origin e git merge origin/develop (merge, sem rebase); resolva o conflito em codec.ts mantendo os dois lados: o codec usa TIPO_POR_ID de packages/contratos (K-295) e não tem mais o apelido nem o parâmetro apelido do lerLista (K-287). Confira que nenhum outro arquivo da junção ficou incoerente (grep por idEquipeSustentacao e EQUIPES_SUSTENTACAO_ID: não podem voltar). Um por vez: format:check, lint-alterados, typecheck-alterados, os testes de filtros e do codec com --maxWorkers=2 e a cobertura da web com --maxWorkers=2. Commit do merge e push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k295-l6-web). Um pesado por vez na máquina (pgrep -a node), nada em /tmp, mais de 10 minutos num comando pare e relate.
- arquivos: web/src/, packages/contratos/

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 249482bbbfec064dfa5e218a8eca03facebc278c304cb37f3d77cdfb7952519b (20 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.59 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E1.2 …" · outra
- "E1.3 …" · outra
- "E1.4 …" · outra
- "E1.5 …" · outra
- "E1.6 …" · outra
- "E1.7 …" · outra
- "E1.8 …" · outra
- "E2.1 …" · outra
- "E2.2 …" · outra
- "E2.3 …" · outra
- "E3.1 …" · outra
- "E3.2 …" · outra
- "E3.3 …" · outra
- "E3.4 …" · outra
- "E3.5 …" · outra
- "E3.6 …" · outra
- "E3.7 …" · outra
- "E4.1 …" · outra
- "E4.2 …" · outra
- "E4.3 …" · outra
- "E4.4 …" · outra
- "E4.5 …" · outra
- "E4.6 …" · outra
- "E4.7 …" · outra
- "E4.8 …" · outra
- "E4.9 …" · outra
- "E4.10 …" · outra
- "E4.11 …" · outra
- "E4.12 …" · outra
- "E4.13 …" · outra
- "E4.14 …" · outra
- "E4.15 …" · outra
- "E4.16 …" · outra
- "E4.17 …" · outra
- "E4.18 …" · outra
- "E4.19 …" · outra
- "E4.20 …" · outra
- "E4.21 …" · outra
- "E4.22 …" · outra
- "E4.23 …" · outra
- "E4.24 …" · outra
- "E4.27 …" · outra
- "E4.28 …" · outra
- "E4.29 …" · outra
- "E4.30 …" · outra
- "E4.31 …" · outra
- "E4.32 …" · outra
- "E4.33 …" · outra
- "E4.34 …" · outra
- "E4.35 …" · outra
- "E4.36 …" · outra
- "E4.37 …" · outra
- "E4.38 …" · outra
- "E4.39 …" · outra
- "E4.40 …" · outra
- "E4.41 …" · outra
- "E4.42 …" · outra
- "E4.43 …" · outra
- "E4.44 …" · outra
- "E4.45 …" · outra
- "E4.46 …" · outra
- "E4.47 …" · outra
- "E4.48 …" · outra
- "E4.49 …" · outra
- "E4.50 …" · outra
- "E4.51 …" · outra
- "E4.52 …" · outra
- "E4.53 …" · outra
- "E4.54 …" · outra
- "E4.55 …" · outra
- "E4.56 …" · outra
- "E4.57 …" · outra
- "E4.58 …" · outra
- "E5.1 …" · outra
- "E5.2 …" · outra
- "E5.3 …" · outra
- "E5.4 …" · outra
- "E6.1 …" · outra
- "E6.2 …" · outra
- "E6.3 …" · outra
- "E6.4 …" · outra
- "E6.5 …" · outra
- "E7.1 …" · outra
- "E7.2 …" · outra
- "E8.1 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k295-l6-web` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 097-resumo-filtro-time --branch fix/k295-l6-web --base develop --base-sha e5092e05d1c63bdc75d4308683a8f4e73b4a3931 --etapa codigo` · espera: rc=0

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
