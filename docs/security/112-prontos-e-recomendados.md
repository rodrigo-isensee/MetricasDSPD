---
tipo: revisao-seguranca
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k479-pronto-versao-pacotes-front
commit: 0324b45a894edece97fa0af8bcbc6fd6c6e473c7
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-21
---

# Review de segurança: K-479 no front, checagem de pacotes defasados no pronto (pedido 112, E1.28)

Intervalo lido: `fa17a6a6..199cb587` no repositório do front (`package.json`, `scripts/checar-pacotes.mjs`, `scripts/checar-pacotes.test.mjs`).

## Gatilhos

Gatilhos: script novo na catraca do pronto (classe C), `package.json` da raiz.

## Sondas

- S1 · dependência @metricas-dspd/../../../../fora em web/package.json de raiz temporária, com fora/package.json version 1.0.0 fora dela; node scripts/checar-pacotes.mjs <raiz> · espera: nome rejeitado · obtido: instalado 1.0.0, rc=1

## Detalhe dos achados

**Conferido sem achado (evidência):**

- `scripts/checar-pacotes.mjs:5-7`: só importa `node:fs` (`existsSync`, `readFileSync`), `node:path` e `node:url`. Sem rede, sem `child_process`, sem `process.env`, sem escrita em disco. O `spawnSync` existe só no teste (`scripts/checar-pacotes.test.mjs:37`), com `process.execPath` e argumentos em lista, sem shell.
- `scripts/checar-pacotes.mjs:104`: a raiz padrão é a pasta acima do script, independente do diretório corrente; o argumento opcional só é usado pelo teste.
- `scripts/checar-pacotes.mjs:92-100`: a mensagem traz pasta, nome, faixa declarada e versão instalada; nenhum dado de `.env`, token ou `.npmrc`. A faixa declarada só aparece quando o pacote falta ou não atende; formas `link:`/`file:` devolvem `null` em `atende` e não são impressas quando instaladas.
- `scripts/checar-pacotes.mjs:13`: regex ancorada, sem quantificador aninhado; entrada de 200 mil caracteres avaliada em 2 ms (sem ReDoS). JSON malformado lança exceção e o pronto para (falha fechada).
- `package.json`: o diff só troca `format`/`format:check` (acrescenta `scripts`), acrescenta `test:pacotes` e prefixa o `pronto` com `node scripts/checar-pacotes.mjs &&`. Nenhuma dependência nova nem alteração em `devDependencies`, `pnpm-workspace.yaml` ou lockfile.
- Teste do script rodado localmente: `node --test scripts/checar-pacotes.test.mjs` = 18 pass, 0 fail. Suíte inteira e e2e não rodados (o brief pede; o front não tem CI, ver parecer 110 A4); este parecer não afirma CI verde.

**A1** · severidade baixa. Caminho: quem tem escrita no `package.json` versionado (autor de commit ou MR mesclado) põe um nome com `..` no escopo e faz o pronto ler o `package.json` de outra pasta da estação e imprimir só o `version` dele (S1: raiz temporária, `fora/package.json` fora dela, saída `instalado 1.0.0`). Ganho quase nulo: o mesmo autor já executa código arbitrário no pronto pelos scripts do próprio `package.json`, e o pnpm recusaria instalar esse nome. Fica como recomendado porque o brief exige "sem caminho fora do repositório pelo nome do pacote" e a propriedade hoje não vale. Correção mínima: em `conferir`, antes do `join` (`:79`), pular ou reportar como inválido o nome que não casar com `/^@metricas-dspd\/[a-z0-9][a-z0-9._-]*$/`, e um caso de teste com o nome de S1. Esforço P. Dono: `react-frontend` (autor do K-479 no front).

**Nota ao `tech-lead` (não é segurança):** `pastasDoWorkspace` (`:53-66`) trata cada entrada do `pnpm-workspace.yaml` como pasta literal; um padrão com glob (`packages/*`) é pulado em silêncio e o pacote nele não é conferido (rc=0). Hoje o arquivo só tem `web` e `e2e`, sem glob. Também: `test:pacotes` não entra no `pronto`.

## Revalidação em 0324b45a (volta E1.30, pedido 112 E1.31)

Delta lido: `git diff 199cb587 0324b45a` no repositório do front (`package.json`, `scripts/checar-pacotes.mjs`, `scripts/checar-pacotes.test.mjs`); nada mais mudou no meu domínio. O `commit:` do frontmatter passou de `199cb587` a `0324b45a`, o head revisado deste repositório (o `Revisar-sha:` do brief, `0278ca86`, é do repositório principal). O bloco `## Achados` saiu porque não resta achado aberto; a linha do A1 fica abaixo, com o estado. Já lido e não relido: o resto do script, conferido na rodada acima.

Achados anteriores e estado:

- A1 (recomendado, rodada 199cb587) · **resolvido**. Linha original: `scripts/checar-pacotes.mjs:79 · O nome do pacote entra no join sem validação: @metricas-dspd/../../../../x lê um package.json fora do repositório e imprime o campo version (S1).` Evidência: `scripts/checar-pacotes.mjs:10` define `NOME_VALIDO` igual à correção proposta; `:86-88` testa o nome antes do `join` de `:89` e lança erro, que `:115-121` converte em mensagem e rc=1 (falha fechada, em vez de pular calado). Teste: `scripts/checar-pacotes.test.mjs:78-90` ("sonda S1: nome com travessia de pasta para com mensagem e não lê fora da raiz").
- S1 de novo contra 0324b45a (mesma montagem da rodada acima) · espera: nome rejeitado · obtido: `checar-pacotes: nome de pacote invalido em <raiz>/web/package.json: @metricas-dspd/../../../../fora`, rc=1, sem ler `fora/package.json`.
- Variantes também rejeitadas com rc=1: `@metricas-dspd/..`, `@metricas-dspd/a/../../../fora`, `@metricas-dspd/a\..\..`, `@metricas-dspd/.a`, `@metricas-dspd/` e `@metricas-dspd/A`. Corpus legítimo: `@metricas-dspd/ui-kit.v2_x-y` com `^0.4.0`, instalado 0.4.0, passa (rc=0).

Conferido sem achado no delta:

- `scripts/checar-pacotes.mjs:63-69`: entrada do `pnpm-workspace.yaml` com `#` ou com `* ? ! [ ] { }` lança erro e o pronto para com rc=1 (sondado também `- "!web/x"`, negação). A mudança só acrescenta um caminho de parada; não abre leitura nova.
- `package.json`: só o `pronto` muda, prefixado por `pnpm run test:pacotes &&`; nenhuma dependência, `pnpm-workspace.yaml` ou lockfile alterados.
- Mensagens novas (`:66`, `:87`) ecoam a linha do workspace e o nome do pacote, que vêm de arquivos versionados; nenhum valor de `.env`, token ou `.npmrc`.
- Nada novo abre leitura fora da raiz. Pré-existente e fora do delta, sem caminho de ataque novo: uma entrada literal `../outra` no `pnpm-workspace.yaml` faz o script ler `../outra/package.json` e o `node_modules` dela (sondado: imprime pasta, nome e versão, rc=1). É o mesmo arquivo que o próprio pnpm segue, escrito pelo mesmo autor que já executa código no pronto, e o arquivo atual só tem `web` e `e2e`. Não é achado.
- `node --test scripts/checar-pacotes.test.mjs` em 0324b45a: 20 pass, 0 fail. Suíte inteira e e2e não rodados (o brief dispensa; o front não tem CI); este parecer não afirma CI verde.

Parecer mantido: aprovado, sem achado aberto.
