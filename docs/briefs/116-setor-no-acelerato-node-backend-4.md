Agente destino: forge:node-backend
Pedido: 116-setor-no-acelerato
Tipo: codigo
Etapa: codigo   Cobre: E2.6

## Objetivo
Lote B2 do pedido 116: opções da Sustentação com setores e setorId.

## Entregar
- "E2.6 (node-backend): lote B2 do desenho 116: opções da Sustentação com setores e setorId." (E2.6)
- (E2.6) Siga a seção B2 de docs/architecture/116-setor-no-acelerato.md (neste repositório MetricasDSPD): arquivos (7), teto de 70 linhas de produção e 150 de teste, testes e oráculo. Campos novos opcionais e compatíveis (setores e equipes[].setorId nas opções da Sustentação). Versão dos contratos: a develop já está em 0.7.0 pelo T12 e a 0.7.0 ainda não foi publicada; mantenha 0.7.0 (não suba para 0.8.0) e diga se a trava de versão reclamar. A lista setor_equipe vem do B1 (branch feature/116-b1-setor-equipe, ainda fora da develop): mescle essa branch na sua no começo (merge local, sem push) para ler a lista. Decisões do dono no bloco Decisões (P-116-1 = 4a, P-116-3 = 5a, P-116-4 = 6b, P-116-5 = 7a). BusinessMap e Acelerato nunca se misturam. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/b2-116 (branch feature/116-b2-opcoes-setor, base develop do back c41d51b9 (outro repositório)). Vitest dos pacotes tocados com --maxWorkers=1, docs:check, typecheck e prettier; o .pg roda pelo assistente; NÃO rode o pnpm run pronto inteiro. Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar (fora do sandbox). Sem commit.
- (E2.6) (E1) aqui, opções. (E2) aqui, setor da equipe. (E3) aqui, cascata.
- arquivos: packages/contratos/src/, server/src/modulos/referencia/, server/tests/, changelog.d/

## Ler
- comece por `forge-check proximo 116-setor-no-acelerato --etapa E2.6` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/116-setor-no-acelerato.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 116-setor-no-acelerato até 5913fb967ba7804f0c3494a9badfc76db12fad471d0f9070e68de92be5341a39 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/116-setor-no-acelerato.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b2-116/package.json · existe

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
