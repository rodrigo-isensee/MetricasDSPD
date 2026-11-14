Agente destino: forge:node-backend
Pedido: 097-resumo-filtro-time
Tipo: codigo
Branch: feature/097-k332-setores   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E4.85

## Objetivo
O dono escolheu a grafia oficial dos setores: o quadro 24 é Escritório de Processos e Projetos.

## Entregar
- "E4.85 (node-backend): K-332, decisão 5a do dono: rótulo do quadro 24 passa a Escritório de Processos e Projetos no dicionário de setores, com o teste do arquivo versionado, na feature/097-k332-setores." (E4.85)
- (E4.85, E7) K-332, decisão 5a do dono (14/11): o rótulo do quadro 24 passa de Escritório de Projetos para Escritório de Processos e Projetos; o quadro 25 fica Sistemas de Vendas e Operações (já está assim); o quadro 35 fica fora (decisão 4a). Worktree /home/rodrigoisensee/MetricasDSPD-052d, HEAD destacado na ponta da origin/feature/097-k332-setores (com review, segurança e QA aprovados). Arquivos que esta etapa toca: docs/architecture/fontes/businessmap-dominio.json (só o rótulo do 24 e, se houver, a frase da regra que cita a pergunta da grafia), server/tests/dominio-businessmap.test.ts e server/tests/k332-setores-real.qa.test.ts (os testes que fixam os 6 nomes), docs/api/metricas.md se citar o nome. Nada mais. Testes do domínio e do setor no server (vitest com --maxWorkers=2; antes, confira FORA do sandbox com ps -eo pid,etime,cmd se há vitest, eslint, tsc ou playwright rodando). Banco local proibido. Commit sobre o HEAD destacado e push HEAD:refs/heads/feature/097-k332-setores, sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/097-k332-setores). Não abra PR. Nada em /tmp.
- arquivos: docs/architecture/fontes/businessmap-dominio.json, server/tests/dominio-businessmap.test.ts, server/tests/k332-setores-real.qa.test.ts, docs/api/metricas.md

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 8f367b26d3dcbd5d03aa00e49100eee86fbaadf694ea76af683ac339055e7d05 (25 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.85 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-14 13:33): Grafia dos setores, opção 5a: quadro 24 = Escritório de Processos e Projetos; quadro 25 = Sistemas de Vendas e Operações (como na lista dos 7 setores de 11/11). Muda o rótulo do 24 no dicionário do K-332 (o 25 já está assim); E4.85 ao node-backend na branch do K-332 → "a" · atributos: confere=seguro; forge=0.46.0
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (ux-des…" · outra
- "E1.2 (softwa…" · outra
- "E1.3 (ux-des…" · outra
- "E1.4 (node-b…" · outra
- "E1.5 (tech-l…" · outra
- "E1.6 (react-…" · outra
- "E1.7 (softwa…" · outra
- "E1.8 (react-…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (securi…" · outra
- "E2.3 (react-…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (tech-l…" · outra
- "E3.3 (qa-eng…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (ux-des…" · outra
- "E3.6 (react-…" · outra
- "E3.7 (react-…" · outra
- "E4.1 (node-b…" · outra
- "E4.2 (node-b…" · outra
- "E4.3 (node-b…" · outra
- "E4.4 (node-b…" · outra
- "E4.5 (node-b…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (react-…" · outra
- "E4.8 (react-…" · outra
- "E4.9 (node-b…" · outra
- "E4.10 (node-b…" · outra
- "E4.11 (node-b…" · outra
- "E4.12 (react-…" · outra
- "E4.13 (tech-l…" · outra
- "E4.14 (tech-l…" · outra
- "E4.15 (qa-eng…" · outra
- "E4.16 (react-…" · outra
- "E4.17 (tech-l…" · outra
- "E4.18 (react-…" · outra
- "E4.19 (tech-l…" · outra
- "E4.20 (node-b…" · outra
- "E4.21 (tech-l…" · outra
- "E4.22 (qa-eng…" · outra
- "E4.23 (tech-l…" · outra
- "E4.24 (qa-eng…" · outra
- "E4.27 (tech-l…" · outra
- "E4.28 (qa-eng…" · outra
- "E4.29 (tech-l…" · outra
- "E4.30 (qa-eng…" · outra
- "E4.31 (ux-des…" · outra
- "E4.32 (tech-l…" · outra
- "E4.33 (tech-l…" · outra
- "E4.34 (react-…" · outra
- "E4.35 (react-…" · outra
- "E4.36 (react-…" · outra
- "E4.37 (tech-l…" · outra
- "E4.38 (ux-des…" · outra
- "E4.39 (qa-eng…" · outra
- "E4.40 (tech-l…" · outra
- "E4.41 (qa-eng…" · outra
- "E4.42 (tech-l…" · outra
- "E4.43 (qa-eng…" · outra
- "E4.44 (tech-l…" · outra
- "E4.45 (ux-des…" · outra
- "E4.46 (tech-l…" · outra
- "E4.47 (react-…" · outra
- "E4.48 (react-…" · outra
- "E4.49 (tech-l…" · outra
- "E4.50 (ux-des…" · outra
- "E4.51 (qa-eng…" · outra
- "E4.52 (tech-l…" · outra
- "E4.53 (ux-des…" · outra
- "E4.54 (qa-eng…" · outra
- "E4.55 (tech-l…" · outra
- "E4.56 (tech-l…" · outra
- "E4.57 (qa-eng…" · outra
- "E4.58 (qa-eng…" · outra
- "E4.59 (react-…" · outra
- "E4.60 (tech-l…" · outra
- "E4.61 (qa-eng…" · outra
- "E4.62 (node-b…" · outra
- "E4.63 (tech-l…" · outra
- "E4.64 (qa-eng…" · outra
- "E4.65 (node-b…" · outra
- "E4.66 (react-…" · outra
- "E4.67 (softwa…" · outra
- "E4.68 (node-b…" · outra
- "E4.69 (react-…" · outra
- "E4.70 (react-…" · outra
- "E4.71 (ux-des…" · outra
- "E4.72 (node-b…" · outra
- "E4.73 (tech-l…" · outra
- "E4.74 (qa-eng…" · outra
- "E4.75 (ux-des…" · outra
- "E4.76 (tech-l…" · outra
- "E4.77 (qa-eng…" · outra
- "E4.78 (ux-des…" · outra
- "E4.79 (node-b…" · outra
- "E4.80 (tech-l…" · outra
- "E4.81 (securi…" · outra
- "E4.82 (qa-eng…" · outra
- "E4.83 (tech-l…" · outra
- "E4.84 (tech-l…" · outra
- "E5.1 (react-…" · outra
- "E5.2 (react-…" · outra
- "E5.3 (react-…" · outra
- "E5.4 (ux-des…" · outra
- "E6.1 (node-b…" · outra
- "E6.2 (tech-l…" · outra
- "E6.3 (qa-eng…" · outra
- "E6.4 (tech-l…" · outra
- "E6.5 (node-b…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E8.1 (ux-des…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/097-k332-setores` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter @metricas-dspd/server exec vitest run --maxWorkers=2` · espera: rc=0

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
