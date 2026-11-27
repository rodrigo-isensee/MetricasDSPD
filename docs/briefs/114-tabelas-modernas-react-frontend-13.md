Agente destino: forge:react-frontend
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E2.29

## Objetivo
Volta única do L4a2 e do L4b das tabelas: testes que provam, privacidade do T14 de volta ao verde, commit dividido e recomendados da UX. Acordo da noite: o arquivo /tmp/lote-integrado-rodando traz pid e hora de fim; com ele presente e o pid vivo, teste LEVE pode (vitest de até 3 arquivos com --maxWorkers=1 e tsc de um pacote), teste PESADO não (pronto, test-pg, playwright, suíte de pasta inteira); pid morto conta como livre. Worktree do front: o remoto é gitlab-front (não origin). Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m.

## Entregar
- "E2.29 (react-frontend): volta única do L4a2 e do L4b com os achados do review, do QA e da UX." (E2.29)
- (E2.29) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l4b (branch local feature/114-l4b-tatico-estrategico, head 45b4c64 (outro repositório); L4a2 b431ade (outro repositório), L4b 9856b11 (outro repositório)). Pareceres na worktree: docs/reviews/114-l4b.md (reprovado, ainda não commitado: commite-o junto, sem mudar o texto), docs/qa/114-l4b.md (reprovado) e a UX E2.28 no Histórico do pedido 114 (aprovada com A1 a A4). Entregar: (1) QA A1: os 2 testes de Bloqueados em operacional/tabelas-ordenar.test.tsx (linhas 132 e 144) abrem a visão diária (cadencia=diaria), onde o Bloqueados existe, e falham na base; (2) QA A2: o teste de privacidade do T14 (complementares/taticas.test.tsx:748, nunca nomeia nem lista outro time) volta ao verde sem afrouxar a asserção: o ícone de ordenar não entra no texto lido (aria-hidden ou fora do textContent), e não se troca a asserção por uma mais fraca; (3) QA A3 e review A2: testes que matam os 6 mutantes vivos (amostraInsuficiente do T4, T12, T14 e E7; ordemFixa do T1; E9 ordenar por data; O2 Idade e Sem mover); (4) review A1: o L4b fica em dois commits, Tático e complementares, cada um até 150 linhas (reescreva a história só desta branch local, sem push forçado em remoto); (5) UX A1 legendas fixas que ficam falsas depois de ordenar, A2 colunas do O2 sem ordenar, A4 T5 com gráfico e barra na célula (A3 é o mesmo do item 3). Rode cada mutante numa cópia em subpasta própria do scratchpad e mostre que morre. Teste leve só pelo acordo da noite. node_modules por link temporário do front-115-textos-tatico (raiz, web e e2e), removido no fim. Commit fora do sandbox; a branch segue local (sem push). Relatório com Provas e Melhoria vista.
- (E2.29) Sem mudar decisão de produto das tabelas. (E1) (E3) (E4) nada aqui.
- arquivos: web/src/features/operacional/, web/src/features/tatico/, web/src/features/complementares/, web/src/components/

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.29` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até acc99490447caa361c37f9929e188bc0e2299ace08259186ab3a340190876258 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l4b/web/package.json · existe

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
