Agente destino: forge:react-frontend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: feature/099-c3-o12-acordos   Base: develop   Base-sha: 188af693e34d50e223c30162f427e501c1ac7408
Etapa: codigo   Cobre: E5.1

## Objetivo
O e2e do O12 passa com o dado real.

## Entregar
- "E5.1 (react-frontend): O12 (PR 451, a3eb8ae3) vermelho no e2e: b12-fluxo.spec.ts:231 B3-002 não acha o link "Ver O12" na faixa de atenção do painel semanal." (E5.1)
- (E5.1, E5) (E1) (E2) (E3) (E4) nada aqui. CI do PR 451 (job e2e-parte 1/2, run 43719296938): e2e/tests/b12-fluxo.spec.ts:231, B3-002, falhou duas vezes: getByTestId faixa-atencao, link /Ver O12/ não encontrado. O e2e só roda no PR, então é a primeira vez que roda com O12 real junto com S1, O8 e O16 reais. Ache a causa (a faixa de atenção mudou de conteúdo com o dado real, ou o teste supõe o mock antigo) e corrija o lado certo sem afrouxar o que o teste prova (o hash #o12 abre a Semanal com o O12). Se a correção pedir decidir o que a faixa mostra, pare e relate.
- arquivos: e2e/, web/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 0c8784bc13087743ae517788f17209652cb229011ffdd593580621e8c33b4e10 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (n…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E2.1 (j…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-c3-o12-acordos` igual ao head local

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
