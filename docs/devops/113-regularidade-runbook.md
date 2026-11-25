---
tipo: revisao-devops
contrato: 1
pedido: 113-como-ler-para-leigos
branch: docs/113-devops-regularidade-runbook
commit: be0971ee91e2bcb7905380cc7470ba1862108d8a
parecer: aprovado
revisor: forge:devops-engineer
data: 2026-11-25
---
# Ficha de devops: interruptor da regularidade por ambiente e runbook do L3b (E18.267)

Duas entregas, sem segredo e sem alteração em cluster. Desenhos: `docs/architecture/113-regularidade-apontamento.md` (D1, R10-8 da ADR 0020) e `docs/architecture/113-k567-cards-excluidos.md` (L3b). O runtime publicado é o Kubernetes do DevOps da Unifique (ADR 0033); os Compose daqui são o ambiente local e a prova de build.

## 1. REGULARIDADE_APONTAMENTO (interruptor da rota da regularidade)

| Ambiente | Valor | Onde entra | Quem aplica |
| --- | --- | --- | --- |
| Produção | `0` literal | `docker-compose.prod.yml`, serviço `api`, ao lado de `APONTAMENTO_NOMES: "0"` (feito) | o assistente commita; na produção publicada a garantia é o padrão (item 1.2) |
| Homologação local (Compose) | `1` literal | `docker-compose.homolog.yml`, serviço `api` (feito) | o assistente commita |
| Homologação publicada (Kubernetes) | `1` | variável de ambiente do deployment `metricas-dspd-api`, **fora deste repositório** | DevOps da Unifique, por chamado aberto pelo dono (GR04) |
| Desenvolvimento (máquina do dono) | `1` na máquina do dono; padrão `0` nas demais | `docker-compose.yml`, serviço `api`: `REGULARIDADE_APONTAMENTO: ${REGULARIDADE_APONTAMENTO:-0}`; o dono grava `REGULARIDADE_APONTAMENTO=1` no `.env` dele (`.env.example` documenta) | o assistente commita; o dono no `.env` |

Nota sobre a homologação local: a `api` dela roda em modo mock e não declara `PG_APONTAMENTO_URL`; a rota só existe com esse papel, então o `1` ali é paridade de configuração, sem efeito até o papel existir.

### 1.1 Texto do chamado para a homologação publicada (valor 1)

> Assunto: variável de ambiente nova na API de homologação (metricas-dspd).
> Pedimos acrescentar ao deployment `metricas-dspd-api`, namespace `homolog-metricas-dspd`, a variável `REGULARIDADE_APONTAMENTO` com o valor literal `1` (texto, não número) e reiniciar o deployment. Sem segredo, sem volume e sem mudança de imagem. Só a homologação: a produção não recebe esta variável. Confirmação: `kubectl -n homolog-metricas-dspd exec deploy/metricas-dspd-api -- printenv REGULARIDADE_APONTAMENTO` deve responder `1`, e a rota da regularidade deve responder 200 na homologação. Para desfazer: remover a variável (ou pôr `0`) e reiniciar; a rota volta a responder 404 sem corpo.

### 1.2 Garantia de produção (valor 0)

- Sem a variável, a rota fica desligada (padrão da R10-8: 404 sem corpo). Por isso o chamado da produção publicada é **não definir** a variável; se o DevOps preferir declarar, o valor é `0` literal, nunca `1`.
- No Compose de produção o `0` é literal (sem `${...:-}`), como `APONTAMENTO_NOMES`: o `.env` do operador não consegue ligar.
- Ligar em produção é decisão do dono, depois do aviso às pessoas, do registro de base legal, do RIPD com o DPO e do prazo de retenção do worklog (L-1, L-8, I-12; seção 4.7 do plano). Não depende de código e não segura a release.
- Conferir antes de publicar: `docker compose -f docker-compose.prod.yml config` deve mostrar `REGULARIDADE_APONTAMENTO: "0"` em `api.environment`. Conferido nesta entrega com as variáveis obrigatórias preenchidas com valor de teste (homologação mostra `"1"`).
- Depende do código: a leitura da variável e o 404 são do lote B3 do `node-backend`; até lá a variável é ignorada sem erro.

## 2. Runbook da coleta diária, seção 9 (L3b do K-567/K-568)

Alterações em `docs/devops/runbook-coleta-diaria.md`:

- Saiu a linha "Não agende a varredura na base real antes do K-568 entrar" (o motivo deixa de existir com o L3b; não é afrouxamento, como o desenho registra). Em seu lugar, uma linha curta: agendar continua com o dono, depois de L2, L3a e L3b na `main`.
- Reescrita a linha "Hoje, card movido para um quadro fora... é marcado como excluído": agora descreve a conferência por `card_ids`, `fora_do_recorte`, a retirada de quadro (29a), a volta pela coleta e o K-567 (reaparecido).
- Contagens novas `varredura_fora_do_recorte`, `varredura_quadro_retirado` e `varredura_fora_visto`, cada uma com o que fazer se crescer.
- Passo "ao incluir quadro em `BUSINESSMAP_QUADROS_IDS`": editar a lista, reconhecer, rodar a carga inicial, só então a varredura.

Atualização com o código do L3b real (E18.276; lido de `server/src/modulos/businessmap/varredura.ts` da branch `feature/113-k567-l3b`, ainda sem commit): a seção 9 ganhou (a) a contagem por quadro de origem `varredura_quadro_retirado_<id>`; (b) as falhas `conferencia` e `conferencia_formato`, que deixam a varredura `parcial` sem marcar nada; (c) a nota de que a falha da conferência segura também as marcas do quadro retirado (29a) naquela execução; (d) o aviso de que a primeira varredura depois da release marca também cards de quadros retirados antes do L3b. Cada caso traz o que fazer. Os nomes das três contagens anteriores conferem com o código.

Divergência de numeração a registrar: o desenho cita as linhas 125 e 127; neste ramo base a linha 125 é a do "não agende" e a "card movido" é a 128 (a 126 é a do `quadro_vazio` e a 127 é a "Sair do parcial `quadro_vazio`", que ficaram como estão). Reescrevi pelo conteúdo, não pelo número.

Limite honesto: o runbook descreve o comportamento do L3b antes do código existir. Cada frase da seção 9 sobre `fora_do_recorte` e as três contagens vale só depois do merge do L3b; o `tech-lead` deve conferir os nomes das contagens contra o código na revisão do L3b e devolver aqui qualquer diferença.

## 3. Verificações feitas

- `docker compose config` dos dois Compose com variáveis de teste: `"0"` na produção, `"1"` na homologação.
- `forge-check docs` (PQ-2) rodado; resultado no relatório.
- Nenhum teste de código tocado; nada rodado contra base real; nenhuma ferramenta de portão ausente achada neste escopo.

## 4. Parecer

Aprovado. Sem defeito provado, sem achado de segurança. O interruptor segue o molde do `APONTAMENTO_NOMES` (literal na produção, padrão seguro ao omitir). As contagens e falhas do L3b foram conferidas contra o código (E18.276). Recomendado (vira cartão depois do merge): o `tech-lead` reconferir os nomes na revisão do L3b, caso o código final mude. O commit do frontmatter fica para o assistente acertar.

Mudança em `docker-compose*` exige parecer de devops no code review (R-REVIEW); este documento é o parecer e deve ser commitado na branch revisada, junto do código. O campo `commit` aponta o sha revisado (9141b629), o head que contém a linha do compose de desenvolvimento (revalidação abaixo).

## Revalidação da linha do compose de desenvolvimento (E18.275, review A6)

A linha `REGULARIDADE_APONTAMENTO: ${REGULARIDADE_APONTAMENTO:-0}` entrou em `docker-compose.yml` (serviço `api`, linha 54) depois do parecer anterior. Revalidada no head 9141b629: valor padrão `0` (rota desligada, 404 sem corpo quando o `.env` não define); o dono põe `1` no `.env` dele; sem segredo, sem porta nova (a API segue publicada só em `127.0.0.1`), sem imagem ou volume novos; mesmo molde de `APONTAMENTO_NOMES`. Sem defeito provado e sem achado de segurança: o parecer segue aprovado.

## Estado na homologação (registro do assistente, 2026-11-25)

O dono já pôs `REGULARIDADE_APONTAMENTO=1` no deployment `metricas-dspd-api` da homologação pelo Rancher, às 17:45 de 2026-11-25. Gravar o `1` no values do Helm da homologação publicada é pedido ao DevOps da Unifique, por chamado aberto pelo dono (texto pronto no item 1.1), para a próxima instalação do Helm não apagar o valor.
