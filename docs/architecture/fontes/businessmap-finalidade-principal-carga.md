# Plano de carga da Finalidade principal (BusinessMap, campo 52)

Pedido 119, C1 (E1.83). Referência do arquivo `businessmap-dominio.json` (campo 52, dropdown) e da migração `0056_bm_dim_card_finalidade_principal`. Quem roda: o dono, depois do merge.

## Domínio lido da API (2026-11-28)
Campo 52, dropdown, 3 opções: value_id 140 "Evolução de negócio" (`evolucao_negocio`), 141 "Saúde tecnológica" (`saude_tecnologica`), 142 "Eficiência de engenharia" (`eficiencia_engenharia`). Não há "Regulatório" no campo: a pergunta está com o dono e nenhum mapeamento para ele existe, nem por aproximação. `value_id` novo cai em `desconhecido` (coluna nula, nota `campo_fora_do_dominio`, só a contagem) até o dono atualizar o arquivo.

## Sequência
0. Antes de tudo, conferir com uma consulta só de leitura que a versão de critério do K-623b já está na base: `SELECT 1 FROM dspd_core.ref_versao_criterio WHERE dominio = 'businessmap' AND descricao LIKE '113:criterio-2026-11-27-o15-etapa-coluna%'`. Se não devolver linha, parar e avisar: o `bm:ref-sync` do C1 trocaria a descrição do arquivo e a marca legítima do O15 nunca seria registrada. Nesse caso, rodar antes o `bm:ref-sync` da release anterior.
1. Migração 0056 (`dim_card` e `dim_card_versao`, coluna nula, reversível).
2. `bm:ref-sync`: grava o campo 52 em `ref_dominio` (1 linha de campo, 3 de opção e 3 de `value_id`). A versão de critério registrada é a do 119 C1, com `afeta` vazio: este lote só coleta e nenhum gráfico ganha marca de mudança.
3. `bm:coleta carga-inicial`: a coleta incremental só lê cards com `last_modified` depois da marca d'água, então um card preenchido antes só entra na releitura completa; depois dela, o preenchimento novo entra na carga incremental normal. Não sobrescreve histórico; arquivados e excluídos permanecem.
4. `bm:projetar`: preenche `dim_card.finalidade_principal` e grava versão nova em `dim_card_versao` quando o valor muda; as versões antigas ficam.
5. Conferência: contagem de `campo_fora_do_dominio` (opção nova ou `value_id` desconhecido) e de `campo_sem_selecao` (card sem finalidade escolhida).
