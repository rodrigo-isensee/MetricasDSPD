Agente destino: forge:ux-designer
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: docs/105-ux-ajustes   Base: develop   Base-sha: 58a1e48b32ab9a6e49a6e02be5b0a34e170ce56d
Etapa: codigo   Cobre: E3.7

## Objetivo
Especificações de UX coerentes com as decisões do dono.

## Entregar
- "E3.7 (ux-designer): UX: K-357, A1 do QA do K-329 e K-361 (especificações)." (E3.7)
- (E3.7, E3) (E1) (E2) (E4) (E5) (E6) nada aqui. Só documentos de UX, sem código (você não commita; o tech-lead commita depois): (1) K-357: em docs/ux/099-k297-k314.md, o exemplo "1,3 dia útil" contradiz a regra de singular até 1,0; corrija o exemplo. (2) A1 do QA do K-329: CA-1 e CA-2 de docs/ux/099-k297-k314.md (perto da linha 25) pedem parágrafo sem número e total só no contador, mas a decisão 30a do dono (pedido 099) pôs 62 métricas no parágrafo e N de 65 linhas no contador; atualize a especificação e diga se o texto deve explicar a relação 62 e 65 (A1 do review do K-329). (3) K-361: no O8, quando um tipo de demanda publica a divisão por tamanho e outro não tem tamanho, o tipo sem tamanho aparece só com o rótulo (web/src/features/complementares/fluxo.tsx perto da linha 189); escreva a especificação curta do que mostrar (texto, sem inventar dado), num arquivo novo docs/ux/105-k361-o8-sem-tamanho.md, com critérios de aceite.
- arquivos: docs/ux/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até dc12110884f23918ac263898f6f3645dd5b2d2e2409b4a39b470929e899d1295 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (n…" · outra
- "E1.5 (n…" · outra
- "E1.6 (n…" · outra
- "E1.7 (n…" · outra
- "E1.8 (t…" · outra
- "E1.9 (q…" · outra
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E3.3 (q…" · outra
- "E3.4 (r…" · outra
- "E3.5 (t…" · outra
- "E3.6 (q…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra
- "E6.3 (t…" · outra
- "E6.4 (q…" · outra
- "E6.5 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/ux/105-k361-o8-sem-tamanho.md` · espera: contém 'CA-'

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
