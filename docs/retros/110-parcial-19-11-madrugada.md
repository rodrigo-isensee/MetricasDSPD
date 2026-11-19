# Retro parcial do pedido 110, noite de 18/11 para a madrugada de 19/11 (E2.229, agile-coach)

Janela: `## Histórico` de `docs/pedidos/110-ship-to-production.md` de 2026-11-18 22:00 a 2026-11-19 00:35 (linhas 623 a 816 do pedido) e a retro anterior `docs/retros/110-parcial-18-11-noite.md`. Não fecha o pedido. Nenhuma regra nova em texto e nenhuma proposta aberta aqui (`R-DECISAO`; `forge-placar propostas` não rodado: `não medido`).
Marcas: `medido` = linha do Histórico citada pela hora e pelo número da linha do pedido (L); `estimado` = com a base; `não medido` = sem dado. GitDev voltou às 22:06 (L626), então a janela é de fila drenando, não de trabalho novo.
Fábrica = Forge (só registrada: o dono proibiu mexer no repositório do Forge); projeto = este repositório.

## 1. Fluxo
Amostra abaixo de 20: valores individuais, sem percentis. Tempo de relógio, do push (ou da aprovação) até o merge, lido das linhas.

| Item | Push / aprovado | Na develop | Tempo | Marca |
|---|---|---|---|---|
| F5 (!20) | aprovado 19:25 | 22:22 (L658) | espera do GitDev fora, não é fluxo | medido |
| marco zero (!21) | aprovado 19:47 | 22:39 (L687) | idem | medido |
| K-426 front (!8) | aprovado 20:27 | 22:48 (L702) | idem | medido |
| systemd (!23) | push 22:10 (L634) | 23:01 (L715) | 51 min, 1 volta (formato) | medido |
| pacotes (!24) | push 22:41 (L687) | 23:16 (L740) | 35 min | medido |
| lote 5a (!25) | push 22:08 (L627) | 23:29 (L752) | 81 min, 2 voltas | medido |
| K-413 front (!10) | porte 23:06 (L724) | 23:37 (L759) | 31 min | medido |
| F0 do lote 3 (!27) | push 22:08 (L627) | 23:49 (L766) | 101 min, 1 volta de recomendados | medido |
| sincronização da homolog (!28, merge commit) | 23:32 (L756) | 00:03 (L779) | 31 min, consequência de conflito | medido |
| K-416 front (!11) | porte 23:06 (L724) | 00:30 (L812) | 84 min, espera atrás do K-413 | medido |

- Na develop: 10 MRs em ~2 h 10 (22:22 a 00:30): 9 por squash e 1 sincronização por merge commit; vazão ~4,5 por hora (`medido`). Fora da develop ainda: T15 (feat/105-t15-porte), K-412/414/415, F1 a F4, F7, 5b, recomendados do 5a, K-417, K-428, K-429, K-430, ADR 0034 e ADR 0020 (aprovados ou em portão; `não medido` quanto ao lead time).
- Na homolog: back !22 (22:41, 14 commits; L689) e !26 (00:04, 10 commits; L780, depois do 405 de 23:31, L754); front !9 (22:48, 2 commits; L705) e !12 (00:31, 4 commits; L815). 4 promoções, todas com "develop mantida".
- Retrabalho, `medido`: reprovações no parecer: systemd (22:16, formato, L641), 5a (22:16, formato, L642), 5b (22:28, doc faltando, L665), F2 (22:46, QA A1 bloqueante, L699), recomendados do 5a (23:06, L723). 5 pais devolvidos de ~16 que chegaram ao code review na janela, ~31% (`estimado`, base: contagem das linhas de review da janela). Nenhuma reprovação por defeito de código de produção fora a da F2 (teste que faltava).
- Falhas de execução fora de código: merge 405 por conflito (23:31), COMP-01 com ERR_CONNECTION_REFUSED (00:23), grep sem casar (00:10), grep -c lido como erro (22:50), 10 pushes simultâneos com pre-push rc 1 (22:16, L639).
- Escape: 0 conhecido na janela; `forge-check escape resumo` não rodado: `não medido`. DORA: lead time de mudança 31 a 101 min, taxa de falha em produção 0 (nada publicado; `estimado`); custo (`forge-check transcricao custo`) e `forge-check voltas`: não rodados, `não medido`. Clareza (tags): não lidas, `não medido`.

## 2. Erros que se repetiram: causa, ação, dono
Todas as ações tocam script, hook, agente, gerador de briefs ou política: eu só proponho (não é entrada direta; `R-DECISAO`). "Reincidente" cita a retro anterior (R18 = `110-parcial-18-11-noite.md`).

### M1. Briefs de review "sem commit" pedindo prova de push (PQ-1) que nunca se cumpre (reincidente: R18 E4)
- Evidência: briefs de review tech-lead-35 a 40 (selados 22:08 a 22:19, L628, L631, L634 e vizinhas) trazem `PQ-1 (push): git ls-remote origin refs/heads/<branch> igual ao head local` (tech-lead-35 a 39, linha de PQ-1); o agente de review só lê, não envia; o push é do assistente (L627, L634, L639). `medido`, 5 de 5 briefs de review lidos.
- Causa: o gerador usa o mesmo molde de PQ para entrega com push e para review de leitura; o selo copia a PQ sem perguntar quem a cumpre.
- Ação: fábrica (Forge): o gerador, para brief de review ou `sem commit`, não emite PQ de push e a prova do review é o parecer no arquivo; `forge-check brief` recusa PQ de push em brief de leitura. Dono: fábrica (tech-lead no Forge; só registrada). No projeto: o Jarvis apaga a PQ de push ao montar o brief de review enquanto o gerador não muda (ação de texto do Jarvis, sem regra nova; medida: briefs de review com PQ de push, hoje 5/5).

### M2. Brief com caminho de parecer que só existe na worktree; parecer gravado no repositório principal (mesma raiz)
- Evidência: o brief tech-lead-35 manda gravar `docs/reviews/110-lote3-f0.md` (caminho relativo) enquanto o código a revisar está na worktree `/home/rodrigoisensee/MetricasDSPD-wt/110-l3-f0` (linha 13 do brief); 22:28 (L666): "Pareceres gravados no repositório principal por engano vão às worktrees pelo assistente"; 22:41 (L690) e 23:43 (L762) repetem a fila de commit de pareceres. `medido`, 1 confirmação textual e 3 filas de mover parecer.
- Causa: o brief não diz em qual árvore gravar (principal ou worktree); a worktree é a que tem a branch, o repositório principal é onde o agente tem permissão de escrita.
- Ação: projeto: o brief de review traz o caminho absoluto do parecer na worktree da branch e diz onde commitar (Jarvis, texto do brief). Fábrica (Forge): o gerador emite o caminho absoluto do `arquivos:` quando há `Branch:` diferente da árvore principal. Dono: projeto (Jarvis) e fábrica (tech-lead no Forge, só registrada). Medida: pareceres movidos pelo assistente por entrega, hoje 3 filas na janela.

### M3. Agentes sem shell recebendo prova por comando (reincidente: R18 E5)
- Evidência: 23:01 (L714) "o arquiteto não tem shell, o Jarvis rodou forge-check docs na worktree"; 23:53 (L771) idem na UX (E2.213); 00:19 (L791) idem na ADR 0034 (E2.219); 23:10 (L731, L733) QA do front sem `node_modules` e sem typecheck/lint (EROFS no store); 00:03 (L778) "falta regenerar o lock (o sandbox não alcança o registry)". `medido`, 6 linhas.
- Causa: o brief pede `forge-check docs`, typecheck, pnpm e registry a quem o perfil não dá shell nem rede; o Jarvis ou o assistente fecha a lacuna por fila.
- Ação: fábrica (Forge): o gerador filtra as PQs pelo perfil do agente e rotula "prova do assistente" desde o selo (mesma ação da R18 E5). Projeto: enquanto isso, brief para arquiteto e UX leva a prova como "o Jarvis roda `forge-check docs` depois", em vez de lacuna no relatório. Dono: fábrica (só registrada) e Jarvis. Medida: lacunas de prova por relatório de agente sem shell, hoje 6 na janela.

### M4. Conflitos por squash quando uma branch sai de outra ainda não mesclada
- Evidência: F3 e F4 saíram da F0 antiga e a develop tem a F0 nova por squash: conflito em job.ts, apm.ts e job-sinal.ts (00:31, L813; L191 do recorte); recomendados do 5a em conflito só pelo squash do 5a (00:24, L799); 5b e F1 em conflito em migrar.ts (22:28, L665; 22:46, L700); homolog e develop com 6 arquivos dos pacotes em conflito (23:31/23:32, L754 e L756) por entrada direta do passo 2 pelo !5 mais a volta 1 por outro caminho, que virou a sincronização !28 (L779). `medido`, 4 casos distintos na janela, 1 MR com 405 (L754).
- Causa: o lote 3 foi fatiado em branches empilhadas (F3, F4 sobre F0; recomendados sobre 5a; 5b sobre F1) e a develop só aceita squash: o commit da base da fatia deixa de existir na develop e todo arquivo da base conflita. A promoção direta à homolog do passo 2 (!5) também furou a ordem develop primeiro.
- Ação: projeto: (a) fatia que depende de outra só abre MR depois do merge da base, ou entra rebaseada na develop com `git rebase --onto`; o Jarvis arma a série com a base já mesclada (hoje faz depois, 3 vezes de conflito resolvido à mão); (b) nada entra na homolog sem passar na develop (já decidido na 23:32, L756; registrar como medida: promoções com conflito, hoje 1 de 4). Dono: projeto (tech-lead com o Jarvis). Fábrica (Forge): a skill de branches avisa que squash em cadeia empilhada gera conflito e recomenda merge commit só na sincronização; só registrada.

### M5. Marco zero mesclado sem e2e local e o SIS-CONS-06 quebrado na develop
- Evidência: 00:23 (L797): e2e dos complementares com 95 verdes e 1 vermelho, SIS-CONS-06 acusando 15 cartões, "provável efeito do marco zero de 19/11 que entrou sem e2e local"; 00:27 (L805) confirma: o caso falha também na develop sem o T15, causa o marco zero (P-110-29 = A); 00:29 (L810) ajuste do caso, commitado em 00:31 (L814). O marco zero foi mesclado às 22:39 (L687) com "pronto rc 0, pg 362 verdes", sem e2e. `medido`.
- Causa: o `pronto` do back não inclui o e2e de métricas do front e o MR de marco zero (mudança de critério de cálculo) não tinha a prova do e2e; a mudança de critério (T2.6) é exatamente o que o SIS-CONS-06 fiscaliza. Detectado ~1 h 45 depois do merge, por acaso (porte do T15).
- Ação: projeto: toda MR que muda critério de cálculo ou marca de versão (T2.6) leva o e2e de métricas na lista de provas do brief de code review (e do QA), e o assistente o roda antes do merge; o cartão do tech-lead mede "MRs de critério sem e2e, meta 0". Dono: projeto (tech-lead e QA). Pendência: o ajuste do SIS-CONS-06 vale só se o dono escolher A para a data do marco (L810).

### M6. Scripts do assistente com erro de ordem ou de filtro
- Evidência: 22:16 (L639) 10 envios simultâneos e pre-push (lint, typecheck) rc 1, refeitos um por vez; 22:32 (L673) fila antiga do GitHub religada, push falhou porque a worktree MetricasDSPD-076 não existe mais; 22:48/22:50 (L704, L706) "o script do assistente leu o grep -c 0 como erro" e travou o merge dos pacotes; 00:10 (L786) "o rc 1 era grep sem casar (No tests found)"; 22:41 (L687) item de pacotes "mesclado" antes do push do remoto (fila491). `medido`, 4 ocorrências distintas (R18 E2 tinha o mesmo traço: script lia erro como estado).
- Causa: scripts de fila escritos em shell sem tratar `grep` com 0 casamentos (rc 1) e sem checar a pré-condição (push depois do install, estado do remoto antes de declarar); o rc do `grep` vira falha de portão.
- Ação: projeto: as funções da fila do assistente (`grep -c`, `grep -q`) passam a tratar rc 1 como "0 casamentos" e só o rc 2 como erro; push só depois do install/instalação das dependências do front; conferência do remoto antes de declarar mesclado (já pedida na R18 E2). Dono: projeto (Jarvis, script da fila). Medida: filas paradas por erro de script por noite (hoje 4).

### M7. E2e rodando junto na mesma porta
- Evidência: 00:23 (L797) COMP-01 com `ERR_CONNECTION_REFUSED` "rodou junto com o e2e do T15 na mesma porta"; refeito sozinho às 00:10 e 00:25 (L786, L802). `medido`, 1 ocorrência com 1 refazer.
- Causa: dois e2e do Playwright sobem o mesmo servidor de pré-visualização na mesma porta fixa; a fila do assistente (`suite-unica`, 2 vagas, R18 E1) não separa porta.
- Ação: projeto: o e2e usa porta por worktree (variável ou porta livre) ou a fila serializa e2e (1 vaga). Dono: projeto (tech-lead do front, configuração do Playwright). Medida: e2e vermelhos por conexão recusada, hoje 1.

### M8. Worktrees do front sem node_modules
- Evidência: 23:10 (L731, L733) QA de K-413 e K-416 sem typecheck/lint: "worktree sem node_modules e o pnpm install falha no sandbox (EROFS no store)"; o assistente instala (fila507) e o QA fecha com logs (L738, L739, L739). `medido`, 2 QAs, ~5 min de espera cada.
- Causa: a worktree do front nasce sem dependências e o agente de QA não consegue instalar (store só leitura no sandbox).
- Ação: projeto: o assistente cria a worktree do front já com `pnpm install` (passo de criação de worktree do Jarvis). Dono: projeto (Jarvis). Medida: QAs sem typecheck por falta de dependências, hoje 2, meta 0.

### M9. Paráfrase do Jarvis que errou o recomendado e dependabot pedido sem cruzar com a migração para o GitDev
- Evidência: 22:30 (L668) E2.174: "regra packages/*/tests não exclui nada (testes estão em packages/*/src/*.test.ts e vitest.config.ts; minha paráfrase no brief da volta errou)"; 23:06 (L723) E2.193 reprovado em A1: "Erro meu no brief E2.179 (pedi o dependabot sem cruzar com a normalização)"; custo: 1 reprovação e 1 volta extra do devops (L732, depois delta E2.200, L738). `medido`, 2 erros do Jarvis (`ERRO-JARVIS:`), ambos candidatos.
- Causa: o Jarvis reescreveu em prosa o recomendado do parecer em vez de citar o arquivo:linha, e pediu uma configuração do GitHub (`dependabot.yml`) sem conferir `docs/devops/110-gitdev-normalizar.md:29`, que a marca para remover.
- Ação: projeto: o brief de volta cita o item do parecer por ID e arquivo:linha em vez de parafrasear; quem delega um item de CI/configuração confere o plano de migração do GitDev (`docs/devops/110-gitdev-normalizar.md`) antes. Prevenção: eval/trava: `sem trava possível` para a paráfrase (julgamento do Jarvis); para o dependabot, um caso de eval "brief pede arquivo de GitHub com o repositório no GitDev" só se a fábrica aceitar. Dono: Jarvis; fábrica (Forge) só registrada. Medida: voltas por erro de brief, hoje 2 na janela.

## 3. O que funcionou
- Três portões em paralelo (review, QA, segurança) fecharam F0, F3, F4, 5b e F1 em ~20 min cada (22:12 a 22:46), com deltas curtos: F0 voltou em 3 deltas aprovados às 22:37 e 22:41 (L683, L690).
- Série de merges por fila com `pronto` rc 0 e pg verdes em cada MR (362 e 363); 0 falha de cobertura depois do merge na janela (a causa da R18 não reapareceu).
- Decisão técnica rápida no conflito da homolog: a sincronização !28 (23:32 a 00:03) manteve "nada pula a develop" (L756, L779).
- K-428 e K-430: o defeito de versão do Playwright achado, corrigido e blindado com guarda no pronto do e2e em ~25 min (00:03 a 00:29; L778, L793, L809).
- ADR 0034 e ADR 0020 corrigidas e aprovadas em ~15 min cada (L714, L722, L796).

## 4. Candidatas e próximo passo
- Sem proposta aberta nova (limite de 1 aberta; `forge-placar propostas` não rodado: `não medido`). Candidatas por ordem de evidência e custo: M4 (conflitos por squash em cadeia, 4 casos), M3 (6 lacunas de prova), M6 (4 erros de script), M1 (5 de 5 briefs de review com PQ de push), M5 (1 caso, mas atravessa a regra do T2.6).
- Do projeto (tech-lead, Jarvis, QA): M2 e M9 em texto de brief, M4a, M5, M6, M7, M8. Da fábrica (Forge, só registradas): M1, M3 (gerador de PQ por perfil), M2 (caminho absoluto), M4 (aviso na skill), M9 (eval opcional). As de fábrica não geram cartão no Forge nesta sessão.
- Pendência só do dono: confirmar A ou B para a data do marco zero (afeta o SIS-CONS-06, L810); autorizar a publicação do back e do front na homolog (avisos de 00:07 e 00:31).
- Reincidentes entre R18 e esta retro: E4 (PQ de push em brief sem commit) e E5 (agente sem shell recebendo prova): 2 retros seguidas, 6 e 5 ocorrências. Esses dois são as melhores candidatas a proposta quando a aberta fechar.
