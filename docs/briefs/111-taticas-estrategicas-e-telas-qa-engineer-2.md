Agente destino: forge:qa-engineer
Pedido: 111-taticas-estrategicas-e-telas
Tipo: review
Branch: docs/110-k435-e2e-ci   Base: develop   Base-sha: 6b7debd0039bf3fc83dfd628670ab06d26be2080
Etapa: review   Cobre: E2.5
Revisar-sha: 6b7debd0039bf3fc83dfd628670ab06d26be2080

## Objetivo
QA da F8 no head final, retomado.

## Entregar
- "E2.5 (qa-engineer): QA da F8 no head final, retomado (o do 110 caiu com a sessão), e as falhas de e2e contra a develop do front." (E2.5)
- (E2.5, E2) (E1) nada aqui. (E3) nada aqui. (E2) Teste a branch feature/ux-indice-com-resumo do front, head 18c39f8 (outro repositório), na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-f8 (o selo é só carimbo). A instância anterior caiu com a sessão: se houver spec temporário ou mudança fora de docs/ na árvore, descarte. Leia o seu parecer docs/qa/110-f8-indice-com-resumo.md e teste o último commit (hook useItensPublicados; índice em lista; métrica no resumo). O autor viu 13 falhas de e2e no chromium (b12-fluxo, sustentacao-no-operacional, sustentacao-no-operacional-qa, lacuna-de-valor), 3 também sem as mudanças dele. De dentro de e2e/, com 1 worker, rode indice-com-resumo-f8 e esses specs no head e numa cópia temporária da develop do front fora da branch, e diga quais falhas são da F8. Mutante no filtro de calibração do hook. Atualize o parecer com Edit, com o head no campo commit. Sem commit, nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E2.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até c81db0c3be3b8c6e880d95a8026bf1a70f73f037d7c5b06deb461af03af49b9c (27 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E2.5 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:15): Q-6 (E2): o campo 50 Objetivo Estratégico ganha as opções Manutenção, Obrigação legal e Sem objetivo estratégico além dos objetivos, como pede o briefing; a configuração no BusinessMap é do dono ou de quem administra o quadro → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:09): Q-14a (E2, L10): projeto com o campo 50 Objetivo Estratégico vazio vira não informado, fora do denominador e contado à parte, visível no painel; Sem objetivo estratégico é a opção explícita do campo → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-f8/docs/qa/110-f8-indice-com-resumo.md` · o parecer existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
