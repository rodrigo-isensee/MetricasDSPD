---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l2-pem-acelerato
commit: 9822af5dfb89c1fc3692ef0eed387ac6fc5a4c4d
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-18
---
# Code review: lote 2 do plano 110, PEM do Acelerato por conteúdo de variável (E2.13)

Diff lido: `git diff ab7c0dae..49967f0a` (8 arquivos, 2 commits: `bd5501af` feat e `49967f0a` lint do teste), contra a E2.6 do pedido (PEM do Acelerato por conteúdo de variável em `config.ts` e `tls.ts`, com testes de partida) e o lote 2 de `docs/devops/110-plano.md` (linhas 61 e 156).

## Ferramentas (citadas, não refeitas)
- Ainda não há pipeline no GitDev. Vale a medida do assistente no head `49967f0a` (fila363): eslint do server nos 7 arquivos alterados rc 0, `tsc --noEmit` rc 0, vitest 63/63; na fila360 o openssl estava presente e os casos `comCert` rodaram (nenhum pulado). Push com o pre-push, sem `--no-verify`.
- Nada rodado aqui (worktree sem `node_modules`, brief sem pnpm). O `pnpm run pronto` completo (cobertura de 100%) não está citado na medida: fica para o CI do PR.
- Tamanho (H1): 67 linhas de código (`git diff --numstat --no-renames`, fora testes): `config.ts` 32, `tls.ts` 24, as duas entradas 8, `index.ts` 2, `.env.example` 1. Abaixo de 150; um comportamento só.

## Conferência
- **Faz o que a etapa pede:** `ACELERATO_MYSQL_TLS_CERT_PEM` é aceita no lugar de `ACELERATO_MYSQL_TLS_CERT_FILE`; exatamente uma das duas (nenhuma ou as duas recusa, citando os dois nomes). A partida (`prepararTlsDaConfig`) confere a impressão do PEM contra `ACELERATO_MYSQL_TLS_SHA256` e recusa se diferir; a impressão segue como autoridade (ADR 0023 §3). O modo arquivo continua igual, pela mesma função.
- **Divergência do plano, a favor:** o plano (linha 61) previa o nome `ACELERATO_MYSQL_TLS_CERT` e gravar o conteúdo num arquivo temporário 600. A entrega usa `_CERT_PEM` (o mesmo nome que o lote 1 já pôs no `.env.example`) e passa o PEM em memória ao `ca` do driver: nenhum arquivo no disco, nada a limpar. Melhor que o plano; o texto do plano fica para o `devops-engineer` alinhar (A3).
- **Nunca o valor:** o `pemConteudo` só acrescenta a issue `PEM inválido` (sem o conteúdo) e os nomes vêm de `issue.path[0]`; o teste confere que o lixo não aparece em `message`, JSON nem `stack`. `catch` do `pemConteudo` não é vazio (vira issue). Limite de 16 KB no conteúdo.
- **`\n` literal:** `normalizarPemDeVariavel` troca `\n` escrito por quebra real e apara as pontas; caso coberto (painel de segredo de uma linha).
- **Chamadores:** as duas entradas (`coleta.ts`, `apoio-l9c.ts`) passam a `prepararTlsDaConfig`; nenhum outro uso de `config.tlsCertFile` em `server/src` (grep). Os scripts shell (`scripts/demo-dado-real.sh`, `scripts/consultas-leitura-098-099.sh`) seguem só com o arquivo, o que é coerente com o uso local deles.
- **Lista de faltantes (volta 1, E2.7):** sem nenhuma fonte, a coleta cita os dois nomes; `coleta-nomes-env.test.ts` confere o `_CERT_PEM` na saída.
- **Testes:** PEM só por conteúdo, `\n` literal, impressão diferente, modo arquivo, arquivo inexistente, PEM inválido, PEM vazio, nenhuma fonte, as duas fontes e `prepararTlsDaConfig` sem fonte. Ramos novos de `tls.ts` e de `config.ts` têm caso de falha, salvo a guarda de A2.
- **Regras invioláveis:** nada de métrica, pessoa nem mistura de fontes; credencial só no ambiente; o PEM é público (ADR 0023), então a variável não muda a classe do segredo. A parte de segurança é do `security-engineer` (E2.15).

## O que o CI deve conferir quando existir
- `eslint` e `tsc --noEmit` do server; vitest do server com cobertura de 100% (`pnpm run pronto`).
- **openssl presente na imagem do job, com falha se faltar:** os casos do PEM usam `it.skipIf(!temOpenssl())` (`acelerato-config-tls.test.ts:77`); sem openssl eles somem em silêncio e o CI fica verde sem testar o lote 2. O job deve afirmar `openssl version` antes da suíte, ou o teste deve falhar com `CI` definida e sem openssl.

## Detalhe dos achados
- **A1:** a ADR 0023 §3 diz que `_TLS_SHA256` e `_TLS_CERT_FILE` "são obrigatórias" e que a partida lê o PEM do arquivo; o código aceita o arquivo OU `_CERT_PEM` (`config.ts:41-42,72-75`). `praticas.md:91` (regra 7): doc de `server/` em `docs/architecture/` na mesma entrega, "sem a doc, o cartão não passa do code review". Sugestão: nota datada no §3 (exatamente uma fonte, `_CERT_PEM` para produção, impressão segue como autoridade), pelo `software-architect`.
- **A2:** nenhum teste junta um nome de certificado já reprovado pelo zod com `fontes !== 1` (por exemplo, `_CERT_PEM` inválido e `_CERT_FILE` presente); o mutante `if (true)` sobrevive e a `coluna` sairia com o nome repetido.
- **A3:** além do plano, citam só o arquivo: `docs/devops/105-implantacao-vm.md:68`, `docs/devops/runbook-coleta-diaria.md:31` e `docs/devops/061-coleta-diaria.md:41` (o lote 3 já mexe na 105). Dono: `devops-engineer`.

## Achados
- A1 (bloqueante) docs/architecture/adr/0023-acelerato-pela-tabela-mysql.md:37 · ADR diz que `_TLS_CERT_FILE` é obrigatória; o código aceita o arquivo ou `_CERT_PEM`. Regra 7 de `praticas.md:91` exige a doc na entrega; nota datada no §3.
- A2 (recomendado) server/src/modulos/acelerato/config.ts:74 · Guarda `!nomes.includes(n)` sem caso de falha; mutante `if (true)` sobrevive. Caso: PEM inválido com as duas fontes, `coluna` sem repetição.
- A3 (recomendado) docs/devops/110-plano.md:61 · Plano diz `ACELERATO_MYSQL_TLS_CERT` e arquivo temporário 600; a entrega é `_CERT_PEM` em memória (melhor). Alinhar o plano e as docs de devops que só citam o arquivo.
- A4 (recomendado) server/tests/acelerato-config-tls.test.ts:77 · Casos do PEM pulam sem openssl (`it.skipIf`); o CI deve exigir openssl ou falhar, senão fica verde sem testar o lote.

## Pendências fora deste lote
- `PG_CA_CERT` em `server/src/plataforma/db/pool.ts` (lote 2 do plano, "se escolhido") depende da decisão do lote 0 (CA do banco por conteúdo ou na imagem); não faz parte da E2.6.

## Revalidação
Na volta, só A1 precisa de commit (doc); A2 a A4 podem ir junto ou virar cartão. Revalido pelo `forge-check parecer delta docs/reviews/110-l2-pem-acelerato.md`, sem reler o diff do código.

## Delta (E2.18, 2026-11-18)
- `forge-check parecer delta docs/reviews/110-l2-pem-acelerato.md` lido: intervalo `49967f0a..49967f0a`, "nenhum arquivo do domínio mudou". O código e os testes aprovados na leitura acima são os mesmos.
- Lido só o diff sem commit sobre `49967f0a` (`git diff`, 4 arquivos, 7 inserções e 3 remoções, só documentação): ADR 0023 §3, `docs/devops/105-implantacao-vm.md`, `061-coleta-diaria.md` e `runbook-coleta-diaria.md`.
- **A1 fechado:** a nota datada no §3 da ADR 0023 diz exatamente uma fonte (`_CERT_FILE` em desenvolvimento local ou `_CERT_PEM` em produção), `\n` escrito vira quebra, teto de 16 KB (confere com `config.ts:25`), PEM em memória direto ao `ca`, nenhuma ou as duas recusam citando os dois nomes e nunca o valor, `_TLS_SHA256` obrigatória e autoridade, e manda ler "a fonte escolhida" onde o texto antigo diz que `_CERT_FILE` é obrigatória. Bate com o código lido no review.
- **A3 fechado na parte desta branch:** 105 (tabela com as duas variáveis como "uma das duas" e nota abaixo), 061 (lista de variáveis) e runbook (item 1, com o item 2 dispensado quando se usa `_CERT_PEM`) agora citam as duas fontes, com a mesma regra da ADR. O texto de `docs/devops/110-plano.md:61` mora no repositório principal e o Jarvis o alinha à parte (brief); não conta contra o lote.
- A2 e A4 seguem abertos como recomendados (caso de falha da guarda `config.ts:74`; openssl exigido no CI); não bloqueiam e podem virar cartão.
- `forge-check docs` sai com falha por achados que já existiam em `49967f0a`, fora deste diff: o bloco `## Achados` de `docs/devops/061-coleta-diaria.md:131` (texto antigo, a nota nova está na linha 41) e a sonda S4 de `docs/security/107-runs-on-proprio.md` (veio do 107). Nada aponta este parecer nem as linhas novas; é a classe do K-420, não do lote.
- **Validade:** o aprovado vale para `49967f0a` mais exatamente esse diff de documentação. O `commit:` fica `49967f0a` até o assistente commitar; o commit que entrar deve conter só esses 4 arquivos e os pareceres, e o `forge-check pr` aponta se algo além disso mudar.

## Delta (E2.116, 2026-11-18)
- `forge-check parecer delta docs/reviews/110-l2-pem-acelerato.md` lido: intervalo `49967f0a..9822af5d`, no domínio `.env.example`, ADR 0023, `105-implantacao-vm.md`, `runbook-coleta-diaria.md` e `acelerato-config-tls.test.ts`. As quatro docs são o commit de docs já aprovado no delta E2.18 (`ac9223a9`) mais o que veio da `develop` no merge; o ferramental mostra trechos da base em `.env.example` e na 105 porque a `develop` mexeu nos mesmos arquivos.
- **Merge `5b266461` não desfez o lote 2:** o patch `7d7a5981..5b266461` (develop → merge) tem as mesmas linhas `+`/`-` do patch do lote `ab7c0dae..ac9223a9`, fora `.env.example`, cuja única linha do lote (`# ACELERATO_MYSQL_TLS_CERT_PEM=`) já está na `develop` (linha 53 em `7d7a5981` e em `9822af5d`). 14 arquivos contra 15, a diferença é só esse. Nenhum arquivo fora do lote no patch.
- **Commit `9822af5d` (7 linhas, só teste):** `acelerato-config-tls.test.ts:134-139`, `_CERT_FILE` do `ENV_OK` mais `_CERT_PEM` inválido. O zod já põe `_CERT_PEM` em `nomes`; com `fontes === 2` o laço de `config.ts:74` acrescenta só `_CERT_FILE` e pula `_CERT_PEM` (o else implícito). `coluna` esperada exata, `ACELERATO_MYSQL_TLS_CERT_PEM,ACELERATO_MYSQL_TLS_CERT_FILE`: o mutante `if (true)` dá `_PEM,_FILE,_PEM` e morre (conta feita na leitura, sem rodar). O lixo não aparece em `message` nem no JSON do erro.
- **Não é frágil nem depende de openssl:** é `it`, não `comCert` (`it.skipIf(!temOpenssl())`); não usa `cert`; o PEM inválido falha em `new X509Certificate` do Node (`tls.ts:20`), sem openssl. A ordem da `coluna` é determinística (issues do zod, depois o laço), sem hora nem ordem de execução.
- **A2 fechado.** A4 segue recomendado (openssl exigido no CI), fora deste delta.
- Ferramentas: vale a medida do autor no head `9822af5d` (cobertura do server 100% em tudo, 2666 testes, rc 0); nada rodado aqui (brief sem pnpm). A suíte fica para o CI do PR.

## Parecer
Aprovado: o único bloqueante (A1) foi fechado pela nota datada na ADR 0023 §3, e as docs de devops desta branch ficaram coerentes com ela. No delta E2.116, o merge da `develop` preserva o lote 2 e o teste novo fecha A2; vale para `9822af5d`.
