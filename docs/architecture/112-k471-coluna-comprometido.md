# K-471 · Coluna Comprometido do quadro 79 com tipo execução

Pedido 118, etapa E6.52 (cartão K-471 do pedido 112). Desenho curto, só documento. O código do E6 fica para depois.
Entrada: a consulta D-1 que o dono rodou em `ref_coluna` na homolog em 26/11, cerca de 21:30, só com SELECT (`/home/rodrigoisensee/pedidos-assistente/k471-comprometido.md`). Ela trouxe 29 colunas Comprometido vigentes em 7 quadros (23, 24, 25, 27, 31, 35 e 79), todas com papel `compromisso` e nenhuma com papel nulo. 28 têm `tipo_coluna = fila`. A coluna **3098** do quadro 79 tem `tipo_coluna = execucao`.
Código lido: a biblioteca (`packages/metricas`) e a coleta (`server/src/modulos/businessmap`), na worktree `/home/rodrigoisensee/MetricasDSPD-wt/k738` (branch `fix/118-k738-recorte-frente`, aberta da develop recente; já tem o E6 do L6 com `entradaCompromisso` e `semEntradaNoCompromisso`). O E6 e os marcos foram conferidos contra `/home/rodrigoisensee/Metricas/MetricasDSPD-main` (commit `ffc38fe`, mais antigo). A diferença entre os dois está só no que o L6 acrescentou.

## Conclusão

**O tipo `execucao` da coluna 3098 não muda nenhum cálculo publicado.** Não é regra de negócio, então não vai pergunta ao dono. Também não é configuração errada que bloqueie: a coluna está num workflow que o dono já tirou de todo cálculo. **O K-471 pode ligar o E6 em `METRICAS_ORIGEM_REAL`.** A coluna 3098 não bloqueia.

## 1. De onde vem o tipo

- O papel vem da seção e o tipo vem do `flow_type` da coluna no BusinessMap: 1 = execução, 2 = fila. A exceção é a coluna listada no arquivo de conferência (`papelDaFolha`, `server/src/modulos/businessmap/spike-lista.ts:34-66`). A 3098 fica na seção 2, então o papel é `compromisso`. O `flow_type` dela é 1 e ela não tem exceção, então o tipo é `execucao`.
- Isso foi visto e aceito antes. `docs/architecture/fontes/businessmap-conferencia.json`, nota 1: "Workflow 323, coluna 3098 (Comprometido, seção 2, flow_type 1): sem exceção; o workflow 323 está fora do painel operacional (H-22 = A)". O plano 052 (§10, linha 364) registra a lista de exceções "aceita como está" pelo dono em 2026-10-30, com a 3098 "sem efeito (H-22)".
- O workflow 323 ("Quarters, Sprints e Ciclos", quadro 79, `type=0`) está como `fora`, motivo `fora_do_operacional` (cadência), pela H-22 = A de 2026-10-30 19:33 (plano 052, linha 121).

## 2. Cálculo por cálculo

| Cálculo | Lê o tipo da coluna? | Efeito da 3098 |
|---|---|---|
| **Compromisso** (`comprometido_em`, H-9; `marcos.ts:65-68`) e **entrada no compromisso** (`entrada_compromisso_em`, `ehColunaDeCompromisso`, `marcos.ts:54-55`; `indice.ts:149-158`) | Não. Só o papel `compromisso` e o descarte. | Nenhum. Fila ou execução marcam o mesmo instante. |
| **E6** (`e6.ts:34-100`) | Não. Lê `entradaCompromisso` (só o papel) e projetos selecionados com `selecionar(..., 'projeto')`. | Nenhum. Além disso, projeto é card do tipo Projeto no quadro do Gerente, o quadro 35 (K-731, `QUADRO_PROJETOS = '35'`), e não o 79. A Comprometido do 35 (coluna 484) é `fila`. |
| **Início do relógio do ciclo** (`iniciado_em`, `marcos.ts:69-72`; segmentos em `indice.ts:166-170`; `estado.ts:39,101`) | Sim, mas só junto com o papel `trabalho` ou `homologacao`. | Nenhum. A 3098 tem papel `compromisso` e nunca abre o relógio. |
| **Relógio da equipe** (`saiu_backlog_em`, `marcos.ts:75-78`) | Não. Só o papel diferente de `backlog`. | Nenhum. |
| **Tempo de fila e espera** (T1 e T2, `blocos.ts:37`) | `tipo_coluna === 'fila' \|\| papel === 'compromisso'` vai para espera. | Nenhum. O papel `compromisso` já manda a coluna para espera, seja qual for o tipo. |
| **Eficiência de fluxo O5** (`o5.ts:40`) | Sim, `t.tipo_coluna` sem olhar o papel. | Nenhum hoje: só conta tempo dentro do ciclo (início → entrega) de cards selecionados como story, e os cards do workflow 323 não são selecionados (abaixo). |
| **WIP por tipo O1/O2, O20** (`o1.ts:75-82`, `o2.ts:72`, `o20.ts`) | Sim, o tipo da coluna atual. | Nenhum hoje: o card só entra se estiver em WIP (iniciado, `estado.ts:45`) e selecionado. Coluna de compromisso não está em `colunasDaEquipe` (só trabalho e homologação, `comum.ts:135-141`). |

**Por que os cards do workflow 323 não entram.** A coleta só dá granularidade e equipe ao card cujo workflow, no instante do evento medido, não é `fora` (`normalizador.ts`, `dentro = ... && time?.situacao !== 'fora' && ...`, e as notas `workflow_fora`). Sem granularidade, `selecionar` não pega o card em nenhum nível, nem nos cálculos de Monte Carlo e percentis.

**Caso limite, sem efeito publicado.** Um card que passe pela 3098 e depois seja entregue noutro workflow do quadro 79 (311, time 49; ou 333, nível feature) passa a ser selecionado. Mesmo assim: o compromisso marca o mesmo instante (só o papel conta); o início e a espera não mudam (papel `compromisso`); e só o O5 e o retrato de WIP leriam "execução" se o card **voltasse** à 3098 depois de iniciado. Isso é um retorno entre workflows, raro e sem caso conhecido. Não justifica exceção nem pergunta.

## 3. Classificação

- **Regra de negócio?** Não. Nenhum número muda, e a regra que importa (fora do cálculo por cadência) já é decisão do dono (H-22 = A). Nada vai à fila de perguntas.
- **Configuração errada do quadro?** Provavelmente é uma inconsistência de configuração: uma coluna de compromisso marcada como execução no BusinessMap. Só que não tem efeito, porque o workflow está fora. Corrigir o `flow_type` para fila no BusinessMap (WS1, por pessoas) é **higiene opcional**, não bloqueio. Se for feito, a próxima carga de referência abre uma versão nova da coluna (vigência, sem sobrescrever histórico), e isso também não muda número.
- **Exceção no arquivo de conferência?** Não recomendo agora. Seria mudança de critério (T2.6) sem efeito, e a nota do arquivo já registra a decisão.

## 4. Reabre se (fato observável)

1. A H-22 mudar e o workflow 323 deixar de ser `fora`. Aí a 3098 passa a pesar no O5 e no WIP por tipo, e vira pergunta ao dono: 1a, exceção `fila` no arquivo de conferência; 1b, corrigir o `flow_type` no BusinessMap.
2. Uma consulta em `ref_coluna` mostrar a 3098 com `workflow_id` diferente de 323. A D-1 não trouxe o workflow; a ligação 3098 ↔ 323 vem da leitura do `currentStructure` de 2026-10-30, registrada no arquivo de conferência.
3. Surgir outra coluna de papel `compromisso` com tipo `execucao` num workflow de situação `time` ou de nível frente ou projeto.

Confirmação opcional, que não bloqueia o K-471: na próxima consulta do dono, acrescentar `workflow_id` à mesma consulta D-1, só para a 3098. O esperado é 323.

## 5. Para o time

- node-backend (K-471): pode pôr o E6 em `METRICAS_ORIGEM_REAL` e tirar o motivo de `MOTIVO_ORIGEM_MOCK`. A decisão Q-18 do pedido 111 (prazo que some e volta não conta como replanejamento) entra como critério com data nesse momento. **Atenção:** o código do E6 na develop (`e6.ts:66`) conta como replanejamento toda versão com prazo diferente da anterior, e isso inclui o prazo que some e o que volta. Conferir isso contra a Q-18 no review do K-471. É fora deste desenho, mas pesa quando o E6 for ao mapa real.
- Nenhuma mudança de código decorre da 3098.
