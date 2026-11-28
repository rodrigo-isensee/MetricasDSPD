---
tipo: review
contrato: 1
pedido: 120-zerar-backlog
branch: fix/120-k671-k738-filtro-equipe
commit: 6cc2605be218a1cc8b56ff34e44b50b360389b46
parecer: aprovado
revisor: tech-lead
data: 2026-11-28
---

# Code review: W6-8, revalidação após a volta, K-671 e K-738 (E1.86)

**Veredito: aprovado.** A1, A2 e A3 de `docs/reviews/120-w6-8.md` estão fechados no head 6cc2605be.

Escopo: só o commit 6cc2605be (delta lido com `forge-check parecer delta docs/reviews/120-w6-8.md`, intervalo 3719ffecd..f7591e544). São 5 caminhos no domínio: os dois nomes do fragmento de changelog (renomeado), `businessmap.test.ts`, `propsCartao.ts` e `setor-aplicaveis.test.ts`. O commit f7591e544 que vem depois só traz o parecer do QA (`docs/qa/120-w6-8-reval.md`), que fica fora do meu domínio.

## Achados anteriores
- A1 (bloqueante): **fechado.** Em `web/src/features/painel/setor-aplicaveis.test.ts`, EI_FL2 saiu do teste "atua" e entrou no teste "não atua", junto com T7 e T9 (linhas 26-29). O título do teste diz "frente e projeto (T7, T9, EI_FL2, FL3)". O comentário de `propsCartao.ts:16` cita frente e projeto. O arquivo está verde: 5 testes.
- A2 (recomendado): **fechado.** O teste "EI-FL1 segue recortado por equipe" (`businessmap.test.ts:580`) dá 55 cards sem filtro e 25 com `equipe: ['fluig']`. Numa cópia do pacote, o mutante `semEquipe: true` em `ei.ts:76` deixa esse teste vermelho (S1). O par `semSetor` em `ei.ts:77` continua sem teste próprio no FL1. Essa linha não está no delta e o achado A2 pedia "equipe ou setor", então isso não vira achado aqui.
- A3 (recomendado): **fechado.** O fragmento agora se chama `changelog.d/fix-120-k671-k738-filtro-equipe.md`, o nome da branch. O conteúdo não mudou (rename de 100%).

## Ferramentas e testes (só teste leve, com carga abaixo de 12 e pelo menos 4 GB livres)
- `npx vitest run src/features/painel/setor-aplicaveis.test.ts` (web): 1 arquivo, 5 verdes.
- `npx vitest run src/businessmap/businessmap.test.ts` (packages/metricas): 1 arquivo, 24 verdes.
- `npx tsc --noEmit -p tsconfig.json` (packages/metricas): rc=0.
- `npx tsc --noEmit -p tsconfig.app.json` e `-p tsconfig.test.json` (web): rc=0 nos dois.
- `npx eslint` nos 3 arquivos `.ts` do delta: rc=0. `npx prettier --check` nesses 3 arquivos e no fragmento: "All matched files use Prettier code style!".
- **CI:** `glab ci list --ref fix/120-k671-k738-filtro-equipe` responde "No pipelines available on protheus/metricas-dspd". Valem os comandos locais acima, e o CI do MR é conferido no merge.

## Sondas
- S1 · mutante `ei.ts:76` `semEquipe: true` numa cópia do pacote contra `businessmap.test.ts` · espera: vermelho · obtido: `× EI-FL1 segue recortado por equipe`, 1 falha e 23 verdes (sem o mutante: 24 verdes)
