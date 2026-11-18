# 110 - `ref-sync-sle` na rotina semanal das referências? (E2.60)

Pedido 110-ship-to-production, quarta pendência da ficha (`docs/devops/110-ficha-perguntas.md:24`, `docs/devops/110-crons-coleta.md:95`). Leitura só de código e docs; nada executado, nenhum `.env` lido. O checkout principal (`docs/jarvis-2026-10-23`) não tem o script em `server/src/entradas/`; o código foi lido na worktree `~/MetricasDSPD-wt/110-k420` (base `develop` do pedido 110). Os caminhos abaixo são relativos à raiz do repositório.

## O que o script faz

- `server/src/entradas/ref-sync-sle.ts:13-16`: não aceita argumento; `:22` lê o arquivo; `:24` chama `sincronizarSleBm` com o papel `dspd_ref` (`PG_REF_URL`, `:23`).
- `server/src/modulos/referencia/sle-businessmap.ts:113-149`: numa transação, lê as vigentes de `dspd_bm.ref_sle` (equipe `*`, P85), planeja e grava só INSERT e `UPDATE (vigente_ate)`; quando insere, registra a versão de critério T2.6 (`ref_versao_criterio`, métricas T2 e O3, `:22`, `:132-145`), uma vez por hash do arquivo.

## De onde vem o dado

Só do arquivo versionado `docs/architecture/fontes/businessmap-sle.json` (`sle-businessmap.ts:18`, `:76`), que vai na imagem (`server/Dockerfile:18`). Não chama o BusinessMap nem outra fonte externa. Os quatro prazos atuais foram aprovados pelo dono em 2026-11-17 (`businessmap-sle.json:9-12`).

## Muda com frequência?

Não. Muda só quando o dono aprova um prazo novo e alguém faz commit no JSON (`businessmap-sle.json:3`, "Só entra linha que o dono aprovou"). Ou seja, muda só com release nova da imagem. Entre duas releases o arquivo não muda, e uma execução semanal leria sempre o mesmo conteúdo.

## Efeito de não rodar

- O leitor do painel é `lerSle` (`server/src/modulos/metricas/repositorio.ts:174-178`, `vigente_ate IS NULL`, P85). Se o script não roda depois de uma release que muda o JSON, o T2 continua com o prazo anterior, ou mostra "não definido" se a base ainda não tem prazo, e a marca de critério no gráfico não aparece.
- A data não fica errada quando a execução atrasa: `vigente_de` vem do `aprovado_em` do arquivo, não do dia em que o script roda (`sle-businessmap.ts:102`). O atraso só adia o momento em que o prazo aparece no painel.

## Idempotência

Sim (`sle-businessmap.ts:91-105`). Se o prazo é igual ao vigente, nada é gravado (`:95`). Um prazo diferente só entra com `aprovado_em` posterior à última vigência (`:98-100`), e um `aprovado_em` futuro é recusado (`:96`). Repetir no mesmo dia ou toda semana não grava nada e não muda a versão (`:132-135`).

## O que já existe

Os K-409 (pedido 105, QA aprovado em `docs/pedidos/105-melhorias-15-11.md:2200`) já resolveram o caso na VM: o script é o passo 4 do `vm:preparar` (`server/src/plataforma/db/vm-preparar.ts:18`), depois do `bm:ref-sync` e antes do `ac:ref-sync`. O roteiro registra a decisão "na subida da VM, não no timer", com o motivo: "o arquivo só muda com uma release nova, e toda release sobe pelo `vm:preparar`" (`docs/devops/105-implantacao-vm.md:100`, `:107`). O `docs/devops/110-crons-coleta.md:95` ("roda à mão") está **desatualizado** em relação a isso.

## Recomendação

**Não entra na rotina semanal. O script roda uma vez por release, no preparo da versão.**

- Na VM, nada muda: o passo 4 do `vm:preparar` continua.
- No Kubernetes, o plano 110 separa o `vm-preparar` em `migrar` + "preparo" de execução única por versão (`docs/devops/110-plano.md:75-76`, `docs/devops/110-ficha-implantacao.txt:53`). O `bm:ref-sync-sle` vai para esse preparo, na mesma ordem: depois do `bm:ref-sync`, antes do `ac:ref-sync`. Ele não entra no CronJob de domingo 05:00 (`110-ficha-implantacao.txt:24`).
- Motivo: o dado só muda com a imagem. O cron semanal não traria dado novo e só criaria uma janela de até 7 dias entre a release e o prazo aparecer no painel. Como o script não precisa de credencial de fonte nem de rede externa, ele cabe no preparo sem ampliar privilégio.
- Isso não afrouxa regra nenhuma: o histórico continua só com INSERT e vigência, e nenhuma regra de `docs/regras/` muda. Também não decide regra de negócio, porque o prazo continua sendo o que o dono aprovou no arquivo.
- Ressalva: o encaixe no Kubernetes depende do lote 3 (separar o `vm-preparar`). Enquanto o deploy usar o `vm-preparar` inteiro como `migrate`, o passo já roda.
- Critério de reversão (fato observável): se o prazo puder mudar sem release, por exemplo vindo de tabela ou de tela em vez do JSON da imagem, ou se uma release subir sem o passo de preparo e o T2 ficar com prazo antigo, o script passa a rodar no cron semanal das referências.

## Ações decorrentes (de outros donos)

- `devops-engineer` (K-423): corrigir `docs/devops/110-crons-coleta.md:95` e o item 4 de `110-ficha-perguntas.md` para "roda no preparo por versão (`vm:preparar` passo 4); não é cron".
- `node-backend` (lote 3): manter o `bm:ref-sync-sle` no comando de preparo quando o `vm-preparar` for separado. Se nascer o `ref-sync-tudo.ts`, ele fica fora do agregador semanal.
