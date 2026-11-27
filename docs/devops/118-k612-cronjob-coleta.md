# K-612: CronJob da coleta do BusinessMap não deve repetir o Job no código 3 (pedido 118, E6.192)

Documento para o dono encaminhar a quem cuida da infraestrutura (DevOps do cluster). Os manifestos do CronJob **não estão neste repositório** (ADR 0033: a infraestrutura é da empresa; o pipeline daqui só constrói e publica a imagem). Por isso a correção é um pedido, não uma mudança de código. Sem credencial e sem nome de pessoa neste texto.

## O que o dono mostrou no cluster (27/11, Rancher, só leitura; K-610)

CronJob `metricas-dspd-coleta-bm` no namespace de homologação, conferido no YAML:

| Campo | Valor no cluster | Pedido neste documento |
|---|---|---|
| `command` | `node --import tsx src/entradas/coleta-businessmap.ts incremental --projetar` (diretório de trabalho padrão da imagem) | igual |
| `schedule` | `0 6 * * *`, fuso `America/Sao_Paulo`, `suspend: false` | igual |
| `concurrencyPolicy` | `Forbid` | `Forbid` (já atendido) |
| `backoffLimit` | `0` | `0` (alternativa simples, já aplicada) ou `podFailurePolicy` com `FailJob` no 3 (preferida, ainda não) |
| `activeDeadlineSeconds` | `7200` (2 horas) | não pedido; limita o Job a 2 horas, então uma coleta que passe disso é morta e fica só com o que já foi gravado |
| Imagem | `893.1.194173` (a atual) | n/d |
| Última execução | 27/11 06:00 BRT; último sucesso 06:15 BRT | n/d |

Efeito: com `backoffLimit: 0` o Job não cria Pod novo depois do código 3 (nem depois de qualquer falha), o que já tira o achado C1 (a repetição sem cota que escondia o parcial). O custo é o descrito em "Risco": falha transitória de infraestrutura só se recupera na coleta do dia seguinte. A forma preferida (`podFailurePolicy`) continua sendo a melhoria, para manter as tentativas nos demais códigos; o dono decide se vale o chamado. O `backoffLimit` fica no `values` do chart Helm da empresa (fora deste repositório, ADR 0033): quem edita o `values` precisa manter `0`, senão o próximo deploy volta ao padrão 6.

Os outros três CronJobs do namespace, todos ativos e na mesma imagem: `metricas-dspd-coleta-ac`, `metricas-dspd-referencias` e `metricas-dspd-releitura-ac`. Os campos deles não foram conferidos; vale ver `backoffLimit` e `concurrencyPolicy` no `coleta-ac` e na `releitura-ac`, que também usam a trava por fonte.

## O problema

- A coleta do BusinessMap (no pod da homologação, `node --import tsx src/entradas/coleta-businessmap.ts incremental --projetar`, a partir de `/repo/server`) sai com **código 3** quando termina **parcial**: a coleta gravou o que pôde (cards e marca d'água ficam gravados), mas uma etapa não coube, por exemplo o worklog por falta de cota, ou o `apontamento`/`toque` falhou (`server/src/entradas/coleta-businessmap.ts`, linhas 63 e 64). O código 3 **também sai quando a trava da fonte está ocupada** (outra coleta do BusinessMap em andamento: o `pg_try_advisory_lock` não foi obtido; mesmo arquivo, linhas 70 e 71, contrato de job igual ao do Acelerato), e nesse caso não houve coleta nenhuma. O código 3 não é erro de infraestrutura: é um resultado conhecido e seguro, parcial ou sem coleta. O `FailJob` serve aos dois casos: repetir o Pod não adianta nem quando a trava está ocupada, e quem aplica não deve estranhar um 3 sem coleta no log.
- No namespace de homologação (`homolog-metricas-dspd`), o CronJob da coleta trata qualquer saída diferente de 0 como falha do Job e **cria outro Pod** (`backoffLimit` padrão do Kubernetes é 6). A repetição **nasce sem cota** (a cota do BusinessMap, 30 chamadas por minuto e 600 por hora, ADR 0025; o coletor se limita a 25 por minuto, limitador local que não é a cota, e a cota horária já foi gasta pela primeira execução), então falha de novo e **grava uma falha em `ctl_coleta` que esconde a execução parcial** (achado C1 do E11.18). O painel passa a mostrar "falha" onde havia "parcial", e a causa real (cota) some do registro.
- Efeito: a leitura do estado da coleta fica errada, e as repetições gastam chamadas ao BusinessMap sem chance de êxito.

## A correção pedida

Uma das duas, em ordem de preferência.

1. **`podFailurePolicy` com `FailJob` para o código 3 (preferida).** O Job termina na hora no código 3, sem repetir, e as demais falhas (código 1, falta de memória, remoção do nó) continuam com as tentativas normais. Exige `restartPolicy: Never` no Pod.
2. **`backoffLimit: 0` (alternativa simples).** Nenhuma repetição, para qualquer falha. Serve se a versão do cluster não tiver `podFailurePolicy`.

Em ambos os casos, o CronJob fica com `concurrencyPolicy: Forbid` (a coleta já tem trava por fonte, `pg_try_advisory_lock`, mas não precisa disputá-la).

## Trecho de manifesto sugerido

Só o que muda no CronJob da coleta do **BusinessMap** (não do Acelerato). `<nome-do-container>` é o nome do container no manifesto atual; os demais campos ficam como estão.

```yaml
spec:
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 3
      podFailurePolicy:
        rules:
          - action: FailJob
            onExitCodes:
              containerName: <nome-do-container>
              operator: In
              values: [3]
      template:
        spec:
          restartPolicy: Never
```

Alternativa:

```yaml
spec:
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 0
      template:
        spec:
          restartPolicy: Never
```

Observações para quem aplica:

- `podFailurePolicy` está habilitado por padrão desde o Kubernetes 1.26 (beta) e é estável desde o 1.31. Confira a versão do cluster; abaixo disso, use a alternativa.
- O valor de `backoffLimit` na primeira forma (3) é sugestão; vale o padrão da casa (no cluster o valor hoje é `0`, a alternativa). O que importa é a regra `FailJob` para o 3.
- Aplicar primeiro na **homologação**. Produção só depois da conferência abaixo e com a decisão do dono.

## Como conferir depois

1. **Manifesto aplicado:** `kubectl -n homolog-metricas-dspd get cronjob <nome-do-cronjob-do-businessmap> -o yaml` mostra `podFailurePolicy` (ou `backoffLimit: 0`) e `concurrencyPolicy: Forbid`.
2. **Comportamento:** na próxima coleta que sair parcial, `kubectl -n homolog-metricas-dspd get jobs` lista **um só Job** do dia, com o Pod em `Failed` e a condição `FailureTarget`/`Failed` com o motivo da regra (`PodFailurePolicy`), e **nenhum Pod novo** depois dele. Para provar sem esperar uma parcial, rode um Job de teste descartável (copiado do template) com um comando que saia com `exit 3`: deve terminar sem repetir; e outro com `exit 1`, que deve repetir até o `backoffLimit`.
3. **Registro:** em `ctl_coleta`, a execução parcial aparece como **parcial** (não como falha), e não há linha de falha logo depois dela. No painel, o selo de frescor mostra o estado parcial.
4. **Dia seguinte:** a coleta incremental recupera o que ficou pela marca d'água; nada se perde.

## Risco

- **Baixo.** Muda só a política de repetição de um Job; não mexe em imagem, segredo, rede nem banco, e não tem custo (`R-CUSTO`).
- Com `backoffLimit: 0` (alternativa), uma falha **transitória** de infraestrutura (código 1, nó removido) também não repete até o dia seguinte: o atraso é de até 24 horas, sem perda, porque a marca d'água recupera. A forma preferida evita isso mantendo as tentativas para o que não é código 3.
- Com `podFailurePolicy` e `<nome-do-container>` errado, a regra não casa e o comportamento antigo continua: por isso a conferência do item 2 acima.
- **Reversão:** reaplicar o manifesto anterior.

## Fora do alcance deste repositório

Nada aqui altera o cluster. Quem aplica é o DevOps do cluster, por chamado aberto pelo dono (`R-CONFORMIDADE`: acessos e ambientes são do dono). Depois de aplicado, o dono avisa o time para fechar o K-612.
