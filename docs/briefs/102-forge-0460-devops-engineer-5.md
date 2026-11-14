Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: dependabot/npm_and_yarn/develop/dev-dependencies-3a993f87b3   Base: develop   Base-sha: 9e3a52a4f30d81ad2ceca89a2fcf75d6915819fb
Cobre: E1.34

## Objetivo
Triagem só de leitura do PR 410 do Dependabot: descobrir qual das 8 dependências de desenvolvimento quebra o e2e-parte (1/2) e recomendar o caminho.

## Entregar
- "E1.34 (devop…" (E1.34)
- (E1.34) Só leitura: não mescle, não feche, não comente nem envie nada ao PR 410 nem à branch dele. Espere o run 43563889507 terminar (gh run view 43563889507 --json status) e leia o log da falha (gh run view 43563889507 --log-failed, ou o job e2e-parte 1/2). Identifique o teste e o erro e ligue-os a uma das 8 dependências (typescript-eslint, @tailwindcss/vite, @testing-library/user-event, @vitejs/plugin-react, jsdom 30 para 31, tailwindcss, vite, @playwright/test 1.64 para 1.65), pelo changelog dela e pela mensagem de erro; se a falha parecer intermitente e não ligada à atualização, diga isso com a evidência (por exemplo, o mesmo teste falhando na develop). Recomende um caminho: corrigir no projeto (o quê), fixar a versão da que quebra (ignore no Dependabot) ou fechar e ignorar; diga o custo e o risco de cada um. Não precisa de worktree; se precisar reproduzir, só leitura do repositório principal. Não suba banco local. Leve, nada em /tmp. No relatório, o veredito numa linha e a recomendação.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E1.2 …" · outra
- "E1.3 …" · outra
- "E1.4 …" · outra
- "E1.5 …" · outra
- "E1.6 …" · outra
- "E1.7 …" · outra
- "E1.8 …" · outra
- "E1.9 …" · outra
- "E1.10 …" · outra
- "E1.11 …" · outra
- "E1.12 …" · outra
- "E1.13 …" · outra
- "E1.14 …" · outra
- "E1.15 …" · outra
- "E1.16 …" · outra
- "E1.17 …" · outra
- "E1.18 …" · outra
- "E1.19 …" · outra
- "E1.20 …" · outra
- "E1.21 …" · outra
- "E1.22 …" · outra
- "E1.23 …" · outra
- "E1.24 …" · outra
- "E1.25 …" · outra
- "E1.26 …" · outra
- "E1.27 …" · outra
- "E1.28 …" · outra
- "E1.29 …" · outra
- "E1.30 …" · outra
- "E1.31 …" · outra
- "E1.32 …" · outra
- "E1.33 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/pedidos/102-forge-0460.md` · o pedido onde o Jarvis grava a triagem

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
