Agente destino: forge:software-architect
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.3

## Objetivo
Plano técnico do K-274: Acelerato e BusinessMap com todos os times e os 47 times com nome real.

## Entregar
- "E1.3 (software-architect): plano técnico de implementação de E1, E3 e E4 com as decisões 6 a 11 do dono, em lotes por arquivo, para o tech-lead dar a classe." (E1.3)
- (E1.3, E1) (E3) (E4) (E2) nada aqui. Grave docs/architecture/features/098-plano.md: a partir de docs/analises/098-discovery.md, docs/analises/098-recorte-e-dicionario.md e das decisões 6 a 11 do dono no pedido 098, o plano de implementação em lotes por arquivo (recorte do Acelerato com as organizações 3 e 13 no ac:ref-sync e a marca 098:recorte-todos-os-times com recálculo da série, T2.6; dicionário de times do bm:ref-sync; migração com os nomes reais dos 47 times por vigência de correção, sem sobrescrever histórico; workflow 333 como nível feature), com testes esperados e riscos. Antes, confira na develop (git log origin/develop, só leitura) o que já existe, para não planejar o já feito. Sem nome de pessoa; não copie o arquivo de consultas do dono. Write, git só leitura, sem pnpm, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/features/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até f9f63d3b5ab218c4cb387dbab64d361763bc04bb7a210423a0b7708776113c8e (11 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.2"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/architecture/features/098-plano.md`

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
