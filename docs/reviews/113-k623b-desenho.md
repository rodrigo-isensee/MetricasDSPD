---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: docs/113-k623b-etapas
commit: 7f9f113bca5137fecb79f184334be3eaa64542ff
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Review: K-623b, desenho final da etapa do defeito (E18.477)

- Branch `docs/113-k623b-etapas`, base `d18d906c7` (develop), head `7f9f113bc`. Um commit e um arquivo: `docs/architecture/113-k623b-etapa-do-defeito.md`, com 214 linhas, autor `software-architect` (E18.449 e E18.473). O commit é do tech-lead. Só documentação, sem código.
- Base: decisão do dono K-623b (2026-11-26 22:01) e as três decisões de 2026-11-27 (09:27, 09:28 e 09:29), registradas no pedido às 09:32.
- ci: não se aplica. A branch só tem documentação e não tem PR. O `pnpm run docs:check` rodou na worktree: `docs:check: ok (2284 páginas Markdown, 71 métricas, 2 eventos)`.

## Conferência com as três decisões

- **2.1 (09:27).** "Construcao Pronta" é a etapa 4, Construção pronta, do tipo espera (linha 35). "Testes Unifique" é a etapa 11, Teste da equipe da Unifique (linha 42). As duas estão fiéis à decisão.
- **2.2 (09:28, "= recomendação").** O pai já entregue continua na fase Produção. A etapa é a da coluna em T quando essa coluna é de uma etapa de Produção; caso contrário, é "Em produção" (linha 70). A invariante `FASE_DA_ETAPA[etapa] === fase` se mantém, e contenção e escape não mudam. Está fiel à decisão. A lista ganhou Aguardando GMUD e Publicação, que vêm da 2.3 e não contradizem a 2.2.
- **2.3 (09:29, "separadas de espera").** A fila de entrada e a coluna de saída viraram etapas próprias de espera (linhas 23 a 25), e a tabela agora tem 11 etapas de atividade e 11 de espera. Contei pelo tipo: A em 1, 3, 6, 9, 11, 13, 15, 18, 19, 21 e 22; E em 2, 4, 5, 7, 8, 10, 12, 14, 16, 17 e 20. A Resposta curta (linhas 11 e 12) e a §6 (linha 202) trazem a consequência para o dono: até 22 etapas, quase todas abaixo de 20.
- **Regras invioláveis.** Só BusinessMap e só histograma de story. Abaixo de 20 bugs a etapa sai sem estatística, só com o número e o selo da ADR 0039. A coluna de fase contraditória vira pergunta ao dono e não é encaixada por inferência (linha 26). O histórico não é sobrescrito: há versão nova em `dim_card_versao` (linha 100). O cálculo fica na biblioteca (T2.5). O critério ganha versão datada e marca (T2.6). A consulta do L0 é só leitura e não toca dado de pessoa.
- **Modelagem.** A migração é aditiva e tem `down`. `varchar(80)` cobre o maior rótulo, "Aguardando deploy em homologação", que tem 32 caracteres. A lista entra em `ref_dominio`, sem tabela nova. O contrato é aditivo sobre um objeto que não é `.strict()`. A coluna nova não guarda dado de pessoa, e o parecer de segurança fica para o L2b.

## Achados

- A1 (recomendado) docs/architecture/113-k623b-etapa-do-defeito.md:57 · A regra de corte tira do enum só a etapa de espera sem coluna, mas a etapa 21, Publicação (atividade), também está "a medir (L0)". A linha 107 diz "sai etapa sem coluna", sem restringir o tipo. Alinhar a 57 à 107: qualquer etapa sem coluna no L0 sai do enum.
- A2 (recomendado) docs/architecture/113-k623b-etapa-do-defeito.md:98 · A referência da `versao_criterio` cita só a decisão de 2026-11-26 22:01. A lista de etapas e a regra do pai entregue vêm das decisões de 2026-11-27 (09:27 a 09:29), que também devem ser citadas para a trilha T2.6 ficar completa.
- A3 (recomendado) docs/architecture/113-k623b-etapa-do-defeito.md:55 · O desenho põe "Ready to Archive" e "Reavaliar" na etapa de atividade Em produção por classificação do arquiteto, sem decisão do dono que trate delas. Levar as duas, com o `coluna_id`, à conferência do L0, junto da pergunta de fase contraditória da linha 202.
