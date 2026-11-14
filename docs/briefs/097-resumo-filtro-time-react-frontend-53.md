Agente destino: forge:react-frontend
Pedido: 097-resumo-filtro-time
Tipo: codigo
Branch: feature/097-k337-web   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E4.129

## Objetivo
O filtro Setor também recorta a aba Apontamento, sem expor dado de pessoa.

## Entregar
- "E4.129 (react-frontend): volta do K-337 web: mapa diário com Setor (aplicaveis, nota, vazio com botão por filtro, dica do atípico, nome acessível, testes), pela decisão do dono e pelos textos da UX; commit da revisão de UX; na feature/097-k337-web." (E4.129)
- (E4.129, E4) Volta do K-337 web na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041b (reservada a esta etapa; há um stash antigo, não o recupere). Ela tem sem rastreio a revisão de UX docs/ux/097-revisao-k337.md: guarde uma cópia no scratchpad antes de trocar de branch e, depois, commite só ela primeiro (docs(ux): revisão do K-337 web). Fora do sandbox: git fetch; git switch --no-track -C k337-web-volta origin/feature/097-k337-web (traz os pareceres de review e QA); confira com git branch --show-current. Decisão do dono (opção a, 14/11): o Setor também recorta o mapa diário, como a Equipe. Achados dos três portões, todos para esta branch: web/src/features/apontamento/components/CartaoDiario.tsx perto da linha 360, aplicaveis passa a ter setor e equipe (confira se o tipo aceita setor); a nota do mapa em textos.ts perto da linha 210 com o texto da UX: "O Setor e a Equipe escolhidos na barra recortam este mapa; os demais filtros e o período da barra não o afetam, e a janela dele é a escolhida aqui. O dia atípico é decidido sobre o dia inteiro da pessoa, em qualquer setor ou equipe."; o mapa vazio com só Setor: "Nenhum apontamento do setor escolhido nesta janela. Troque as datas do mapa ou remova o filtro Setor.", com Setor e Equipe: "Nenhum apontamento do setor e da equipe escolhidos nesta janela. Troque as datas do mapa ou remova os filtros Setor e Equipe.", com um botão Remover filtro por filtro ativo; o texto só com Equipe não muda; a dica do possível erro: "O dia é avaliado com todas as horas da pessoa, não só as do setor ou da equipe escolhidos."; o nome acessível do mapa ganha ", do setor X". Testes do mapa diário com Setor (A5 da UX, A7 do review: o teste de ausência em filtro-setor.test.tsx perto da linha 138 precisa falhar com o defeito). Mutantes das guardas (restaure copiando o original); tsc -b em web/; rode só os arquivos tocados. Commits pequenos. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/097-k337-web. Não espere o CI em laço: consulte uma vez com gh run view e diga o estado. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: docs/ux/097-revisao-k337.md, web/src/features/apontamento/

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 02773ef46f5a63a1ca6c3085d2b3cddca11635e4124860ed6b0357cdbdead5d2 (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.129 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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
- "E4.85 (node-b…" · outra
- "E4.86 (tech-l…" · outra
- "E4.87 (qa-eng…" · outra
- "E4.88 (react-…" · outra
- "E4.89 (react-…" · outra
- "E4.90 (react-…" · outra
- "E4.91 (tech-l…" · outra
- "E4.92 (node-b…" · outra
- "E4.93 (tech-l…" · outra
- "E4.94 (qa-eng…" · outra
- "E4.95 (tech-l…" · outra
- "E4.96 (qa-eng…" · outra
- "E4.97 (ux-des…" · outra
- "E4.98 (qa-eng…" · outra
- "E4.99 (tech-l…" · outra
- "E4.100 (qa-eng…" · outra
- "E4.101 (tech-l…" · outra
- "E4.102 (securi…" · outra
- "E4.103 (qa-eng…" · outra
- "E4.104 (react-…" · outra
- "E4.105 (node-b…" · outra
- "E4.106 (node-b…" · outra
- "E4.107 (ux-des…" · outra
- "E4.108 (react-…" · outra
- "E4.109 (tech-l…" · outra
- "E4.110 (qa-eng…" · outra
- "E4.111 (react-…" · outra
- "E4.112 (tech-l…" · outra
- "E4.113 (qa-eng…" · outra
- "E4.114 (node-b…" · outra
- "E4.115 (node-b…" · outra
- "E4.116 (qa-eng…" · outra
- "E4.117 (tech-l…" · outra
- "E4.118 (react-…" · outra
- "E4.119 (tech-l…" · outra
- "E4.120 (qa-eng…" · outra
- "E4.121 (ux-des…" · outra
- "E4.122 (node-b…" · outra
- "E4.123 (react-…" · outra
- "E4.124 (tech-l…" · outra
- "E4.125 (qa-eng…" · outra
- "E4.126 (ux-des…" · outra
- "E4.127 (tech-l…" · outra
- "E4.128 (qa-eng…" · outra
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
- PQ-1 (push): `git ls-remote origin refs/heads/feature/097-k337-web` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter web exec tsc -b` · espera: rc=0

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
