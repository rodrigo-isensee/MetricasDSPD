Agente destino: forge:software-architect
Pedido: 117-preferencias-exibidas
Tipo: codigo
Etapa: codigo   Cobre: E1.5

## Objetivo
Volta do desenho 117: review A1 a A6, ajustes de segurança e ADR nova da exceção.

## Entregar
- "E1.5 (software-architect): volta do desenho 117 pelo review E1.4 (A1 a A6) e pela segurança E1.3 (S1 a S6 ajustados), mais a ADR nova da exceção." (E1.5)
- (E1.5) Review docs/reviews/117-preferencias-exibidas.md (reprovado até A1 a A6) e segurança docs/security/117-preferencias-exibidas.md com o modelo docs/security/ameacas/117-preferencias-exibidas.md (aprovado com S1 a S6 ajustados), neste repositório. Ajuste docs/architecture/117-preferencias-exibidas.md: A1 e S6 (revisao_base única com ON CONFLICT DO NOTHING, conflito 409); A2 (o que o painel mostra enquanto o GET /exibicao não volta, sem deslocar a tela); A3 (papel novo em deploy/sql/00_papeis_e_banco.sql, init do docker e grants.ts; B3b cortado em B3b-1 e B3b-2); A4: DECISÃO DO TIME (sem afrouxar a ADR 0003): o limite de 300 ms da C4 fica, e a CI passa a medir o painel com uma marcação real (A7 do review); se passar do limite, o lote para e volta; A5 (a exceção da 4b vai numa ADR nova que altera a tabela de módulos da 0013, com remissão na 0008; escreva essa ADR como proposta); A6 (F7 em F7a e F7b, F8 em F8a e F8b); e os ajustes de segurança S1 a S6 e os requisitos novos (papel só insere conteudo e revisao_base, CHECK de tamanho, escrita só em HTTPS ou loopback, roteiro de rotação e desligamento, limite global 10 erros em 15 min e 60 gravações por hora, 413 acima de 16 KiB, código só na memória da aba). Aplique ou responda os recomendados A7 a A12, um por linha. Só documento, sem commit.
- (E1.5) (E1) aqui, desenho. (E2) aqui, onde fica guardado.
- arquivos: docs/architecture/117-preferencias-exibidas.md, docs/adr/

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E1.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até ac19607c0429f27cb608e2f63503798fac0ad0b494c8a4522cf7d074294d0176 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0008, ADR 0003

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/reviews/117-preferencias-exibidas.md · existe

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
