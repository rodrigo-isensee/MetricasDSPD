Agente destino: forge:software-architect
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: fix/098-a2-rotulos-origem   Base: develop   Base-sha: 5c3135314bb867afbf72ecf1a99aaab1bb6ed683
Etapa: codigo   Cobre: E1.27

## Objetivo
Fechar o vocabulário dos times novos do Acelerato (A1 e D3 do plano 098) a partir da coleta 10 da homologação.

## Entregar
- "E1.27 (software-architect): vocabulário dos times novos (A1 e D3) a partir da coleta 10." (E1.27)
- (E1.27, E2) (E1) nada aqui. (E2) A coleta 10 na homologação (dono, 16:19) leu 6343 chamados com foraDoRecorte 0 e estas contagens fora do domínio: etapa 3614, workflow 1166, prioridade 1031 (prioridade fora da escala_p 1031), categoria 716, tipo de prioridade 213, status 195, motivo de encerramento 1 (17 variantes de nome), chamado sem etapas 373, natureza sem prefixo 1059. O dono liberou o painel com os times novos (P-098-3 = A). Leia docs/architecture/features/098-plano.md (A1, A4, D3 e R1), docs/architecture/fontes/acelerato-dominio.json e acelerato-listas.md, e o código que conta cada fora_dominio (server/src/modulos/acelerato/). Entregue em docs/architecture/098-d3-vocabulario.md: (1) o que cada contagem significa e o efeito no painel (valor nulo e contado, ou some, ou quebra métrica); (2) como obter os valores que faltam sem dado pessoal: existe entrada de apoio que lista os valores distintos fora do domínio (apoio-l9c, ac:apoio-colunas)? Se não, especifique a menor entrada nova só com GET e só valores de domínio, para o DevOps rodar; (3) o que é decisão do dono (por exemplo de-para de etapa e de prioridade para P1 a P5) com recomendação e o que o time decide; (4) a ordem do A1 e do A3 (texto da Sustentação) até o painel. Respeite as regras do CLAUDE.md (nada de nome, e-mail ou título no staging; dúvida de regra vira pergunta). (E3) e (E4) ficam fora. Só Write, sem commit. Sem commit.
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.27` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até 2d2a0a1fcfb4e2648f4bd9dd03547d525303811db3c8fe7f63053807193a4e88 (13 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26 · outras delegações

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
