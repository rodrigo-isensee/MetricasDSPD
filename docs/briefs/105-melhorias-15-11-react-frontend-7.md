Agente destino: forge:react-frontend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: feature/105-k361-o8-sem-tamanho   Base: develop   Base-sha: 58a1e48b32ab9a6e49a6e02be5b0a34e170ce56d
Etapa: codigo   Cobre: E3.17

## Objetivo
O tipo sem tamanho no O8 tem texto que explica a ausência.

## Entregar
- "E3.17 (react-frontend): K-361 volta 1: A1 bloqueante do QA, R-1 a R-3 do UX e A1 do review." (E3.17)
- (E3.17, E3) (E1) (E2) (E4) (E5) (E6) nada aqui. git fetch; git switch --no-track -C k361-v1 origin/feature/105-k361-o8-sem-tamanho (a worktree tem docs/ux/105-revisao-k361.md não versionado, do UX: commite-o junto). A1 do QA (docs/qa/105-k361.md, bloqueante): ramos.test.tsx:364 não prova que o tipo sem tamanho saiu do gráfico (o svg lido é o ícone da legenda); espie as categorias da Barras com vi.mock de @/components/charts/Barras, como o QA mostrou, e confirme que o mutante categorias={ok.map cai. R-1 do UX (médio): o título Por tamanho declarado (h4) também quando o gráfico é desenhado, com o teste da linha 332. R-3: o teste do CA-3 confere mediana e P85 na tabela. R-2: o texto do CA-4 em docs/ux/105-k361-o8-sem-tamanho.md (P85 tem dígitos). A1 do review: não calcular comTamanho e semTamanho quando motivoPorTamanho está definido (fluxo.tsx:133). Testes tocados, tsc e prettier do web, --maxWorkers=2. Push sem -u nem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/105-k361-o8-sem-tamanho. Sem PR.
- arquivos: web/, docs/ux/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 32a1db581192e28c356cc0b035088257e272f117f72850b0cc7d76a94d5630c9 (8 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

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
- "E1.10 (n…" · outra
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E3.3 (q…" · outra
- "E3.4 (r…" · outra
- "E3.5 (t…" · outra
- "E3.6 (q…" · outra
- "E3.7 (u…" · outra
- "E3.8 (t…" · outra
- "E3.9 (r…" · outra
- "E3.10 (r…" · outra
- "E3.11 (t…" · outra
- "E3.12 (q…" · outra
- "E3.13 (r…" · outra
- "E3.14 (t…" · outra
- "E3.15 (q…" · outra
- "E3.16 (u…" · outra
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
- "E6.6 (n…" · outra
- "E6.7 (u…" · outra
- "E6.8 (n…" · outra
- "E7.1 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/105-k361-o8-sem-tamanho` igual ao head local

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
