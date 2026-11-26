---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-cfd-etapas
commit: ff6b6ffa9fb0a0f66c782ad63b7e1f508e3a9036
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: O20 com etapas marcáveis (E18.147)

Branch do front `feature/113-cfd-etapas`, head `ff6b6ff` sobre `develop` `9680140`, um commit. O `Revisar-sha` do brief (`a72295a`) é do repositório do back; o campo `commit` acima traz o head revisado aqui. Especificação: Parte 2 de `docs/ux/113-ei-fl1-e-cfd.md` (branch `docs/113-ux-ei-cfd` do back). Sem MR e sem pipeline neste projeto: este parecer não afirma CI verde e cita os testes que rodou.

## Lido

- **Especificação (2.2 a 2.5).** Legenda e controle são o mesmo elemento (`LegendaMarcavel`, genérico, com `fieldset` e `legend` "Etapas no gráfico"); caixas nativas com `label`, amostra cor + padrão (`Amostra` extraída de `Legenda.tsx` sem mudança de desenho); status "{v} de {t} etapas visíveis", anúncio "Mostrando {v} de {t} etapas." em `aria-live="polite"`, "Mostrar todas" desabilitado com tudo visível, última caixa com `aria-disabled` e a dica ligada por `aria-describedby`. Rótulo do eixo e nota sob o gráfico só com faixa escondida, com o microcopy da 2.5. Como ler do O20 com o texto da 2.5.
- **Cor por posição na lista completa (2.7).** `cfg` calcula cor e padrão sobre todas as séries; só `visiveis` filtra o desenho. A chave da `Area` leva a seleção para remontar as faixas na ordem original (o Recharts empilha pela ordem de registro); `isAnimationActive={false}`, sem animação nova.
- **Tabela (P-4, CA-17).** Colunas e linhas da tabela vêm de `cfg`, todas as etapas.
- **Memória (P-3, CA-19, CA-20).** `sessionStorage` na chave `metricas:o20:etapas-escondidas`, só as chaves escondidas; leitura tolerante a JSON inválido e a valor que não é lista; chaves desconhecidas ignoradas; etapa nova nasce visível; se a seleção guardada cobre todas as etapas do agrupamento atual, volta a mostrar todas.
- **Regras invioláveis.** Sem cálculo de métrica no front (o eixo é o domínio automático do Recharts sobre as faixas visíveis); sem pessoa, sem comparação entre times, sem mistura BusinessMap e Acelerato; a frase de leitura e as marcas de critério não dependem da seleção (CA-18, teste em `operacionais.test.tsx`).
- **Tamanho (H1).** `git diff --numstat` em código: 308 linhas (adições mais remoções), das quais 117 são a extração mecânica de `Amostra` em `Legenda.tsx` (59 + 58, sem mudança de comportamento); sem ela, 191, acima de 150. 7 arquivos fora testes. Um comportamento só; aceito sem novo corte, com a linha `teto:` no MR (A1).

## Achados

- A1 (recomendado) web/src/components/charts/AreaEmpilhada.tsx:81 · item com 308 linhas de código (191 sem a extração de Amostra), acima do teto H1; o MR precisa de `teto: excedido, 308 linhas, extração de Amostra mais componente genérico e uso no O20 num comportamento só`, e o próximo item assim nasce cortado (hook e legenda, depois o uso)
- A2 (recomendado) web/src/components/charts/useEtapasVisiveis.ts:30 · guarda "seleção guardada cobre todas as etapas, mostra todas" sem teste do ramo: o mutante M1 (`return s`) sobrevive; o caminho é real (troca de equipe com menos colunas, CA-20). Teste: guardar ['a','b','c'] e esperar 3 faixas e 3 caixas marcadas
- A3 (recomendado) web/src/components/charts/LegendaMarcavel.tsx:60 · `if (trava) return` sem teste observável: M3 sobrevive porque a guarda do hook (`useEtapasVisiveis.ts:36`, M2 também sobrevive) mascara; sem ela o anúncio vira "Mostrando 0 de 3 etapas.". Afirmar o status depois do clique na última caixa e testar o hook direto
- A4 (recomendado) web/src/components/charts/useEtapasVisiveis.ts:8 · filtro de entradas que não são texto sem teste (M5 sobrevive); guardar `["a", 1, null]` e esperar só "a" escondida
- A5 (recomendado) e2e/tests/o20-etapas.spec.ts:53 · teste de ausência procura `metricas-dspd:o20`, chave que nada grava; passa com a seleção em localStorage. Procurar `metricas:o20:etapas-escondidas` no localStorage (ou afirmar que só a chave do tema existe)

## Verificação

- `TZ=UTC vitest run src/components/charts/graficos.test.tsx src/components/charts/graficos-composicao.test.tsx src/features/complementares/operacionais.test.tsx --maxWorkers=1` na worktree, head `ff6b6ff`: 3 arquivos, 103 de 103 verdes.
- Mutantes numa cópia por `git archive ff6b6ff` em pasta própria (`mktemp -d`), nos dois arquivos de teste de `charts`, 1 worker: M1 `useEtapasVisiveis.ts:30` sobreviveu; M2 `useEtapasVisiveis.ts:36` sobreviveu (redundante com M3); M3 `LegendaMarcavel.tsx:60` sobreviveu; M4 `LegendaMarcavel.tsx:38` (`disabled={false}`) morto; M5 `useEtapasVisiveis.ts:8` sobreviveu; M6 `AreaEmpilhada.tsx:192` (chave só `s.chave`) morto. Os sobreviventes são falta de teste de ramo, não defeito: o código faz o que a especificação pede.
- E2E (`o20-etapas.spec.ts`) e axe não rodados aqui: ficam com o QA.
- Suíte inteira não rerrodada; não há pipeline no MR.
- Mensagem do commit sem acentos ("da", "especificacao"); o squash do MR pode corrigir.

## Parecer

Aprovado em `ff6b6ff`. Sem bloqueante; A1 vai no texto do MR, A2 a A5 viram cartão depois do merge (ou entram no arquivo de testes do QA, se ainda estiver aberto).
