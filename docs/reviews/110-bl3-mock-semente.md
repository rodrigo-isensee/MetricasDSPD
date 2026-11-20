---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-bl3-mock-semente
commit: 029e780fe3f2fa78f54b99a259ed223840a4fa94
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Review do lote 3: semente do mock e `registroProblema` fora (E2.363)

Objeto: `git diff origin/develop...HEAD` na worktree `~/MetricasDSPD-wt/bl3-mock-semente`, base `35f819b8` (a develop, já mesclada em `0b68d224`), head `b68e21e3`. São três commits: `97ec71d0` (semente e `registroProblema`), o merge da develop e `b68e21e3` (teste do vínculo). Leitura sem pnpm, sem rodar teste e sem commit. A suíte fica para o CI do PR.

## Parecer
**Aprovado** em `029e780f`. Os seis achados abaixo estão resolvidos (seção "Delta da volta"). Histórico: **reprovado** em `b68e21e3`. O código do lote está certo. Ficaram dois hashes antigos fora de `packages/`, e os dois deixam o CI vermelho (A1 e A2). Para a 0.4.0: o lote pode entrar **antes** da Visão geral, como item 2 da seção 1 de `docs/engineering/110-versao-0-4-0.md` (worktree `visao-geral-real`), depois de corrigir A1 e A2 e de ter os portões aprovados. Pela seção 1 do mesmo plano, se os portões não fecharem a tempo, o lote vai para a 0.5.0 e a Visão geral não espera por ele.

## Achados
- A1 (bloqueante) web/src/data/mock/nucleoMock.paridade.test.ts:183 · o web importa `@metricas-dspd/mock` por `workspace:*` e ainda espera `c2340ec0` na base (l.183 e l.191) e `82329bc3` na extensão (l.185). O `mock.test.ts` da branch fixa `f7a52f35` e o `extensaoTambem.test.ts` fixa `fac7c94b`. O `pnpm test` do CI falha. Regravar com o motivo K-298.
- A2 (bloqueante) docs/qa/evidencias/hash-base-fase-a.json:5 · o `e2e run gate` (ci.yml:192, homolog.yml:87) compara `hashBase` `c2340ec0`, `hashBusinessMap` e `cards` 5792 com a base nova pelo `hash-base-mock.mjs --comparar` e sai 1. Regravar a referência e anotar no `.nota.md`.
- A3 (recomendado) e2e/tests/resumo-equipe.spec.ts:94 · o comentário ainda diz "a menor equipe do mock tem 27 itens". O `test.skip` (l.95) continua: se a semente voltar a ter 20 itens ou mais, o CA-6 é pulado sem falhar. Com a equipe pequena na semente, o skip vira asserção. Fica com o front, se for outro item.
- A4 (recomendado) packages/mock/src/businessmap/equipePequena.ts:16 · nenhum teste unitário prova a regra nova: menos de 20 por tipo na janela de 12 semanas para Marketing e Vendas, cascata de subtarefa e bug filho, e as outras equipes iguais. Hoje só os hashes cobrem isso, e hash regravado não diz o que mudou.
- A5 (recomendado) docs/architecture/features/metricas-complementares.md:64 · a documentação da feature ainda descreve `registroProblema` na `ExtensaoAC` (l.64) e o sorteio de ~30% (l.69). Tirar das duas linhas, como no código.
- A6 (recomendado) e2e/tests-api/tatico-011-lote2.spec.ts:11 · o comentário cita o hash da extensão `82329bc3`, que passou a `fac7c94b`. Conferir se "erp-protheus não tem projeto" continua valendo e atualizar o hash.

## O que foi conferido e está certo
- **Semente da equipe pequena.** `reduzirEquipePequena` é pós-processamento puro e não consome o PRNG. Ela roda depois do `aplicarTambemFase1` e antes da ordenação das transições. Só a 1ª de cada 3 stories de `Marketing e Vendas` fica, na ordem do array, sem sorteio. A cascata por `card_pai` e `origem_bug` repete até ficar estável, e transições e bloqueios dos cards que saem vão junto. Frente e projeto ficam. As fichas são de projeto (`gerador.ts:741`) e não são afetadas. As outras equipes saem como antes porque não há sorteio depois do corte. Os hashes derivados mudam porque leem a base inteira.
- **`registroProblema` fora.** O campo saiu da `ExtensaoAC`, do `EXTENSAO_AC_VAZIA`, do mock (sorteio e stream `complementares:problema`) e do `extrasAC` do servidor, com o teste ajustado. `grep` no código não acha leitor. O `bernoulli` continua usado em `complementares.ts` (l.31 e l.90), então o import não ficou morto. O CHANGELOG.md:33 é histórico e fica como está.
- **Versão.** Nenhum `package.json` mudou, como pede a seção 2 do plano da 0.4.0.
- **Teste do vínculo para o próprio card.** O descarte já existe (`extensaoTambemFase2.ts:187`). O teste novo percorre 12 sementes com escala 0,2 e quebra se a guarda sair. Teste de comportamento, não de texto.
- **Changelog.** `changelog.d/fix-110-bl3-mock-semente.md` com os dois itens, em `### Alterado`.
- **Regras invioláveis.** O mock continua fictício e nada mistura BusinessMap com Acelerato. A regra de menos de 20 itens passa a ter um caso na semente, sem cálculo próprio.

## Delta da volta (E2.364 para E2.365)
Li só a saída de `forge-check parecer delta docs/reviews/110-bl3-mock-semente.md`. Intervalo `b68e21e3..029e780f`. No domínio: `metricas-complementares.md`, `tatico-011-lote2.spec.ts`, `resumo-equipe.spec.ts`, `equipePequena.test.ts` e `nucleoMock.paridade.test.ts`, mais `docs/qa/evidencias/hash-base-fase-a.*` para o A2. `43be8896..029e780f` traz o mesmo código, porque só o commit do parecer fica entre os dois. É um commit só, `029e780f`, e nenhum arquivo de produção mudou.
- A1 resolvido. O `nucleoMock.paridade.test.ts` espera `f7a52f35` na base (l.184 e l.192) e `fac7c94b` na extensão (l.186), com linha de motivo K-298 (l.181). O Acelerato segue em `797abc95`.
- A2 resolvido. O `hash-base-fase-a.json` foi regravado com `hashBase` `f7a52f35`, `hashBusinessMap` `3cd376da` e `cards` 5029, com o Acelerato intacto. O `.nota.md` ganhou a tabela e o motivo. O `geracaoMs` é só informativo.
- A3 resolvido. O `test.skip` virou `expect(achouPoucos, ...).toBe(true)`, e o comentário foi atualizado. O CA-6 falha se a semente perder a equipe pequena.
- A4 resolvido. O `equipePequena.test.ts` prova cinco coisas: fica 1 de cada 3 na ordem; a cascata de `card_pai` e `origem_bug` vai até a profundidade 2, com transições e bloqueios; frente, projeto e as outras equipes ficam intactos; sem a equipe, nada muda; na semente real, a equipe pequena tem menos de 20 por tipo na janela e as outras têm 20 ou mais. A janela do teste conta dias corridos (12 x 7), não dias úteis. Isso basta para provar o corte.
- A5 resolvido. O `registroProblema` saiu da interface e do texto do sorteio. A l.70 ainda cita o hash antigo `924448d4`, mas é anterior ao lote e fica fora do delta.
- A6 resolvido. O comentário passou a citar `fac7c94b`. Se `erp-protheus` e `plataforma-5g` continuam como o comentário descreve, quem prova é o próprio spec no e2e do CI.

A suíte e o e2e ficam para o CI do PR. Este parecer só libera o merge com o CI do head todo verde.

## Ferramentas
Sem `pnpm run pronto`, lint nem suíte aqui (brief). O autor relatou mock 265 e metricas 1524 com rc 0 (histórico do pedido, 08:32). O pacote `web` e o `e2e gate` não aparecem nessa prova, e é aí que estão A1 e A2.
