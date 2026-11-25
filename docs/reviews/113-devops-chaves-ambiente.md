---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: docs/113-devops-chaves-ambiente
commit: 99e7eda4e2bc3c99842faed2b963373874a24aa4
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: chaves por ambiente do DevOps (E18.211, revalidação E18.225)

**Veredito: aprovado.** Revalidação só do delta `89557554..99e7eda4` (1 commit, 3 arquivos, +32 −48): `.env.example`, `docker-compose.homolog.yml` e a ficha `docs/devops/113-chaves-ambiente.md`. Sem segredo, sem código em `server/` ou `web/`.

- Delta lido: `forge-check parecer delta docs/reviews/113-devops-chaves-ambiente.md`, intervalo `895575548be7..99e7eda4e2bc`, no domínio `.env.example` e `docker-compose.homolog.yml`; a ficha do DevOps lida pelo `git diff` do mesmo intervalo.
- Suíte: sem pipeline para a branch; este parecer não afirma CI verde. O delta é só texto e configuração do Compose local: não há teste afetado nem guarda mudada, logo nenhum mutante a declarar.
- `forge-check docs`: rc=0.

## Revalidação dos achados da 1.ª rodada (commit 89557554)

| Achado | Situação no 99e7eda4 |
| --- | --- |
| A1 (bloqueante) a API do B2 lendo a variável | **Resolvido.** A ficha não fala mais em "a API passa a ler e cai", `CrashLoopBackOff` nem ordem segura do B2; `:23` e `:43` registram a decisão de 15:16 (só a coleta do Acelerato lê). Conferido no código: em `server/src`, `DSPD_AMBIENTE` só aparece em `modulos/acelerato/config.ts:91` e no comentário de `coletor.ts:48`. |
| A2 (bloqueante) chamado só no CronJob da coleta do Acelerato | **Resolvido.** O chamado (`:57`) pede a variável só no CronJob da coleta do Acelerato e diz para não defini-la na API, no CronJob do BusinessMap nem na produção; a conferência (`:61-63`) vai pelo CronJob e diz que a API não é conferida. |
| A3 (bloqueante) `.env.example` e Compose da homolog sem a API | **Resolvido.** `.env.example:80-82` diz "só dela; a API e o worker não leem"; a linha saiu do `api` em `docker-compose.homolog.yml`. A tabela (`:20`) e a seção 2 (`:41`) acompanham. |
| A4 (recomendado) conferência do bundle sem falso positivo | **Resolvido.** `:30` proíbe `grep ligada` e explica o porquê (`desligada`); a prova pelo bundle fica pendente do texto do front, e até lá vale a tela. |
| A5 (recomendado) produção pela ADR 0033 com a pergunta do build-arg | **Resolvido.** A seção "Onde o build de produção recebe a chave hoje" (`:34-36`) trata a VM como histórica, e a pergunta do build-arg está no chamado (`:57`) e em `:70`. |
| A6 (recomendado) sem a linha do worker | **Resolvido.** A linha saiu do `worker` (`docker-compose.homolog.yml`), e `:41` diz que, se um dia houver coleta no Compose local, só esse serviço leva a variável. |

Nenhum bloqueante novo no delta. Observação sem achado: o "Desfazer" da seção 1 (`:32`) ainda cita `docker compose build web`, que é o caminho local e histórico; no cluster, o desfazer segue a resposta do DevOps ao chamado, que já está entre os recomendados do parecer de devops (`:82`, item c).
