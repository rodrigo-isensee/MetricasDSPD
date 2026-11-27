---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: fix/118-pg-projetor-tipo
commit: 7be296f9c59f53ba8489a1383b13410b98e4bfe5
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Review: 118-varredura-de-sentido, conserto do teste pg do projetor (E6.429)

**Rodada 1. Veredito: aprovado em `7be296f9c`.** O head do brief (`e75610261`) estava atrás da develop (`35f361b39`, que trouxe só a divisão do `painel-real-f6` em três arquivos, K-763). Juntei a develop sem conflito no merge `7be296f9c`. O diff contra a develop continua sendo um arquivo (`server/tests/projetor-businessmap.pg.test.ts`, +3 −3), só de teste. Nenhum achado.

`forge-check parecer delta`: primeira rodada, não há parecer anterior do item (a ferramenta respondeu que o arquivo não existia).

## O que foi lido
- Linha 132 (H-9, H-10 e 4.1): o teste esperava `versao_coletor: 'bm-f4/4'`. A produção grava `VERSAO_PROJETOR` (`projetor.ts:30`, hoje `'bm-f4/5'`) no `INSERT` do `ctl_coleta` (`projetor.ts:441`). O teste agora lê a mesma constante exportada. A regra é que a projeção registre a versão do projetor que rodou, e o teste continua conferindo isso. Não há defeito de produção escondido: a queda vinha da subida de versão, que não foi acompanhada no teste.
- Linha 221 (H-1 e U-2): o teste esperava `tipo: 'Story'` com a projeção padrão. Pelo K-791, a chave `BM_TIPOS_NOME_REAL` vem desligada por padrão (`config.ts:118`), e com ela desligada a categoria `produto` vira o rótulo agregado `Trabalho de produto` (`normalizador.ts:56-57`). O nome real (`Story`) só aparece com `tiposNomeReal: true`. O caso agora liga a chave, como manda a regra publicada. O assunto do caso (granularidade, workflow e time no instante da entrega) não mudou. O caminho padrão, com a chave desligada, continua coberto na unidade: `projetor-tipos-nome-real.test.ts:55` confere `rotuloDaProjecao('produto', 'Gestão', false)` igual a `Trabalho de produto`. A troca não esconde defeito.
- O helper `projetar(extra)` (linha 104) espalha `extra` nas opções de `projetarBusinessMap`, e `tiposNomeReal` é campo tipado dessas opções (`projetor.ts:47`), então o `tsc` pega qualquer erro de digitação no nome.

## Verificações
- eslint de `tests/projetor-businessmap.pg.test.ts` pela config do `server/`: saída vazia, rc 0.
- `tsc --noEmit -p server`: saída vazia.
- Suíte pg: não rodei (o brief proíbe). Vale o relato do autor: o arquivo pg passou com 23 de 23 antes do merge da develop. A develop que entrou não toca o projetor nem esse arquivo.
- ci: não há pipeline no GitLab para `fix/118-pg-projetor-tipo` (`glab ci list --ref` responde "No pipelines available").
- Busca de `bm-f4/` fixado à mão em `server/tests`: nenhuma outra ocorrência. Fora dos testes, só o comentário de `server/migrations/0049_bm_dim_card_saiu_backlog.ts:8`, que cita `bm-f4/4`. É texto de uma migração já aplicada, não asserção, e não deve ser editado.
