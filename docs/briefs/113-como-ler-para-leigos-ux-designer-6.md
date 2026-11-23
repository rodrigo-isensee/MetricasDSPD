Agente destino: forge:ux-designer
Pedido: 113-como-ler-para-leigos
Tipo: review
Branch: feature/113-cores-solidas   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: review   Cobre: E13.8
Revisar-sha: ce224f155aa3b41de36a4157ba1d259767d51eee

## Objetivo
revalidação de UX das cores sólidas.

## Entregar
- "E13.8 (ux-designer): revalidação de UX das cores sólidas." (E13.8)
- (E13.8) (E13) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-cores (branch feature/113-cores-solidas) (outro repositório: o front, head 0068d2bd (outro repositório), só leitura). Revalidação, só leitura, do parecer docs/ux/113-cores-solidas-revisao.md: confira no código que o A1 (borda na cor da superfície entre segmentos) e o A4 (sem repetir cor até a 10ª série) foram feitos e que P1 a P5 seguem com cores distintas na ordem (decisão do dono ainda pendente na pergunta 9). Atualize o parecer.  Sem commit (o assistente commita).
- arquivos: docs/ux/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E13.8` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 584901af1b9af6ca9795807147550af0e2e0ebee61eb3b4aad610a78e8a00b16 (7 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E8.1, E9.1, E9.2, E10.1, E12.1, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7 · outras delegações
- E14.1, E14.2, E14.3, E15.1, E15.2, E16.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-cores/web/src/components/charts/Barras.tsx` · existe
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
