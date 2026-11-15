Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: fix/099-recomendados-o8-o16-o21   Base: develop   Base-sha: 204924b28627505dc6de9fcd2ad906979112a11c
Etapa: codigo   Cobre: E1.4

## Objetivo
Os recomendados do O8, O16 e O21 com o CI verde.

## Entregar
- "E1.4 (node-backend): CI vermelho da" (E1.4)
- (E1.4, E1) (E2) (E3) (E4) (E5) nada aqui. CI do af433a56 (run 43721326902): (1) job testes: packages/contratos cobertura abaixo de 100% (linhas 99,45%, funções 96,29%, ramos 95,4%): o superRefine novo de resultadoO8 precisa de teste no próprio pacote contratos, nos dois ramos; (2) job banco: server/tests/o16-real-c8.pg.test.ts caso (b) "abaixo de 20 entregas a densidade é nula": AssertionError expected 0 to be greater than 0, a guarda de laço não vazio nova não vale nesse caso (sem entregas é o esperado); ajuste a guarda só onde o laço precisa ter itens, sem afrouxar o que o caso prova. Push sem -u nem force.
- arquivos: CHANGELOG.md, packages/, server/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 0c8784bc13087743ae517788f17209652cb229011ffdd593580621e8c33b4e10 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E2.1 (j…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/099-recomendados-o8-o16-o21` igual ao head local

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
