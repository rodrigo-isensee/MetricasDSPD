---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: fix/118-guarda-projetor
commit: a921abce1123e22c13c64d7d8b83cab55ce540a3
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Review: 118-varredura-de-sentido, guarda do projetor (E6.374)

**Rodada 1. Veredito: aprovado em `a921abce1`.** O diff `a97fb45d7...a921abce1` é um commit com um arquivo (`server/tests/projetor-businessmap.test.ts`, +3 −1). A branch contém a develop atual (`a97fb45d7`, conferido por `git ls-remote origin develop`). Nenhum achado bloqueia. Há um recomendado (A1), que vira cartão depois do merge.

## O que foi lido
- `server/tests/projetor-businessmap.test.ts:232-234`: a guarda estrutural do normalizador agora tira das linhas de import só a que traz o caminho exato `'../../plataforma/produto-agregado.js'` e mantém a proibição de `http|usuarios|plataforma` nas demais. O motivo está num comentário com o K-791 e a ADR 0013 §9. A exceção é mínima e tem nome: um módulo, comparado pelo caminho entre aspas e com a extensão, então um vizinho com prefixo parecido (`produto-agregado-x.js`) não passa.
- `server/src/plataforma/produto-agregado.ts`: 4 linhas, duas constantes, nenhum import. A exceção não abre caminho para infraestrutura. A intenção da guarda continua valendo: o projetor e o normalizador não dependem de HTTP, de `/users` nem de outro módulo de plataforma.
- A guarda do `projetor.ts` (linha 229) não muda.

## Verificações
- vitest `tests/projetor-businessmap.test.ts` (pasta `server/`): 1 arquivo, 27 testes, todos passaram.
- Mutação à mão: inseri `import { montarEsquemas } from '../../plataforma/db/esquemas.js';` depois da linha 8 do `normalizador.ts`. A guarda caiu: `1 failed | 26 passed`, com `AssertionError: expected 'import {\nimport { derivarMarcos, dir…' not to match /http|usuarios|plataforma/`. Restaurei o arquivo por cópia, e o `git diff` ficou vazio.
- eslint do arquivo pela config do `server/`: sem erro. O prettier da raiz não cobre `server/` (o `format:check` lista `web packages tools e2e`), então não se aplica.
- ci: não há pipeline no GitLab para `fix/118-guarda-projetor` (`glab ci list --ref` responde "No pipelines available"). O portão vale pelo vitest do arquivo, como o brief pede.

## Achados
- A1 (recomendado) server/tests/projetor-businessmap.test.ts:228 · `importa` só lê as linhas que começam com `import `: a continuação de import em várias linhas e o `export ... from` (normalizador.ts:54 reexporta de plataforma) escapam da guarda. A falha já existia; cobrir `from '...'` em qualquer linha fecharia a brecha.
