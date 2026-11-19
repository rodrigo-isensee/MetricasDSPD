Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: fix/098-a2-rotulos-origem   Base: develop   Base-sha: 5c3135314bb867afbf72ecf1a99aaab1bb6ed683
Etapa: codigo   Cobre: E1.24

## Objetivo
Correção urgente do recorte do Acelerato: os rótulos do dicionário divergem do texto da origem e a coleta da homologação para com fora-do-recorte.

## Entregar
- "E1.24 (node-backend): rótulos do recorte iguais ao texto da origem e erro fora-do-recorte com o campo." (E1.24)
- (E1.24, E2) (E1) nada aqui. (E2) (E1.24) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-rotulos (com node_modules). Os nomes exatos da origem estão em /home/rodrigoisensee/pedidos-assistente/fila650-ASSISTENTE-nomes-140311.txt (consulta só leitura do assistente; a equipe 103 tem um espaço no fim do nome na origem, marcado lá com o símbolo de espaço). Pelo diagnóstico /home/rodrigoisensee/MetricasDSPD-wt/098-a2/docs/analises/098-fora-do-recorte.md (conferirRecorte em server/src/modulos/acelerato/allow-list.ts compara o nome com o rótulo exatamente): acerte em docs/architecture/fontes/acelerato-dominio.json o rótulo do tipo 23, das organizações 3 e 13 e das equipes do recorte para o texto exato da origem (acentos, hífens e o espaço final da 103); as equipes do recorte que não aparecem na consulta ficam como estão e você as lista no relatório; REMOVER EQUIPE (10) e 00. Geral (1) continuam fora (P-110-40). Inclua a melhoria do diagnóstico: o erro fora-do-recorte passa a dizer qual campo divergiu (tipo, organização ou equipe), só com ids e nome da coluna, sem valor. Teste que falha antes e passa depois com os nomes da origem (incluindo o espaço final). Rode, um de cada vez, os testes tocados (acelerato-allow-list, dominio-acelerato-real, apoio-l9c), tsc e eslint do server, e cole os rc. (E3) e (E4) ficam fora. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/fontes/ server/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.24` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até f9f63d3b5ab218c4cb387dbab64d361763bc04bb7a210423a0b7708776113c8e (11 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/098-a2-rotulos-origem` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 098-acelerato-todos-os-times --branch fix/098-a2-rotulos-origem --base develop --base-sha 5c3135314bb867afbf72ecf1a99aaab1bb6ed683 --etapa codigo` · espera: rc=0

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
