Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E5.4

## Objetivo
K-695: T7 sem contar Sem projeto como projeto.

## Entregar
- "E5.4 (node-backend): K-695, T7 deixa de contar Sem projeto como projeto." (E5.4)
- (E5.4) (E3) (E5) Defeito da triagem do exploratório 118, seção S2 (achado N17, cartão K-695), no arquivo de triagem 118 em docs/qa: o T7 (fluxo de frentes) conta Sem projeto como um projeto (13 em vez de 12). Leia a seção S2 da triagem e o achado do assistente em /home/rodrigoisensee/pedidos-assistente/exploratorio-118/S2-tatico.md. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k695 (branch fix/118-k695-t7-sem-projeto, base develop 95b19bafb (outro repositório)): a contagem de projetos do T7 não inclui o grupo Sem projeto (o grupo pode seguir na lista, como linha à parte, se a tela já o mostra assim); teste que falha antes e passa depois. Se mudar um número publicado, registre versão de critério datada (T2.6) com afeta T7. Não mexa no recorte por equipe e setor (é o K-671, com pergunta ao dono). Pacotes em 0.8.0 se tocar metricas (suba os três se a develop estiver em 0.7.0) e rode a trava de versão depois do commit. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available; typecheck, docs:check, prettier; não rode o pronto. Commit local, sem push.
- (E5.4) O recorte por equipe e setor é o K-671. (E1) (E2) (E4) nada aqui.
- arquivos: packages/metricas/src/businessmap/, server/src/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.4` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E5.1, E5.2, E5.3 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k695/package.json · existe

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
