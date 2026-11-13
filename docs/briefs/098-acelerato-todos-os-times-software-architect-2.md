Agente destino: forge:software-architect
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.2

## Objetivo
O dono rodou as consultas só de leitura do 098 e do 099 em 2026-11-12 (30 de 31 ok) e mandou seguir sem esperar por ele. A saída, já filtrada pelo script (só números, datas e nomes de domínio), está em /home/rodrigoisensee/consultas-098-099-2026-11-12.txt, fora do repositório. Ela responde o recorte do 098.

## Entregar
- "E1.2 (software-architect): da saída das consultas rodadas pelo dono em 2026-11-12 (/home/rodrigoisensee/consultas-098-099-2026-11-12.txt, fora do repositório), a lista explícita de chaves de equipe do Acelerato no recorte "todos os times" (P-098-1 = a), o dicionário de times do BusinessMap para o bm:ref-sync e a lista dos 47 times "Workflow <id>" com o nome real, para o dono revisar antes de gravar; nenhum nome de pessoa; as perguntas P-098-2 a P-098-5 que a saída responde ou deixa abertas." (E1.2)
- (E1.2) Com C-AC1 a C-AC4 e o docs/analises/098-discovery.md: a lista explícita de chaves de equipe do Acelerato no recorte "todos os times", mantendo o tipo DSPD - SSSC e as organizações do DSPD (P-098-1 = a), pronta para o docs/architecture/fontes/acelerato-dominio.json (proposta, sem gravar o arquivo).
- (E1.2) Com C-BM1 a C-BM5: o dicionário de times do BusinessMap para o bm:ref-sync e a tabela dos 47 times "Workflow <id>" com o nome real do workflow, para o dono revisar antes de gravar; marque todo nome que pareça nome de pessoa ou de cliente (não copie: escreva [revisar] e o id).
- (E2) (E3) (E4) Cobertos pelos itens acima.
- (E1.2) Quais das perguntas P-098-2 a P-098-5 a saída já responde e quais seguem com o dono, com recomendação; os lotes de implementação seguintes. Tudo em docs/analises/098-recorte-e-dicionario.md (novo), sem commit.
- arquivos: docs/analises/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até b92b7e5c3cd4609030868a59ec709214e3c7a7310ebf54e114c44676aa93cc58 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (software-architect): discovery de E2 a E4, com as consultas só de leitura para o dono." · etapa de outra delegação; continua no pedido

## Pronto quando
- PQ-1 (arquivo): `test -e docs/analises/098-recorte-e-dicionario.md`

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
