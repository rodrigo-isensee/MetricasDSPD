Agente destino: forge:node-backend
Pedido: 097-resumo-filtro-time
Tipo: codigo
Branch: feature/097-k337-web   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E4.148

## Objetivo
O filtro Setor também recorta a aba Apontamento, sem expor dado de pessoa.

## Entregar
- "E4.148 (node-backend): K-337, trazer a develop para a feature/097-k337-web (conflito em CHANGELOG.md, docs/api/apontamento.md e server/src/modulos/apontamento/servico.ts, ao lado do ID_SEM_PROJETO do K-324) e commitar o delta de UX aprovado da E4.133 (docs/ux/097-revisao-k337-delta.md, sem rastreio na worktree 041b)." (E4.148)
- (E4.148, E4) (E1) (E2) (E3) nada aqui. Na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (limpa; reservada), branch feature/097-k337-web. Fora do sandbox: git fetch; git switch -C k337-dev-e4148 origin/feature/097-k337-web (nome temporário único desta etapa); git merge --no-edit origin/develop. Resolva os conflitos mantendo as duas mudanças: CHANGELOG.md (as duas linhas), docs/api/apontamento.md (o texto do setor e o do K-324) e server/src/modulos/apontamento/servico.ts (a linha setor do K-337 e o ID_SEM_PROJETO do K-324 A+B, cada um com o seu efeito; não mude regra de nenhum dos dois). Se a resolução pedir decidir regra, pare e relate. Depois, num commit próprio, o parecer de UX aprovado: leia /home/rodrigoisensee/Metricas/MetricasDSPD-041b/docs/ux/097-revisao-k337-delta.md (só leitura; aquela worktree é de outra branch, não toque nela) e grave o mesmo conteúdo com Write em docs/ux/097-revisao-k337-delta.md desta worktree (o papel de UX não tem shell). Rode os testes dos arquivos em conflito com vitest --maxWorkers=2, da pasta do pacote, tsc e eslint; banco local proibido. Push sem -u nem force, git fora do sandbox, numa chamada própria: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/097-k337-web. CI: uma consulta. Sem PR. Temporários só no scratchpad.
- arquivos: CHANGELOG.md, docs/api/apontamento.md, server/, web/src/, docs/ux/097-revisao-k337-delta.md

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até abe5075c0736437cb3d6115d26c1cbf985afe312510d51a38304ec3b9556dba8 (29 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.148 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (u…" · outra
- "E1.2 (s…" · outra
- "E1.3 (u…" · outra
- "E1.4 (n…" · outra
- "E1.5 (t…" · outra
- "E1.6 (r…" · outra
- "E1.7 (s…" · outra
- "E1.8 (r…" · outra
- "E2.1 (n…" · outra
- "E2.2 (s…" · outra
- "E2.3 (r…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E3.3 (q…" · outra
- "E3.4 (t…" · outra
- "E3.5 (u…" · outra
- "E3.6 (r…" · outra
- "E3.7 (r…" · outra
- "E4.1 (n…" · outra
- "E4.2 (n…" · outra
- "E4.3 (n…" · outra
- "E4.4 (n…" · outra
- "E4.5 (n…" · outra
- "E4.6 (n…" · outra
- "E4.7 (r…" · outra
- "E4.8 (r…" · outra
- "E4.9 (n…" · outra
- "E4.10 (n…" · outra
- "E4.11 (n…" · outra
- "E4.12 (r…" · outra
- "E4.13 (t…" · outra
- "E4.14 (t…" · outra
- "E4.15 (q…" · outra
- "E4.16 (r…" · outra
- "E4.17 (t…" · outra
- "E4.18 (r…" · outra
- "E4.19 (t…" · outra
- "E4.20 (n…" · outra
- "E4.21 (t…" · outra
- "E4.22 (q…" · outra
- "E4.23 (t…" · outra
- "E4.24 (q…" · outra
- "E4.27 (t…" · outra
- "E4.28 (q…" · outra
- "E4.29 (t…" · outra
- "E4.30 (q…" · outra
- "E4.31 (u…" · outra
- "E4.32 (t…" · outra
- "E4.33 (t…" · outra
- "E4.34 (r…" · outra
- "E4.35 (r…" · outra
- "E4.36 (r…" · outra
- "E4.37 (t…" · outra
- "E4.38 (u…" · outra
- "E4.39 (q…" · outra
- "E4.40 (t…" · outra
- "E4.41 (q…" · outra
- "E4.42 (t…" · outra
- "E4.43 (q…" · outra
- "E4.44 (t…" · outra
- "E4.45 (u…" · outra
- "E4.46 (t…" · outra
- "E4.47 (r…" · outra
- "E4.48 (r…" · outra
- "E4.49 (t…" · outra
- "E4.50 (u…" · outra
- "E4.51 (q…" · outra
- "E4.52 (t…" · outra
- "E4.53 (u…" · outra
- "E4.54 (q…" · outra
- "E4.55 (t…" · outra
- "E4.56 (t…" · outra
- "E4.57 (q…" · outra
- "E4.58 (q…" · outra
- "E4.59 (r…" · outra
- "E4.60 (t…" · outra
- "E4.61 (q…" · outra
- "E4.62 (n…" · outra
- "E4.63 (t…" · outra
- "E4.64 (q…" · outra
- "E4.65 (n…" · outra
- "E4.66 (r…" · outra
- "E4.67 (s…" · outra
- "E4.68 (n…" · outra
- "E4.69 (r…" · outra
- "E4.70 (r…" · outra
- "E4.71 (u…" · outra
- "E4.72 (n…" · outra
- "E4.73 (t…" · outra
- "E4.74 (q…" · outra
- "E4.75 (u…" · outra
- "E4.76 (t…" · outra
- "E4.77 (q…" · outra
- "E4.78 (u…" · outra
- "E4.79 (n…" · outra
- "E4.80 (t…" · outra
- "E4.81 (s…" · outra
- "E4.82 (q…" · outra
- "E4.83 (t…" · outra
- "E4.84 (t…" · outra
- "E4.85 (n…" · outra
- "E4.86 (t…" · outra
- "E4.87 (q…" · outra
- "E4.88 (r…" · outra
- "E4.89 (r…" · outra
- "E4.90 (r…" · outra
- "E4.91 (t…" · outra
- "E4.92 (n…" · outra
- "E4.93 (t…" · outra
- "E4.94 (q…" · outra
- "E4.95 (t…" · outra
- "E4.96 (q…" · outra
- "E4.97 (u…" · outra
- "E4.98 (q…" · outra
- "E4.99 (t…" · outra
- "E4.100 (q…" · outra
- "E4.101 (t…" · outra
- "E4.102 (s…" · outra
- "E4.103 (q…" · outra
- "E4.104 (r…" · outra
- "E4.105 (n…" · outra
- "E4.106 (n…" · outra
- "E4.107 (u…" · outra
- "E4.108 (r…" · outra
- "E4.109 (t…" · outra
- "E4.110 (q…" · outra
- "E4.111 (r…" · outra
- "E4.112 (t…" · outra
- "E4.113 (q…" · outra
- "E4.114 (n…" · outra
- "E4.115 (n…" · outra
- "E4.116 (q…" · outra
- "E4.117 (t…" · outra
- "E4.118 (r…" · outra
- "E4.119 (t…" · outra
- "E4.120 (q…" · outra
- "E4.121 (u…" · outra
- "E4.122 (n…" · outra
- "E4.123 (r…" · outra
- "E4.124 (t…" · outra
- "E4.125 (q…" · outra
- "E4.126 (u…" · outra
- "E4.127 (t…" · outra
- "E4.128 (q…" · outra
- "E4.129 (r…" · outra
- "E4.130 (r…" · outra
- "E4.131 (t…" · outra
- "E4.132 (q…" · outra
- "E4.133 (u…" · outra
- "E4.134 (t…" · outra
- "E4.135 (n…" · outra
- "E4.136 (r…" · outra
- "E4.137 (r…" · outra
- "E4.138 (r…" · outra
- "E4.139 (t…" · outra
- "E4.140 (docs/qa/097-k336.md, ponta do QA): testes de Setor no FL3 (CA-39) e de setor na TENDENCIA_FLUXO do Resumo (CA-44, CA-49); A3 recomendado; commit do parecer de UX docs/ux/097-revisao-k336.md, sem rastreio na worktree 056." · etapa de outra delegação; continua no pedido
- "E4.141 (u…" · outra
- "E4.142 (n…" · outra
- "E4.143 (r…" · outra
- "E4.144 (t…" · outra
- "E4.145 (q…" · outra
- "E4.146 (t…" · outra
- "E4.147 (t…" · outra
- "E5.1 (r…" · outra
- "E5.2 (r…" · outra
- "E5.3 (r…" · outra
- "E5.4 (u…" · outra
- "E6.1 (n…" · outra
- "E6.2 (t…" · outra
- "E6.3 (q…" · outra
- "E6.4 (t…" · outra
- "E6.5 (n…" · outra
- "E7.1 (n…" · outra
- "E7.2 (s…" · outra
- "E8.1 (u…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/097-k337-web` igual ao head local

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
