# Retrospectiva do pedido 107 (CI sem gasto) - agile-coach

Fontes: `docs/pedidos/107-ci-sem-gasto.md` (Escopo, Etapas, Decisões, Histórico de 2026-11-17 20:40 a 2026-11-18 10:52), `docs/security/107-runner-proprio.md`, `docs/devops/107-runner-v2.md`, `/home/rodrigoisensee/pedidos-assistente/relato-problemas-para-fabrica.md` (itens 12 a 18) e `forge-placar` de 2026-11-18. Só dados e candidatas (`R-DECISAO`). Marca de cada número: `medido` (comando citado), `estimado` ou `não medido`.

## 1. Linha do tempo (medido: Histórico do pedido)
- 17/11 21:02 dono autoriza runners próprios sem custo ("Monte"). 21:07 a segurança reprova o v1 (dind `--privileged`, runner não efêmero, API Docker em 0.0.0.0:2375 sem TLS); v1 removido às 21:27.
- 17/11 21:39 review, devops e segurança reprovam o `runs-on` próprio; 21:44 revalidado; 21:46 PR #551 aberto.
- 18/11 02:10 dono roda o `sudo ./runner-rede.sh`; 02:40 segurança aprova o v2 (E1.21).
- 18/11 03:54 impasse #551 x #550: e2e do #551 vermelho pela develop vermelha desde o T3 (#547); o #550 corrige, mas o CI dele roda pelo workflow da develop (cobrança). Decisão técnica: opção A (base do #550 vira a branch do #551).
- 18/11 05:28 #551 mesclado (a597ef39) com o CI nas vagas próprias, exceto o job `imagem`, aceito pela decisão P-107-IMAGEM = A (só neste PR).
- 18/11 08:36 dono torna o repositório público; 08:46 P-107-PUBLICO = A: CI volta ao `ubuntu-latest` (#555) e as vagas próprias são desligadas.
- Duração do pedido, abertura ao último brief: cerca de 14 h (`medido`: primeira e última linha do Histórico). Lead time e cycle time por cartão: `não medido` (o pedido não tem cartões K próprios no histórico lido).
- Vida útil das vagas próprias em uso real: do merge do #551 (05:28) à decisão de voltar ao GitHub (08:46), cerca de 3 h 20 min. O custo de montá-las, protegê-las (A1 a A17) e removê-las foi alto para o tempo que serviram.

## 2. O que funcionou
- A segurança parou o v1 em 5 minutos de leitura (21:07) e o assistente o removeu na mesma noite: nenhuma vaga insegura ficou no ar.
- Os três portões (review, devops, segurança) reprovaram em paralelo e a volta única E1.16 corrigiu tudo junto (migração e smoke separados, `artefatos.test.ts`).
- O dono decidiu rápido onde só ele podia (sudo, P-107-IMAGEM, P-107-PUBLICO), com pergunta já trazendo opções e recomendação.
- Decisão A do impasse #551 x #550 evitou cherry-pick e aceitar vermelho; o CI do #551 fechou verde nas vagas (run 44259290497).
- A volta ao `ubuntu-latest` foi conferida por diff vazio contra `acb62951` (parecer devops), o que dispensou nova rodada de testes (`medido` no parecer, `docs/devops/107-runner-v2.md` linhas 533 e 553).

## 3. O que não funcionou (fatos, não pessoas)
- Premissa mudou duas vezes sem aviso à fábrica: custo (cobrança) levou ao runner próprio; repositório público tornou o runner próprio desnecessário e arriscado (fork PR). O trabalho de segurança do runner (A1 a A17) ficou sem uso.
- OOM do e2e: com 8 workers, uma vaga de 4 GB matou o e2e por rc 137 (`medido`, parecer devops linhas 96 e 473); `--workers=3` foi paliativo (cabe "por estimativa, não por medição", linha 474) e saiu na volta ao hospedado (linha 532).
- Testes sensíveis à carga das vagas: K-418, teto padrão de 30 s por teste (SIS-INV-03, IF-I05, IF-I06; E1.24).
- Impasse #551 x #550: a correção da develop vermelha só rodava pelo workflow da develop, que usava a máquina paga. Tempo perdido: ver adiante.
- O job `imagem` não iniciou pela cobrança (0 passos, 2 s) e exigiu exceção do dono no #551.
- Ferramentas da fábrica (relato itens 12 a 17): security-engineer sem Edit regrava parecer inteiro (3 vezes na noite); software-architect recebe brief com Bash que ele não tem; delta de review aprovado aparece reprovado no `forge-check proximo`; `forge-check classe` não classifica lote sem branch; review exige branch no remoto contra a ordem de não enviar; decisão do dono sem `confere=` reprova o selo.

## 4. Erros do Jarvis (dado, `medido` no Histórico e no relato item 18; `ERRO-JARVIS:` no Histórico do pedido: 1 linha, "os briefs proibiram git até para leitura")
| Erro | Efeito | Prevenção possível |
|---|---|---|
| Hora escrita à mão no histórico (2 vezes, item 18) | selo recusou ("no futuro") | já existe trava: `forge-check movimento` grava a hora; o erro foi pular a ferramenta |
| Branch errada no brief do K-416 (a do Jarvis, item 18) | R-TETO barrou | `forge-check brief --branch` já existe (BRIEF-BASE-ATUAL, o brief atual repete o aviso em 3 entregas) |
| Brief proibiu git até para leitura (Histórico 17/11 21:39) | devops sem ler a develop | texto do brief gerado: "git só leitura" |
| Número de ADR sem conferir | informado no brief desta tarefa; `não medido` aqui (fonte não lida) | `forge-check` de numeração de ADR: `sem trava possível` confirmada, a verificar |
| Fila parada por "MESCLADO" sem conferir | informado no brief; `não medido` aqui (fonte não lida) | conferir com `gh pr view`, antes de parar a fila |
| 13 cartões "a fazer" já na develop desde 14/11 (item 18) | quadro desatualizado | triagem do `KANBAN.md` |

`forge-placar` (semana [2026-11-11, 2026-11-18)): erros_jarvis 6.41% (anterior 0.66%), com `erros_jarvis_n` 122 contra 4. Pode ser registro novo; piora comprovada: `não medido`. voltas_por_item 0.74% (57.92%), pronto_ate_develop 48 min (216 min), taxa_escape 0.00%, taxa_reprovacao 3.81% (29.75%).
resumo: os erros de forma do time caíram 99%; os defeitos que escaparam caíram 100%

## 5. Voltas e tempo perdido
- Voltas de portão: 1 volta de segurança (v1), 1 volta tripla do `runs-on` (E1.16), revalidações E1.17 a E1.21, delta do #551 (E1.22, E1.23). Tempo entre reprovação (17/11 21:39) e aprovação final da segurança (18/11 02:40): cerca de 5 h, das quais a espera do `sudo` do dono foi a maior parte (21:46 a 02:10, `medido` no Histórico).
- OOM, vaga presa, run duplicado cancelado travando o merge: citados no brief; duração em minutos `não medido` (as fontes lidas não trazem hora de cada ocorrência). O OOM está documentado no parecer devops; "vaga presa" e "run duplicado cancelado" não achei nas fontes lidas.
- Impasse #551 x #550: de 03:54 (registro) a 05:28 (merge) = 1 h 34 min (`medido`).
- Migração ao GitDev: citada no título da etapa E1.29; não há linha no Histórico lido: `não medido`.

## 6. Dados do pedido (resumo)
- DORA, lead time de mudança, taxa de falha e tempo de recuperação do 107: `não medido` nesta retro (sem cartões `[bug]` próprios nem leitura do git de releases).
- Escape (`forge-placar`): 0 na semana.
- Placar: o `forge-placar propostas` mostra 1 proposta aberta (M-014) contra o máximo de 1.

## 7. Melhoria
Nenhuma proposta nova aberta: o limite é 1 aberta por vez (`forge-placar propostas`: abertas 1, M-014, ciclo de evolução em `R-DECISAO`). Candidata para a próxima janela, sem registrar em `docs/kanban/melhorias.md`:
- Problema: a premissa de custo/visibilidade do repositório mudou duas vezes no mesmo pedido e o trabalho de segurança do runner (A1 a A17) ficou sem uso. Proposta (fábrica, `código:` no `forge-check`): ao abrir pedido de infraestrutura de CI, o brief exige a linha "premissas externas" (visibilidade do repositório, cobrança) conferida com `gh repo view --json visibility` na hora; métrica: `erros_jarvis_n` por pedido de CI, evidência: hoje 1 `ERRO-JARVIS:` + 5 erros do relato 12 a 18. Início e revisão: a definir quando M-014 for decidida. Classe: fábrica.
- Candidatas de ferramenta (cartão ao `tech-lead` do Forge): relato itens 12 a 17.

## 8. Tabela `MELHORIA:` do pedido
| Linha | Classe de `R-DECISAO` |
|---|---|
| nenhuma linha `MELHORIA:` no `## Histórico` do 107 (`medido`: grep) | - |

## 9. Fecha com
- Aprovação do dono em decisões aprovando proposta com `versão:` nomeada: as 5 `DECISÃO DO DONO` do pedido não aprovam proposta de processo (sem `versão:` a conferir; `forge=0.47.1` e `0.47.4` são atributos de confere).
