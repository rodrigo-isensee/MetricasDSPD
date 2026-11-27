---
tipo: review
contrato: 1
pedido: 116-setor-no-acelerato
branch: feature/116-b1-setor-equipe
commit: a9c504538b5f19a336acd9e3a762fb275159cc53
parecer: reprovado
revisor: tech-lead
data: 2026-11-26
---

# Code review do B1 do pedido 116 (lista `setor_equipe`), rodada 1

Escopo: `git diff ec5090c5..a9c50453` (1 commit, 4 arquivos). Especificação: lote B1 de `docs/architecture/116-setor-no-acelerato.md` (repositório da fábrica) e as decisões do dono P-116-1 = 4a e P-116-2.

## Parecer
**Reprovado só pelo A1**: o changelog diz que a lista não tem conteúdo, e ela tem os 14 pares. O código está certo. A correção é uma linha de texto, sem nova rodada de leitura do código: na volta, leio só o delta.

## O que foi conferido e está certo
- **Conteúdo P-116-2:** os 14 pares conferem um a um com a decisão (8 Sistemas Corporativos, 3 Escritório de Processos e Projetos, 3 Sistemas de Vendas e Operações). As 6 equipes sem setor (8, 103, 129, 6, 318, 27) ficam fora. As 20 equipes da lista `equipe` seguem iguais. Os testes do E2.2 travam isso.
- **Lista fechada P-116-1 = 4a:** `SETORES_SUSTENTACAO` (`dominio-acelerato.ts:53`) guarda os 6 nomes do lado do Acelerato. O diff não lê `dspd_bm` nem o `businessmap-dominio.json`: importa de `setor.ts` só a função pura `rotuloDeSetorSeguro`, sem dado do BusinessMap.
- **Validação cruzada sem eco:** sonda com rótulo inventado, com sobrenome, com e-mail e com código repetido. Todos são recusados com `o arquivo de domínio do Acelerato é inválido (dominios.setor_equipe)`, e a mensagem não traz o valor. Código repetido cai na regra que já existia (`:86`).
- **Hashes da coleta:** `hashesDasListas` filtra por uma lista fixa de campos (`controle.ts:53-56`) e `setor_equipe` não está nela. O teste compara o arquivo real com e sem a lista, e o mutante que põe `setor_equipe` no vocabulário quebra 2 testes.
- **Banco:** `ref_dominio` não tem CHECK sobre `campo` (migrações 0007 e 0009). Não precisa de migração.
- **Teto (H1):** 19 linhas de produção no `.ts` e 16 no JSON, contra o teto de 60 do lote. Um comportamento só.
- **Commit:** só um, Conventional Commits em português.

## Verificação
- `vitest run tests/dominio-acelerato --maxWorkers=1` na worktree: 74 passaram e 11 foram pulados (os `.pg`, sem `PG_TESTE_URL`).
- `tsc --noEmit -p server/tsconfig.json`: rc 0. `eslint` nos 2 arquivos `.ts` do diff: sem saída.
- Mutantes, rodados numa cópia própria (`src`, `tests` e `docs/architecture/fontes`):
  - M1, guarda de equipe em `:96` desligada: morto.
  - M2, `SETORES_SUSTENTACAO.includes` removido em `:97`: morto.
  - M4, `setor_equipe` fora de `CAMPOS_DE_CHAVE`: morto.
  - M5, `Plataformas` fora da lista fechada: morto.
  - Hash, `setor_equipe` no vocabulário: morto.
  - M3, `rotuloDeSetorSeguro` removido em `:97`: **vivo**. É o A2.
- ci: pendente. `glab ci list --ref feature/116-b1-setor-equipe` responde "No pipelines available": o pipeline roda no MR, que ainda não existe. O aprovado da volta precisa do CI verde no MR.

## Achados
- A1 (bloqueante) changelog.d/feature-116-setor-equipe-ac.md:3 · "A lista ainda não tem conteúdo (setor de cada equipe é do dono)" é falso no head: o JSON traz os 14 pares da P-116-2. Troque por "Conteúdo pela decisão do dono P-116-2: 14 equipes com setor, 6 sem setor".
- A2 (recomendado) server/src/modulos/referencia/dominio-acelerato.ts:97 · `|| !rotuloDeSetorSeguro(item.rotulo)` nunca decide: a lista fechada já recusa tudo o que essa função recusaria, e o mutante M3 sobrevive. Remova a chamada e o import, ou comente por que fica como defesa.
- A3 (recomendado) server/src/modulos/referencia/dominio-acelerato.ts:53 · os 6 nomes estão copiados à mão de `setor.ts:24-31` (`SETORES_FECHADOS`) e nenhum teste compara as duas listas. Se uma mudar sozinha, os setores do Acelerato e do BusinessMap passam a divergir em silêncio. Sugestão: um teste que compare os rótulos.
