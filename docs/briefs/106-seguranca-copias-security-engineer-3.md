Agente destino: forge:security-engineer
Pedido: 106-seguranca-copias
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.10

## Objetivo
Revalidação 2 da opção C: só A7 e A8.

## Entregar
- "E1.10 (security-engineer): revalidação 2 da opção C (só A7 e A8)." (E1.10)
- (E1.10, E1) (E2) (E3) (E4) (E5) (E6) nada aqui. Atualize docs/security/106-opcao-c.md com a seção Revalidação 2: confira só A7 (passo 2 da C.5 sem ultimo-backup-ok e listas.json, 21 recusados, linhas 20 e 212) e A8 (limite do curinga na C.4) em docs/devops/106-cofre.md. Só dentro da proteção, sem executar, sem ler .env. Sem commit.
- arquivos: docs/security/

## Ler
- comece por `forge-check proximo 106-seguranca-copias` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/106-seguranca-copias.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 106-seguranca-copias até 44407c3aaeb50d57ed8c0b830350f8f6717992b267c02fbbc4cad2dd80820474 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/106-seguranca-copias.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.2"
- "E1.3"
- "E1.4"
- "E1.5"
- "E1.6"
- "E1.7"
- "E1.8"
- "E1.9"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/security/106-opcao-c.md`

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
