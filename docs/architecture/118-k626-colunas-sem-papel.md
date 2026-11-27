# K-626 · Colunas vigentes sem papel (D-5) e efeito nas métricas

Pedido 118, etapa E6.55. Desenho curto, só documento, sem commit. O código fica para depois.
Entrada: a consulta D-5 que o dono rodou em `ref_coluna` na homolog em 26/11, por volta das 22:10, só com SELECT (`/home/rodrigoisensee/pedidos-assistente/k626-colunas-sem-papel.md`). Ela trouxe 155 colunas vigentes com `papel` nulo em 7 quadros (23 = 33, 24 = 39, 25 = 30, 27 = 16, 31 = 27, 35 = 2, 79 = 8). Para o O21 já vale a decisão K-626 = 1a: a linha "Coluna sem etapa definida".
Código lido na worktree `/home/rodrigoisensee/MetricasDSPD-wt/k738`, aberta da develop recente: `server/src/modulos/businessmap/{spike-lista,referencia,normalizador,projetor,conferencia}.ts`, `packages/metricas/src/businessmap/{marcos,indice,estado,blocos,descartado,o20,o21}.ts` e `docs/architecture/fontes/businessmap-conferencia.json`.

## Conclusão

1. **Descarte: nenhuma perda.** As 15 colunas "Descartado" sem papel estão sem papel **de propósito**. A carga grava `papel = null` e `eh_descarte = true` (`referencia.ts:137-138`), e é o `eh_descarte` que marca o descarte, não o papel. Conferido: os 15 ids estão em `colunas_descartado` do arquivo de conferência, e o nome também basta (`spike-lista.ts:63`). O normalizador transforma a entrada nessas colunas em `motivo_descarte = 'coluna_descartado'` e `arquivado_em` (`normalizador.ts:345-349, 420`), e a biblioteca conta isso como descartado (`descartado.ts:10-12`). As duas com tipo `execucao` no quadro 24 (1403 e 1307) também não mudam nada: o tipo de uma coluna de descarte não entra em nenhum cálculo. Todos os marcos excluem `eh_descarte` antes de olhar o tipo.
2. **Colunas finais (Encerrado, Concluído, Finalizado, Pronto): perda estimada em zero, ainda não medida.** As 11 têm `tipo_coluna` nulo. Pelo código, folha lida sempre recebe o tipo do `flow_type` (1 ou 2). Só fica com tipo nulo a coluna **mãe** (`eh_folha = false`, `referencia.ts:131-139`) ou uma folha com `flow_type` fora de 1 e 2. Nas 155, as únicas linhas com tipo preenchido são as 15 de descarte, que são folhas. Leitura provável: as outras 140, incluindo as 11 finais, são colunas mãe de grupo. "Encerrado" é a mãe que o arquivo de conferência já cita ("filhas de Encerrado", nota 2). Nenhum card fica parado numa coluna mãe no BusinessMap: o card está sempre numa folha, e o papel que vale é o da folha. A D-5 não trouxe `eh_folha`, `section` nem `workflow_id`, então isso é **estimado**, não medido. A consulta D-6 abaixo resolve.
3. **Correção: configuração ou código, dependendo do caso; nenhuma agora.** O papel não é digitado por ninguém. O código (`papelDaFolha`) deriva o papel da **seção** da coluna no BusinessMap, que é configuração do quadro feita por pessoas (WS1), e do **arquivo de conferência** do projeto (`docs/architecture/fontes/businessmap-conferencia.json`, decidido pelo dono). Coluna mãe sem papel é o desenho correto e não se corrige. Se a D-6 achar uma folha final fora das seções 4 e 5, há dois caminhos. (a) Mover a coluna para a seção certa no BusinessMap: WS1, por pessoas, sem código. (b) Pôr uma exceção de entrega no arquivo: isso exige código, porque `excecoes_entrega` é lido pelo esquema (`conferencia.ts:38`) mas `papelDaFolha` não o aplica (`spike-lista.ts:58-65`).
4. **Pergunta ao dono: nenhuma agora.** Não há regra de negócio em aberto com o que se sabe hoje. Fica preparada uma pergunta condicional (P-K626-2, seção 4), que só vai ao dono se a D-6 achar folha final sem papel com passagens de card em workflow dentro do cálculo.

## 1. Como o papel decide entrega e descarte

| Marco | Regra no código | Lê o papel? |
|---|---|---|
| Entrega do card nas métricas (`entrega` em `MarcosCard`, `indice.ts:159-178`) e `concluido_em` (`marcos.ts:73`) | Primeira entrada em coluna de papel `entrega`. Se depois o card entrar numa coluna com referência e papel diferente, a entrega se perde (`indice.ts:173`). | Sim. Folha final sem papel = card **nunca entregue**. |
| Descarte (`descartado`, `descartado.ts:10-31`) | Nativo (motivo mais arquivamento) ou exclusão. A entrada em "Descartado" vira motivo `coluna_descartado` no normalizador. | Não. Usa `eh_descarte`. |
| Início do ciclo (`iniciado_em`, `marcos.ts:69-72`) e relógio da equipe (`saiu_backlog_em`, `marcos.ts:75-78`) | Papel `trabalho` ou `homologacao` com tipo `execucao`; papel diferente de `backlog`. | Sim. Coluna sem papel não abre relógio. |
| Retrato do momento (`estadoEm`, `estado.ts:37-45`) | Em WIP quem já começou, não está em papel `entrega` e não foi arquivado. | Sim. Card parado em folha sem papel depois de começar conta como **em andamento**. |
| Espera e execução (`blocos.ts:35-37`) | Coluna sem papel e com tipo `fila` vai para espera; com `execucao`, para execução. | Pelo tipo. |
| O20 e O21 | Faixa ou linha "sem papel" (`o20.ts:23`, `o21.ts:85`). | Sim, já mostram o caso. O21 decidido (K-626 = 1a). |

Workflow `fora` (H-7, H-22) não dá granularidade ao card (`normalizador.ts:372`). Card desses workflows não entra em métrica nenhuma, e as colunas deles não contam. Exemplo: a 3068 do quadro 79 é do workflow 321, que está fora (nota 3 do arquivo).

## 2. Efeito por métrica

"Estimado" quer dizer deduzido do código e da forma da D-5. "Não medido" quer dizer que falta a D-6.

| Métrica | Depende de | Efeito das colunas finais sem papel | Efeito das colunas Descartado sem papel |
|---|---|---|---|
| Vazão (O4, O11, T6) e Monte Carlo | `entrega` | Se alguma fosse folha com passagens: entrega não contada. Estimado 0, não medido. | Nenhum (verificado no código e no arquivo). |
| Lead time e ciclo (O2, O3 e percentis) | `entrega`, `inicio`, segmentos | Mesmo efeito: o card some do histograma e fica como aberto. Estimado 0, não medido. | Nenhum. |
| Relógios (`relogios.ts:28`) | papel `entrega` fecha o relógio | Relógio não fecharia. Estimado 0, não medido. | Nenhum. |
| O18 (bug ligado à entrega) | data de entrega do card | Entrega ausente. Estimado 0, não medido. | Nenhum. |
| WIP e envelhecimento (O1, O10, O20, T7) | `estadoEm` | Card já entregue de verdade ficaria em WIP. Estimado 0, não medido. | Nenhum. O card descartado sai pelo `arquivado_em` do normalizador. |
| E1 e Estratégico (quadro 35) | entrega do card Projeto | Nenhuma coluna final sem papel no 35 (só Avaliar 1854 e Detalhar 1855, etapas iniciais, tipo nulo). Estimado 0. | Nenhum. |
| O21 | papel da origem e do destino | Decidido: linha "Coluna sem etapa definida" (K-626 = 1a). | Já sai como descarte. |

Caso limite, também não medido: uma coluna que **era folha antes** da partida da referência (30/10) e **hoje é mãe**. A referência só tem a versão de hoje, com papel nulo. As passagens antigas por ela não marcariam nada. A contagem de passagens da D-6 mostra se isso existe.

## 3. Consulta D-6 (só leitura, para o dono rodar quando puder)

Esquema `dspd_bm`, com o prefixo do ambiente. Só ids, nomes de coluna e contagens, sem pessoa.

```sql
SELECT c.quadro_id, c.workflow_id, w.situacao, c.coluna_id, c.nome, c.eh_folha, c.eh_descarte, c.section, c.flow_type,
       (SELECT count(*) FROM dspd_bm.fato_transicao t
         WHERE t.quadro_id = c.quadro_id AND t.coluna_destino_id = c.coluna_id) AS passagens
  FROM dspd_bm.ref_coluna c
  LEFT JOIN dspd_bm.ref_time_workflow w ON w.workflow_id = c.workflow_id AND w.vigente_ate IS NULL
 WHERE c.vigente_ate IS NULL AND c.papel IS NULL
 ORDER BY c.eh_folha DESC, passagens DESC, c.quadro_id, c.coluna_id;
```

Leitura esperada: `eh_folha = true` só nas 15 de descarte, e `passagens = 0` em toda coluna mãe. Qualquer outra linha com `eh_folha = true` e `eh_descarte = false` é uma "folha sem papel" (o contador A5, `folhasSemPapel`, `referencia.ts:221`). Se ela estiver em workflow com situação diferente de `fora` e tiver passagens, liga a pergunta P-K626-2.

## 4. Pergunta condicional ao dono (só se a D-6 achar o caso)

**P-K626-2 · Uma coluna final fora da área de entrega do quadro conta como entrega?**
Contexto para leigo: o sistema só considera um cartão entregue quando ele entra numa coluna da área de "entregue" do quadro (seções 4 e 5 do BusinessMap). A coluna <nome, id, quadro> tem nome de final, mas está fora dessa área. Por isso, os <n> cartões que passaram por ela não aparecem como entregues: ficam fora da vazão, do lead time e do ciclo, e contam como trabalho em andamento.
- **1a (recomendada):** quem cuida do quadro (WS1) move a coluna para a área de entrega no BusinessMap. Custo: ajuste de configuração feito por pessoas, sem código. A próxima carga de referência abre uma versão nova da coluna, sem apagar histórico, e as métricas do fluxo ganham uma marca de critério com data (T2.6). Vale daqui para a frente e para o que for recalculado com a referência nova.
- **1b:** o sistema passa a tratar essa coluna como entrega por exceção, sem mexer no quadro. Custo: código pequeno (aplicar `excecoes_entrega` em `papelDaFolha`), mais uma linha no arquivo de conferência, versão de critério datada (T2.6), review e QA.
- **O que destrava:** a contagem correta de entrega desses cartões nas métricas do fluxo.

Sem a D-6 mostrando o caso, a pergunta não vai: seria decidir sobre coluna que provavelmente não guarda cartão.

## 5. Reabre se (fato observável)

1. A D-6 mostrar `eh_folha = true`, `eh_descarte = false` e `passagens > 0` numa coluna de workflow que não é `fora`: liga a P-K626-2 (se for coluna final) ou uma pergunta de papel no mesmo formato (se for etapa intermediária).
2. A D-6 mostrar `passagens > 0` numa coluna mãe: é o caso limite de folha que virou mãe. Vira desenho de referência histórica (código), sem inferir o papel antigo.
3. O contador `folhasSemPapel` da carga de referência passar de 0.

## 6. Para o time

- Nenhuma mudança de código decorre agora.
- DevOps ou assistente: levar a D-6 ao dono junto com a próxima consulta dele, só leitura.
- Se a 1b for escolhida um dia: `node-backend` aplica `excecoes_entrega` (e, por simetria, `excecoes_compromisso`, hoje também lido e não aplicado) em `papelDaFolha`, com teste e versão de critério.
