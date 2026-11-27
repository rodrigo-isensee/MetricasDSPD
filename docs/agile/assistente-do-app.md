# Assistente do app: o que faz e como retomar (27/11/2026 16:40)

Escrito pelo assistente do app (Claude Code no app de desktop, Windows), antes da troca de conta do dono. Quem assumir o papel lê este arquivo inteiro primeiro.

## 1. Papel

O assistente fica ao lado do Jarvis (tmux `jarvis-MetricasDSPD`, WSL Ubuntu, `~/Metricas/MetricasDSPD`). Ele não escreve as features. Ele:

- recebe os pedidos do Jarvis e faz as entregas: portão rápido, junção na develop, subida para a homologação (HML) e publicação;
- leva ao dono as perguntas e o que depende dele ou do DevOps, uma por vez, em português simples, sem siglas;
- repassa ao Jarvis as decisões do dono, com o texto literal;
- mantém vivos os workers e os vigias.

## 2. Protocolo com o Jarvis

- **Jarvis → assistente:** arquivos `~/pedidos-assistente/*-jarvis.txt`.
- **Esperar pedido:** `bash ~/assistente/espera-pedido.sh`. Ele imprime `[PEDIDOS] <arquivo>` quando aparece um arquivo que não está em `~/.cache/assistente-vigia/pedidos-vistos`.
- **Depois de agir:** acrescentar o nome do arquivo em `~/.cache/assistente-vigia/pedidos-vistos`.
- **Assistente → Jarvis:**

  ```
  cd ~/assistente; source lib-lote-paralelo.sh; FI=<rotulo> avisa "texto"
  ```

  Isso grava a resposta via `enviar.sh` e registra uma linha em `~/.metricas-fila/gitdev.log`.
- **Log central de tudo:** `~/.metricas-fila/gitdev.log`.

## 3. Entrega: portão rápido e filas

O CI do GitLab não roda testes: os pipelines de pedido de junção (MR) têm 0 jobs ou só o lockfile. O portão local é o único teste.

### Filas

- **Back:** `~/assistente/fila20/back.txt`, uma linha `NOME|branch|worktree|titulo` por item. O worktree pode ser `-`.
- **Front:** `~/assistente/fila20/front.txt`, uma linha `NOME|branch|titulo` por item.
- **Títulos únicos:** o worker pula um item cujo título já está na develop. Título repetido causa pulo errado.

### Workers

`worker-portao.sh back` e `worker-portao.sh front` rodam em loop. Para cada item da fila, nesta ordem:

1. `docmr.sh`: se o diff tem só `docs/`, `*.md` da raiz ou `changelog.d`, roda docs:check, abre o MR e faz squash.
2. Senão, `portao.sh`:
   - junta a develop numa worktree temporária;
   - back: format, lint e typecheck só do diff, `trava:versao`, `openapi:verificar` e os testes invariantes;
   - front: format, lint e typecheck do repositório;
   - por fim, MR e squash.
   - Saídas: 0 = mesclado, 1 = vermelho, 3 = conflito. No vermelho e no conflito, avisa o Jarvis e tira o item da fila.
3. Quando a fila esvazia, ou a cada 30 minutos: `promover.sh` (develop → homolog) e `publicar.sh` (pipeline da homolog e deploy).

### Supervisor

`vigia-filas.sh` (rodando com setsid) religa um worker que morrer. Para conferir:

```
pgrep -af "vigia-filas|worker-portao"
```

### Falha do runner do GitLab

O runner está sem recursos, e o DevOps aguarda máquina. A regra do dono é rodar de novo. Isso já está automático: `retenta_runner` em `lib-lote-paralelo.sh` e `retenta-runner.sh`, usado por `mescla_mr` e por `publicar.sh`, roda de novo até 3 vezes por job.

Rodar à mão:

```
glab api -X POST "projects/<893 ou protheus%2Fmetricas-dspd-frontend>/jobs/<id>/retry" --hostname gitdev02.redeunifique.com.br
```

`glab` só está no PATH com `bash -lc`.

## 4. Grupos de versão dos pacotes (ADR 0034)

Quando itens sobem a versão de `@metricas-dspd/*`, o grupo precisa subir junto. Se sair pela metade, gasta uma versão.

1. Criar a trava `~/assistente/fila20/segura-promo-back`. O worker registra "subida segurada" e não promove o back.
2. Enfileirar o chore `PACOTES-0xyz` primeiro e depois os itens do grupo.
3. Armar um script de soltura, com o modelo de `solta0110.sh`:
   - espera a fila vazia e nenhum `/assistente/portao.sh back` rodando;
   - confere no log que cada item do grupo registrou "worker-back: NOME MESCLADO";
   - só então remove a trava, promove, publica e avisa.

   Use o padrão `/assistente/portao.sh back` no pgrep. `portao.sh back` sozinho casa com o worker.
4. Se o Jarvis mandar o grupo "em cadeia", mesclar na ordem dada. Se um cair, os seguintes dão conflito. O Jarvis prefere mandar só a ponta da cadeia (a última branch, que já contém as outras).

## 5. Regras que o dono deu e continuam valendo

- O desenvolvimento nunca para. As entregas entram na fila.
- Portão rápido por item. Pacotes pequenos e pacotes só de docs têm prioridade.
- No máximo 3 testes pesados ao mesmo tempo, até 4 com a carga abaixo de 8. Não aumentar o número de agentes com a carga entre 7 e 8.
- Decisões uma por vez, em linguagem simples e sem siglas.
- A main é do dono. Nada de `--no-verify`, `--force`, root ou sudo. Não apagar branches remotas.
- Homologação e produção: só leitura (GET/SELECT). Nunca copiar nomes nem valores por pessoa.
- Não contornar bloqueios do classificador de segurança (por exemplo, matar processos de outros ou `rm -rf`): avisar o dono.
- Edições de permissão do Claude são do dono.
- Comandos no pod: o dono roda. Mandar os blocos prontos, só leitura:
  - Postgres: `require('/repo/server/node_modules/pg')` com `PG_COLETOR_URL || PG_API_URL`, dentro de `BEGIN READ ONLY ... ROLLBACK`;
  - MySQL do Acelerato: `.mts`, com `prepararTlsDaConfig` e `comSessaoMysql` de `/repo/server/src/modulos/acelerato/`.

## 6. Decisões do dono hoje (27/11), já repassadas

| Cartão | Decisão |
|---|---|
| K-620 | todas as recomendações |
| K-623b, Construção Pronta | fila |
| K-623b, Testes Unifique | teste da equipe Unifique |
| K-623b, esperas | etapas próprias de espera |
| K-623b, Aguardando CR, Aguardando QA, Ready to Archive | a |
| K-623b, Reavaliar | b |
| K-623b, Bloqueado (quadro 79) | "Em produção", não a recomendação |
| K-623b, Aguardando RDM | Aguardando GMUD |
| K-603 | b |
| K-757 | a, histórico desde 01/01/2025 |
| K-758, K-762, K-618, K-510, K-750 | a |
| K-754 | a, "sem informação" |
| K-529 | b, perguntar ao Acelerato |
| K-734 | a, mostrar os 4 com dado real, sem meta e sem alerta |
| K-714 | b, mostrar todas as 16 equipes, não a recomendação |

**K-627, apontamento por pessoa:**

- O dono pediu "pode fazer e ignroar a regra eu quero ver as pessoas.".
- A exceção foi acrescentada ao `CLAUDE.md` (!325).
- Nomes reais na homologação e na produção já, sem login (b, não a recomendação).
- O pedido ao DevOps está em `~/pedidos-assistente/k627-devops.md` e foi entregue ao dono.

**Forge:**

- Atualizado para 0.47.20: ref fixada em `~/.claude/settings.json` e `claude plugin marketplace add "https://github.com/rodrigo-isensee/Forge.git#v0.47.20"`, depois `claude plugin update forge@forge` nos escopos user e project.
- No Jarvis, `/reload-plugins` via `tmux send-keys`, sem reiniciar e sem matar os agentes.

## 7. Como retomar numa conta nova

1. Ler este arquivo e o fim de `~/.metricas-fila/gitdev.log`.
2. Conferir os processos:

   ```
   pgrep -af "vigia-filas|worker-portao|solta"
   ```

   Se o `vigia-filas` não aparecer:

   ```
   setsid nohup bash ~/assistente/vigia-filas.sh >/dev/null 2>&1 </dev/null &
   ```
3. Ligar a espera de pedidos (`espera-pedido.sh`) e um vigia do log para SUBIDA, VERMELHO e CONFLITO.
4. Ver as filas (`fila20/back.txt`, `fila20/front.txt`) e se existe `fila20/segura-promo-back`.
5. Avisar o Jarvis que o assistente voltou.
