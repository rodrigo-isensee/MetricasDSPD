# Retro parcial do pedido 105, tarde de 17/11 (E7.576, agile-coach)

Janela: `## Histórico` do pedido de 2026-11-17 16:43 a 18:39; `KANBAN.md` K-399 a K-411. Só dados e candidatas; nenhuma regra nova (`R-DECISAO`).

## Placar (`forge-placar`, semana [2026-11-10, 2026-11-17) contra a anterior)
- taxa_forma 2.44% (era 63.90%); taxa_reprovacao 7.86% (32.97%); erros_jarvis 6.48% (0.00%); taxa_escape 0.00% (1.29%); voltas_por_item 2.44% (66.30%); pronto_ate_develop 52 min (216 min).
- Bases: vereditos 560, delegações 1806, erros_jarvis_n 117, escapes_n 0, pedidos mesclados 13 (anterior 12). reversoes_n e ci_vermelha_n: `-` (não medido).
- Papéis: jarvis 8.33% (42/504); react-frontend 16.67% (1/6); demais 0%. Papel agile-coach 0/1 (amostra mínima, não lida).
- Atenção: erros_jarvis sobe de 0.00% para 6.48% (o anterior tem erros_jarvis_n=0: pode ser registro novo, não piora comprovada; classe `não medido` para a tendência).
- resumo: os erros de forma do time caíram 96%; os defeitos que escaparam caíram 100%

## Ciclo de evolução
`forge-placar propostas`: 12 abertas (M-001 a M-013), máximo 1; M-012 e M-013 também sem métrica do placar, `código:`/`texto:` e datas. Logo **nenhuma proposta nova abre** nesta retro: as candidatas abaixo ficam em lista, e a escolhida (1 causa) só entra depois de fechar ou reverter as abertas (`forge-placar comparar`, decisão do tech-lead com o coach). Isto, por si, é dado: o limite de 1 proposta aberta está em 12.

## Fatos, causa, origem e candidata

### 1. CI vermelho em cadeia (#546, K-405) - origem: **projeto** (CI e testes deste repositório)
- Causa: o job testes estourou 25 min na develop (17:47, run 44167128504; verde só no rerun, 18 min, 18:01). Os 3 testes de `equipe.test.tsx` com `findBy` de 8000 ms ignoraram a espera global de 15 s (17:09, c7599d7d); eram 136 esperas explícitas (133 corrigidas no E7.548 com o helper `limiteEspera`). O dono mesclou o #546 à mão (17:12, 292adfa4) no meio da correção e a branch foi recriada (`ci/105-esperas-explicitas`). K-405 aponta contenção de CPU (server e web em paralelo, maxWorkers 4, runner 2 vCPU, 100 a 110 s contra 5 a 25 s na estação), hipótese ainda não medida no runner.
- Candidata C1 (já é o K-405): reduzir a contenção e retirar a variável `METRICAS_DSPD_ESPERA_ASYNC_MS` do CI. Métrica `pronto_ate_develop` (52 min) e duração do job testes (hoje 18 a 25 min, `não medido` fora destes 2 runs). Não é entrada direta: mexe em `ci.yml` e `homolog.yml` e o PR precisa do rótulo `afrouxa-regra`; é cartão do devops.
- Candidata C2 (projeto, `código:`): teste que reprova `findBy*` com `timeout` literal em `web/` (lint ou teste de varredura), para a espera global valer. Evidência: 136 ocorrências e 2 voltas do #546. Cartão do tech-lead; não afrouxa.

### 2. T3 mesclado com o CI do PR rodando; e2e vermelho sem ninguém ver - origem: **fábrica** (política de merge e o CI do push) com agravante do projeto
- Causa: #547 mesclado às 17:16 com o CI do PR ainda rodando; o CI do push da develop não roda o e2e, então IF-00 e IF-I01 (lista de tipos sem Habilitador, run 44173209311) só foram vistos às 18:30; promoção da leva 1 travou (fila246). Detecção ~74 min depois do merge. Quem mescla é o dono, por decisão dele; a lacuna é a ausência de sinal automático.
- Candidata C3 (fábrica e projeto, `código:`): o `forge-check`/hook de merge avisar "CI do PR não concluído" antes do assistente liberar o head, e o CI do push da develop rodar ao menos o e2e de filtros (ou uma checagem agendada). Evidência: 1 e2e vermelho não visto por ~74 min; métrica `ci_vermelha_n` (hoje `-`, passa a existir) e `pronto_ate_develop`. Não é entrada direta: toca script e workflow; cartão do tech-lead (Forge) e do devops (CI do projeto). Se o CI da develop passar a rodar mais, custa minutos de runner: medir antes.

### 3. ERRO-JARVIS - origem: **fábrica** (Jarvis e a skill de worktree) e uma parte **projeto**
- (a) Worktrees 079 a 082 sem `node_modules` (registro 17:29: "push e docs:check falharam duas vezes"; o devops não instala, pelo hook). Candidata C4 (fábrica, `código:`): o script que cria a worktree roda a instalação (ou o `forge-check` recusa entregar o brief sem `node_modules` na worktree). Prevenção: eval/trava "worktree nova tem node_modules". Métrica `erros_jarvis`, classe do erro.
- (b) Brief do K-399 sem o head da worktree. Candidata C5 (fábrica): `forge-check brief` recusar selar brief de tipo código sem head. Prevenção: eval/trava.
- (c) Pergunta sobre o CLAUDE.md comparada contra a cópia local defasada: a evidência está no relato do dono/assistente (não li o trecho; `estimado`). Candidata C6 (fábrica): comparar contra `git show origin/<base>:CLAUDE.md`, não contra o disco. Prevenção: `sem trava possível` se for só leitura, a menos que o `forge-check` ofereça o comando.
- (d) Diagnóstico culpou `testTimeout`; o limite era `asyncUtilTimeout` (registro 16:44). Candidata C7: o diagnóstico do CI citar a linha do log do runner antes de escolher a variável. `sem trava possível`; dado.
- Os quatro entram como dado; a rejeição de nova regra em texto sem métrica vale (`R-DECISAO`).

### 4. Voltas por defeito real de documento (K-407, K-410) - origem: **projeto**
- Causa: K-407, a volta da 0041 "fechando a vigência" não passava no `down` (review e QA reprovaram 17:37, provado num PostgreSQL); K-410, a conferência pós-`down` errada; ambos pegos antes do dono (escape 0). O K-411 já existe para os achados A4 a A6.
- Leitura: o processo funcionou (voltas_por_item 2.44% na semana, 0 escapes); o defeito foi roteiro de volta de migração escrito sem executar. Candidata C8 (projeto; só vira proposta com métrica e `código:` ou `texto:`): exigir que roteiro de volta de migração venha com a saída de execução da volta num banco (prova `R-PROVA`). Métrica `voltas_por_item` nos cartões `[deploy]`/`[docs]` de migração. Amostra 2: não se mede ainda (`não medido`).

### 5. Atritos de ferramenta ("Melhoria vista" dos agentes) - origem quase toda **fábrica** (Forge); itens locais indicados
| # | Atrito | Origem | Candidata | Evidência |
|---|---|---|---|---|
| a | `forge-check proximo` ~5 min com mais de 500 etapas | fábrica | `código:` índice ou cache por pedido; este brief mandou não usar | relato (E7.576, 500+ etapas); tempo exato `não medido` |
| b | `parecer delta` diz "nenhum arquivo do domínio" quando só mudou `.md` | fábrica | `código:` mensagem distinta (só docs) | relato dos agentes |
| c | `Revisar-sha` do brief gerado aponta a base | fábrica | `código:` gerar o head, não a base | relato; brief K-399 sem head também (3b) |
| d | brief cita ferramenta que a delegação proíbe | fábrica | `código:` gerador filtrar a lista pelo perfil do agente | este brief manda "comece por `forge-check proximo`" e a delegação o proíbe |
| e | formato do bloco Achados (1 linha, até 300 caracteres, sem "Nenhum.") só aparece no `forge-check docs` | fábrica | `código:` modelo ou mensagem no gerador | o parecer do devops no #546 e outro reprovaram o `docs` (16:45, 18:06) |
| f | falta `_modelo.md` no projeto | projeto | criar `docs/qa/_modelo.md` etc. a partir do Forge (cartão tech-lead) | relato (liga a 5e) |
| g | hook recusa `$var`, crase e heredoc diferente de `<<'FIM'` | fábrica | `código:` mensagem do hook citando a forma aceita | os briefs já têm "Formas aceitas pelos hooks" |
| h | worktrees fora da lista de escrita do sandbox | projeto | `.claude/settings` listar `MetricasDSPD-NNN` por padrão (ver o próprio sandbox desta sessão, que lista só 041 a 056) | relato; a lista aqui para em `-056d` e há worktrees 079 a 082 |
| i | teto de 10000 caracteres do brief força mover detalhe para arquivo | fábrica | `código:` brief gerado compacto (a lista "Fora do escopo" ocupa ~730 linhas neste brief; E7 tem 576 etapas) | este brief: ~740 linhas só com ids de etapa |

Entrada direta (`R-DECISAO`): nenhuma passa. Todas tocam agente, skill, script ou hook do Forge (cartão do tech-lead, skill `contribuir-com-o-forge`), ou workflow de CI (devops); eu só edito `KANBAN.md`, `docs/kanban/` e `docs/retrospectivas/`. Nenhuma é afrouxamento, salvo C3 parcial (retirar/diminuir controle não ocorre) e C1, que já exige o rótulo `afrouxa-regra`.

## Erros do Jarvis (ordem do dono)
Ordem do dono (17/11 20:25, item 7): "Seus erros do item 11 vão para a retrospectiva do projeto, com o agile-coach." Referências abaixo são linhas do `## Histórico` de `docs/pedidos/105-melhorias-15-11.md`. Só dado e candidata; nenhuma regra nova (`R-DECISAO`); a candidata não é proposta aberta (há 12 abertas, máximo 1).

| # | Erro | Evidência no Histórico | Causa | Candidata a trava ou prática (não é regra) |
|---|---|---|---|---|
| 1 | Worktrees 079, 080 e 081 criadas sem instalar as dependências | linha 2182 (17:29): "push e docs:check falharam duas vezes" | O devops não instala (hook) e o Jarvis não conferiu `node_modules` antes do brief. `medido` (2 falhas, linha citada) | Trava: o script que cria a worktree instala, ou o `forge-check` recusa o brief sem `node_modules`. Prevenção: eval "worktree nova tem node_modules". Efeito: `erros_jarvis` na classe worktree |
| 2 | Brief do K-399 selado sem o head da worktree | linha 1989 (registro das 06:46 sobre 05:55): o primeiro merge caiu sobre o K-378 e o tech-lead refez | O brief de merge não dizia em que commit a worktree 068 estava. `medido` | Trava: `forge-check brief` recusa selar brief de código sem head. Prevenção: eval "brief de código sem head é recusado" |
| 3 | CLAUDE.md comparado com a cópia local defasada, não com a origin | linhas 1590 (16/11 13:18) e 2021 (17/11 09:11): a pergunta ao dono era sobre texto já certo (ADR 0023, PR 203 na develop) | A cópia lida era da branch de quadro, atrás da develop. `medido` (2 registros do mesmo erro) | Prática: ler `git show origin/<base>:CLAUDE.md`. Prevenção: `sem trava possível` (é leitura), salvo comando do `forge-check` que compare com a origin |
| 4 | Diagnóstico do CI culpou o `testTimeout` em vez do `asyncUtilTimeout` | linha 2158 (17:09 a 16:42, E7.541): o log trazia o erro do Testing Library | O detalhe atribuiu a falha sem citar a linha do log do runner. `medido` | Prática: citar a linha do log antes de escolher a variável. Prevenção: `sem trava possível`; fica como dado |
| 5 | Não viu as 136 esperas explícitas; o #546 levou duas voltas | linha 2172 (17:09): "136 esperas explícitas no web", #546 vermelho em c7599d7d; 133 corrigidas no E7.548 | A espera global de 15 s foi tratada como suficiente sem varrer `findBy*` com `timeout` literal. `medido` (136, 2 voltas) | Trava: teste de varredura que reprova `findBy*` com `timeout` literal em `web/` (a C2 acima). Eval: caso com 1 literal reprova |
| 6 | Mandou rodar o CI várias vezes (pushes e reruns) sem olhar os minutos, até a cota acabar | linhas 2135, 2145 (14:03 e 15:55: timeout subiu, 75 para 115 min por PR no pior caso) e 2250 (19:57): 1287 min em ~2 h, 820 min só de push em branch de trabalho, 710 min cancelados; cota acabou entre 21:10Z e 21:25Z | Nenhum passo do fluxo mostrava o consumo de minutos antes do push ou do rerun; o push em branch de trabalho duplicava o run do PR. `medido` (devops, E7.591) | Trava: CI sem push em branch de trabalho, docs sem jobs pesados e cancelamento de rodada repetida (E7.594, arquivo protegido, só entra com a cota). Prática: conferir o saldo de minutos antes de pedir rerun. Métrica: minutos por dia antes e depois (depois `não medido`) |

Ordens do dono que nasceram desses erros (17/11 20:25, recibo confirmado às 20:26):
- Toda cópia nova nasce com as dependências instaladas, antes de qualquer brief (erro 1).
- Merge só com o CI do PR terminado e verde; anula a opção C de aceitar prova local (erros 5 e 6 e fato 2 acima).
- Nada que custe dinheiro: sem envio e sem repetir o CI até a cota voltar (erro 6).
- Nenhum agente fora da proteção do terminal, com todas as cópias numa pasta única já liberada na lista de escrita.

Dado novo sobre a última ordem: o plano da pasta única foi reprovado 3 vezes pela segurança (`docs/security/106-pasta-unica.md`) e parou pela regra das 2 tentativas; a decisão é do dono. Até lá a lista de escrita do sandbox segue com uma entrada por cópia (atrito 5h).

## Dados de fluxo (parciais)
- Cartões K-399 a K-411 (13): feitos K-399, K-400, K-402, K-403, K-404; em andamento K-406, K-407, K-409, K-410, K-411 e K-405 (diagnóstico); K-408 a fazer; K-401 conforme o quadro. Menos de 20 itens: sem percentis, lead time e cycle time `não medido`.
- DORA do trecho (`estimado`, pelo histórico do pedido): promoção da leva 1 travada de 17:16 a 18:30+ por CI vermelho (e2e), recuperação em curso (E7.575).
- Dois relógios: `pronto_ate_develop` do placar 52 min; `relogios:` não rodado nesta retro (`não medido`).
- Clareza: tags do pedido não lidas nesta passada (`não medido`).

## Próximo passo sugerido ao tech-lead
Escolher 1 causa e fechar as abertas antes (12 abertas). A de maior evidência hoje é C3 (sinal do e2e e do CI do PR) ou C1 (K-405), porque medem `pronto_ate_develop`; as demais são atritos de ferramenta a registrar como cartões.
