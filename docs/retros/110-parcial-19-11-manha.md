---
contrato: 0
---
# Retro parcial do pedido 110, manhã de 19/11 (E2.261, agile-coach)

Janela: `## Histórico` de `docs/pedidos/110-ship-to-production.md` de 2026-11-19 06:13 a 07:24 (linhas 934 a 971 do pedido, "L"), etapas E2.253 a E2.260, decisões P-110-33 e P-110-34, e a retro anterior `docs/retros/110-parcial-19-11-madrugada.md` (RM, erros M1 a M9). Não fecha o pedido. Nenhuma regra nova em texto e nenhuma proposta aberta aqui (`R-DECISAO`; `forge-placar propostas` não rodado: `não medido`).
Marcas: `medido` = linha do Histórico citada pela hora; `estimado` = com a base; `não medido` = sem dado.
Fábrica = Forge (só registrada: o dono proibiu mexer no repositório do Forge); projeto = este repositório.

## 1. Fluxo da manhã
Amostra abaixo de 20: valores individuais, sem percentis. Tempo de relógio lido das linhas do Histórico.

| Item | Início | Na develop | Na homolog | Tempo (início a develop) | Voltas |
|---|---|---|---|---|---|
| K-421 (roteiros do dono; MR !49 squash) | brief 05:52 | 06:14 (f83f2af4) | !50 às 06:15 (ccea1a00) | 22 min | 1 (review 05:56, delta 05:59) |
| ADR 0034 pela P-110-34 (E2.256 e E2.259; MR !51 squash) | brief 06:15 | 06:46 | !52 às 06:47 (d3035f8d) | 31 min | 0 |
| Cadeia do T15, data de 19/11 (E2.253 e E2.257; MR !53 squash, 033d1750) | brief 06:16 | 07:19 | !54 às 07:20 (256fc777) | 63 min | 1 (A1 do changelog, 06:24) |
| Porte do T15 ao front (E2.260) | brief 07:18 | sem MR (feature/105-t15-front em 33b3ddb1) | não | espera da publicação dos pacotes 0.2.0 | 0 |

- Na develop: 3 MRs por squash (!49, !51, !53) em 65 min (06:14 a 07:19). Na homolog: 3 promoções do back (!50, !52, !54), todas com "develop mantida", cada uma 1 a 2 min depois da develop; pipelines 192102 e 192110 "failed como nas promoções anteriores", sem jobs na develop (P-110-18). Front: 0 promoções na janela (`medido`).
- Etapas da cadeia do T15 (`medido`): E2.253 às 06:17; review reprovado e QA aprovado às 06:24 (7 min); volta E2.257 entregue às 06:35 (11 min depois da reprovação); delta aprovado às 06:41 (6 min); merge às 07:19 (38 min de espera de fila, `pronto` e e2e). O portão é rápido; o gargalo é a fila do assistente entre o delta aprovado e o merge.
- Retrabalho, `medido`: 2 pais devolvidos de 3 que chegaram ao code review (K-421 e T15). Amostra de 3, não é taxa. A ADR 0034 passou direto. Uma devolução é de defeito de produto (A1 do K-421: o texto diz que o compose de produção tem postgres, e não tem); a outra é de texto de changelog (id antigo).
- Falhas de execução fora de código: `pronto` rc 1 por prettier (06:32), `forge-check entrega` não cumprido duas vezes (06:41 e 06:44), PQ de push sem como rodar no sandbox (06:24).
- Escape: 0 conhecido na janela; `forge-check escape resumo` não rodado: `não medido`. DORA: lead time de mudança 22 a 63 min; taxa de falha em produção 0 (nada publicado; `estimado`); custo, `forge-check voltas`, `forge-check metricas` e clareza (tags): não rodados, `não medido`.
- Decisões do dono que moveram o fluxo: P-110-33 (T15 conta de 19/11, sem marcação extra; 06:12) gerou a E2.252 e a E2.253; P-110-34 gerou a E2.256 (ADR 0034). Cada uma resolvida em 1 ciclo de brief.

## 2. Erros novos: causa, ação, dono
Todas as ações tocam script, hook, agente, gerador de briefs ou política: eu só proponho (`R-DECISAO`). "Reincidente" cita a retro anterior (RM).

### M10. Achado A1 do changelog com o id antigo do critério (o renomear não varreu o repositório)
- Evidência: 06:24 (E2.254): "A1 changelog.d/feat-105-tamanho-sprints.md:3 com o id antigo do critério do T15"; corrigido na E2.257 às 06:35: "git grep do id antigo vazio". `medido`, 1 volta de 11 min (06:24 a 06:35) mais 1 delta de review (06:41).
- Causa: a E2.253 trocou o id em código e teste, mas o `changelog.d` ficou fora da busca; o brief não mandou procurar o id antigo no repositório inteiro.
- Ação: projeto: todo brief que renomeia id de critério ou de marca (T2.6) leva a PQ `git grep <id antigo>` no repositório inteiro, `changelog.d` e `docs/` inclusos, com saída vazia esperada (a E2.257 já a usou). Dono: Jarvis (texto do brief) e tech-lead. Medida: reviews reprovados por referência velha a id renomeado, hoje 1. Fábrica (Forge), só registrada: o gerador oferece a PQ de `git grep` quando o Entregar contém "renomear".

### M11. Prettier reprovando o `pronto` depois do QA aprovado
- Evidência: 06:24 QA aprovado em e171fe25 (testes e mutantes); 06:32 (fila580) `pronto` rc 1 "só por prettier em criterios.marco-zero.test.ts"; corrigido só na E2.257 (06:35). `medido`, 1 ocorrência: review e QA aprovaram um head que o `pronto` recusa.
- Causa: o node-backend e o QA rodam testes e typecheck, mas o formato só é conferido no `pronto`, que o assistente roda depois. O formato já motivou 2 das 5 reprovações da madrugada (RM seção 1: systemd e 5a).
- Ação: projeto: PQ de `prettier --check` (ou do `lint` do pacote) nos arquivos alterados, no relatório do node-backend antes de pedir o commit. Dono: Jarvis (brief) e tech-lead. Medida: `pronto` com rc 1 só por formato, hoje 1 na manhã (mais 2 reprovações por formato na madrugada). Fábrica (Forge), só registrada: o gerador de PQ de brief de código inclui o formato.

### M12. Arquiteto sem shell recebendo brief que pede commit (reincidente: RM M3)
- Evidência: 06:25 (E2.256): "sem commit porque o agente não tinha shell; forge-check docs rc=0 conferido pelo Jarvis; commit e push pedidos ao assistente (fila582)"; a `Melhoria vista` das 06:25 registra o mesmo. `medido`, 1 ocorrência na manhã (6 na RM).
- Causa: o gerador de brief não filtra a PQ nem o "commit no fim" pelo perfil do agente (arquiteto e UX não têm shell); o Jarvis fecha a lacuna por fila, uma etapa a mais por entrega.
- Ação: projeto: brief para arquiteto e UX nasce com "sem commit; o Jarvis roda `forge-check docs` e o assistente commita" e a PQ rotulada "do assistente" (mesma ação da RM M3). Fábrica (Forge), só registrada: o gerador faz isso pelo perfil. Dono: Jarvis; fábrica. Medida: lacunas de prova por relatório de agente sem shell, hoje 1 na manhã.

### M13. PQ de push que nunca roda no sandbox dos agentes (reincidente: RM M1)
- Evidência: 06:24 (E2.254): "ls-remote pelo SSH do gitdev02 não funciona no sandbox dos agentes, a PQ de push fica com o assistente"; 06:41 e 06:44: `forge-check entrega` com PQ-1 e a ref local de origin sem atualizar ("fetch do assistente sem saída"). `medido`, 3 linhas.
- Causa: a PQ de push (`git ls-remote origin ...`) vai para o brief de quem não tem rede nem SSH do GitDev; o push é do assistente. Mesma raiz da RM M1 (5 de 5 briefs de review), agora também em brief de código.
- Ação: projeto: brief de código ou review com `sem commit` não leva PQ de push; a prova do push é a linha do assistente no Histórico (`fila<n> ... push rc 0`), que o Jarvis cola. Fábrica (Forge), só registrada: `forge-check brief` recusa PQ de push em brief sem rede. Dono: Jarvis; fábrica. Medida: briefs com PQ de push que nunca roda, 5 de 5 na RM e `não medido` por brief na manhã.

### M14. `forge-check entrega` não cumprido por escopo da cadeia e por ref remota
- Evidência: 06:41: "não cumpriu por escopo da cadeia inteira (10 commits do porte do T15 além do brief 60), ref local de origin desatualizada (sandbox sem fetch; remoto em 91336ab4 pelo assistente) e parecer sem commit na worktree"; 06:44: de novo, "11 commits, já revisados nas etapas anteriores" e a ref sem atualizar. `medido`, 2 rodadas, 3 causas, mérito coberto por review e QA.
- Causa: (a) o brief da volta tem a base da cadeia inteira do porte, não o head anterior, e o `entrega` vê arquivos fora da etapa; (b) a ref `origin/<branch>` só atualiza com fetch, que o sandbox não faz (mesma raiz da M13); (c) o parecer entra no commit depois, e a worktree fica suja na hora da conferência.
- Ação: projeto: brief de volta (delta) com o `Base-sha` do head anterior (gerar com `--branch`, BRIEF-BASE-ATUAL; "base" é erro recorrente em 3), e o assistente faz o fetch e o commit do parecer antes do `forge-check entrega`. Fábrica (Forge), só registrada: `entrega` lê o `Base-sha` do brief da etapa e aceita o remoto atestado pelo assistente. Dono: Jarvis; fábrica. Medida: rodadas de `entrega` não cumpridas por ambiente ou escopo, hoje 2 em 1 entrega, meta 0.

### M15. Hook R-CONFORMIDADE recusando comandos só de leitura
- Evidência: o brief E2.261 relata o problema, mas não há linha de recusa na janela do Histórico (L934 a L971): `não medido` quanto ao número e aos comandos. Nesta própria sessão, a única recusa que vi foi de um comando de escrita (heredoc com `#` entre linhas e `forge-check` na mesma linha): "`# + outra linha` com ação crítica: o hook não modela"; os de leitura (`grep`, `sed -n`, `cat`) rodaram. Fica como relato do Jarvis, não confirmado.
- Causa: `não medido`. Hipótese a testar: o hook lê a linha inteira por texto e recusa o que mistura `#`, `$`, crase, chaves ou `case` com uma ação que ele chama de crítica, mesmo quando o comando é de leitura.
- Ação: projeto: o Jarvis registra no Histórico, a cada recusa, o comando literal, a mensagem e o rc, para a retro final medir (medida: recusas de comando de leitura por noite, hoje `não medido`); enquanto isso, um comando por linha, sem `#` entre linhas. Fábrica (Forge), só registrada: se confirmada, o hook distingue leitura de escrita em vez de recusar por texto. `R-CONFORMIDADE` não se contorna por comando alternativo: a recusa vira decisão ao dono. Dono: Jarvis; fábrica.

## 3. O que funcionou
- Review e QA em paralelo fecharam a cadeia do T15 em 7 min (06:24) e o delta em 6 min (06:41); K-421 em 22 min com 1 volta, por um achado de produto real (o postgres que não existe no compose de produção).
- Decisão técnica do arquiteto em 1 min de relógio (06:15 a 06:16, E2.252) com 3 opções comparadas: cumpriu P-110-33 sem mudar P-110-29 nem gravar data falsa (T2.6 preservada).
- QA com mutantes (M1 e M2 mortos, E2.255) e a guarda do `git grep` vazio do id antigo (E2.257) fecharam a volta do A1 sem nova rodada de QA.
- Promoção à homolog sempre depois da develop (3 de 3, "develop mantida"): sem o conflito da RM M4 na manhã.
- A `Melhoria vista` foi registrada no ato (06:24, 06:25, 06:27), o que permitiu esta retro sem releitura.

## 4. Candidatas e próximo passo
- Sem proposta aberta nova (limite de 1 aberta; `forge-placar propostas` não rodado: `não medido`). Reincidentes por evidência: PQ de push sem como rodar (RM M1, M13 e M14: 2 retros seguidas, mesma raiz) e agente sem shell com brief de commit (RM M3, M12). Juntar M13 e M14 com a RM M1 numa proposta só quando a aberta fechar: "brief sem rede e sem commit não leva PQ de push nem de remoto".
- Do projeto (Jarvis, tech-lead): M10 (PQ de `git grep` no renomear), M11 (prettier no relatório), M12 e M13 (texto do brief), M14 (base do brief de volta), M15 (registrar a recusa). Da fábrica (Forge, só registradas; sem cartão no Forge nesta sessão): M10 a M15.
- Observação da `Melhoria vista` das 06:27: `forge-check proximo` devolve "branch não verificável" e aponta E1.1 em pedido com muitos briefs de branches diferentes; repetiu hoje para a E2.261. Fábrica: o `proximo` deveria seguir a etapa pedida; só registrada.
- Pendências do dono: nenhuma nova nesta janela; a publicação dos pacotes 0.2.0 e do ambiente segue com o DevOps, e o porte do T15 no front espera isso para abrir o MR.
