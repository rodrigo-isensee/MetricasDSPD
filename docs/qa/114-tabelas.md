---
tipo: qa
contrato: 1
pedido: 114-tabelas-modernas
etapa: E2.22
branch: feature/114-l1-linhas-visiveis
commit: 79cd590490068145c06ca420e3fd2e948104d613
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---

# QA da branch das tabelas (L1 a L4a) no head novo, pedido 114

Head de produto 4424db6 (volta E2.21); meu commit de teste 79cd590 em cima dele, só dois arquivos de teste. Escopo incremental: o L1 a L4a já tem parecer (`114-l1.md`, `114-l3.md`, `114-l4a.md`); aqui, a volta E2.21 (`semSeletorLinhas` na AP-PROJETO, `role=status` do contador) e a regressão da branch inteira.

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Decisão do time: AP-PROJETO sem seletor, ordenação mantida | `sem-seletor-linhas.test.tsx` (24 linhas: sem seletor, sem rodapé "Mostrando N de", botão Ordenar por Horas presente) | só o seletor sai, não a ordenação | passa |
| Controle: a mesma tabela sem a prop tem o seletor | mesmo arquivo | prop ausente | passa |
| AP-PROJETO real (13 projetos): sem seletor, antes e depois de Ver todos; um só anúncio com texto ("Mostrando todos os 13 projetos."); sem rodapé "Mostrando N de" | `ap-projeto-sem-seletor.test.tsx` | corte do 097, uma região de anúncio | passa |
| A exceção é só do AP-PROJETO (AP-TIPO com 8 linhas mantém o seletor) | mesmo arquivo, caso controle | outros blocos | passa |
| `role=status` do contador do 097 | `dez-maiores.test` e `sem-projeto-fixo.test` (E2.21) | live region | passa |
| CA-1 a CA-3, CA-13 (linhas) | `grade-sem-vazios.test` (L1), sem mudança | 5/6 linhas, padrão 10 | passa, regressão verde |
| CA-4 a CA-8, CA-12 (L2/L3/L4a) | `ordenar-tabela`, `tabela-visual`, `tabelas-ordenar`, `ordenacao.test` | ciclo, amostra < 20 | passa, regressão verde |
| CA-12 teclado e axe (E2E, 1 worker, chromium, mock) | spec temporário (apagado): /ajuda#catalogo, seletor focado, ArrowDown 10 para 25; axe WCAG 2.2 AA em /ajuda#catalogo e /operacional/apontamento: 0 violações bloqueantes | foco, alvo | passa |
| 7 tabelas com seletor (decisão 1a) | `git log 0ac6217..HEAD`, leitura do diff e E2E: as 7 (Bloqueados, O2, T5, T7, Falhas recentes, Mudanças de critério, Motivos) seguem com `limite={LIMITE_LINHAS}` e Expandir; /tatico mostra 2 botões Expandir | `limite` | não está neste head, ver A1 |

## Provas
- Vermelho antes do verde (E2.21 revertido nos dois arquivos de produto, `git show d49e678:...`): `sem-seletor-linhas` e `ap-projeto-sem-seletor` caem (2 failed | 2 passed, os dois controles passam); restaurado com `git checkout`, árvore limpa. `forge-testes` não se aplica ao projeto.
- Mutantes nas guardas novas (na árvore, restaurados; `git status` limpo):
  - M1 tira `!semSeletorLinhas` de `TabelaDados.tsx`: morto (2 falhas).
  - M2 `semSeletorLinhas={false}` no `CartaoDistribuicao`: morto (1 falha).
  - M3 `semSeletorLinhas={true}` (todos os blocos): sobreviveu nos testes existentes; morto pelo controle AP-TIPO que somei (1 falha).
  - M4 tira `role="status"` do contador: morto (6 falhas, dez-maiores e sem-projeto-fixo).
- Verde por lote, `--maxWorkers=1`, load1 abaixo de 9 na partida: `src/components/ui` 19 arquivos, 254 passados (L1 a L3); `src/features/operacional` + `src/features/apontamento` 50 arquivos, 622 passados (L4a, AP-PROJETO).
- E2E: 3 testes passados, 1 worker, build mock, porta 4391. Limitação: o mock tem menos de 11 projetos no AP-PROJETO, então "Ver todos" não existe no navegador; o anúncio único só se provou no vitest. O `/dados` mostra 1 seletor (tabela sem `limite`).
- Estático: eslint e prettier nos dois arquivos novos, limpos.
- Suíte inteira: só no CI do PR (`bateria` do mesmo sha); não rodada aqui.
- Observação: a região `role=status` sr-only vazia do anúncio da ordenação (L2) coexiste com o anúncio do corte; vazia, não anuncia nada. Não é defeito.

## Achados
- A1 (recomendado) web/src/features/tatico/components/CartaoT5.tsx:79 · a decisão do dono P-114-P1 (seletor substitui o Expandir nas 7 tabelas) e o item "7 tabelas com o seletor" do brief não estão neste head: as 7 seguem com `limite` e Expandir (E2.15 as excluiu de propósito, "P1 aberta"). Falta o lote que as migra (L4a2); este QA não cobre o que ainda não existe.
