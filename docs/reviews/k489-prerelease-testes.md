---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k489-prerelease-testes
commit: 3124dba8a6696173c76570e5b5fa20d084279c82
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-489 do front, ordem de pré-release no checar-pacotes (E1.53)

Intervalo `17b3aa28..3124dba8` do repositório do front (1 commit, `3124dba` `test(pronto): ordem de pré-release no checar-pacotes (K-489)`, 1 arquivo, +5 −0). Lido com `git diff`. O `Revisar-sha` do brief (`33037c51`) é do repositório do Jarvis e não existe no front; o `commit` acima é o head revisado da branch do front.

Ferramentas: o front não tem CI com jobs, então não há CI de head para citar; pronto inteiro e e2e não rodados (restrição do brief). Rodado aqui: `node --test scripts/checar-pacotes.test.mjs`, 50 de 50 verdes. Tamanho: 0 linha de código fora testes (`scripts/checar-pacotes.mjs` sem diff); dentro do teto H1.

## O que conferi

- **Escopo.** Só a tabela de `atende` em `scripts/checar-pacotes.test.mjs:144-148` ganhou 4 casos e um comentário; o comparador não mudou. Nada afrouxa: nenhum caso antigo foi alterado ou removido.
- **Esperados contra o semver.** `semver.satisfies` (semver 6.3.2, do `node_modules` de outra worktree do front, fora desta): `1.0.0-alpha` com `^1.0.0-1` true; `1.0.0-1` com `^1.0.0-alpha` false; `1.0.0-rc` com `^1.0.0-rc.1` false; `1.0.0-rc.1` com `^1.0.0-rc` true. Os quatro batem com a tabela.
- **Os casos pegam o defeito que nomeiam.** Mutantes em cópia fora da worktree, contra `compararPre` em `scripts/checar-pacotes.mjs`:
  - M1, `:43` com a ordem numérico/alfanumérico invertida (`nx ? 1 : -1`): 2 falhas, exatamente os casos `alpha`/`1`. Com a tabela da base (`17b3aa28`), 46 de 46 verdes: o mutante sobrevivia antes do K-489.
  - M2, `:37` com "menos campos" vencendo (`return 1`): 1 falha, o caso `1.0.0-rc` com `^1.0.0-rc.1`. Com a tabela da base, 46 de 46 verdes: também sobrevivia.
- **Legibilidade.** O comentário diz a regra e a fonte do esperado; os casos seguem o formato da tabela; determinísticos.
