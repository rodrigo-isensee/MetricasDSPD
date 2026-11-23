Agente destino: forge:software-architect
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-apontamento-filtros   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E16.1

## Objetivo
K-600, plano dos dois modos de recorte do Apontamento.

## Entregar
- "E16.1 (software-architect): K-600, plano dos dois modos de recorte do Apontamento." (E16.1)
- (E16.1) (E16) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k600-apont (branch docs/113-apontamento-filtros) (só leitura; base origin/develop ce224f15). Correção do dono na aba Apontamento: dois modos de recorte que se excluem. Por projeto: todos os apontamentos de todas as pessoas que trabalharam no projeto escolhido, de qualquer setor ou equipe. Por setor e equipe: só as pessoas daquele time e os apontamentos delas, em qualquer projeto. Ao escolher um modo, os filtros do outro ficam travados ou limpos, com uma frase dizendo por quê; período, tipo e os demais valem para os dois. Só leitura, resposta em docs/architecture/113-apontamento-dois-modos.md: o que existe hoje (filtros e consulta do Apontamento no servidor, contrato do filtro em packages/contratos, tela no front em /home/rodrigoisensee/MetricasDSPD-wt/front-113-s3/web/src/features/apontamento), o que muda em cada lado, a regra de quem é pessoa do time (de onde vem o vínculo pessoa e time, sem inventar), os cuidados de dado de pessoa (o que já está decidido para o Apontamento, sem ampliar exposição nem criar ranking) e os lotes de até 150 linhas com o papel de cada um. Se faltar regra de negócio, escreva a pergunta ao dono. O back não sobe hoje. Você não tem Bash.  Sem commit (o assistente commita).
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E16.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 584901af1b9af6ca9795807147550af0e2e0ebee61eb3b4aad610a78e8a00b16 (7 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E8.1, E9.1, E9.2, E10.1, E12.1, E13.1, E13.2, E13.3, E13.4, E13.5, E14.1, E14.2 · outras delegações
- E14.3, E15.1, E15.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k600-apont/docs/briefing-execucao-metricas.md` · existe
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
