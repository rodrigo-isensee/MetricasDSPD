---
tipo: review
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-k660-textos-sust
commit: ee0acd6a5e55a0008cfce4a5ff91f7491c1ff4e6
parecer: reprovado
revisor: forge:tech-lead
data: 2026-11-26
---
# Review: 115-bateria-de-testes-paineis, E2.8 (textos da Sustentação, K-660, DEF-4 a DEF-9)

Objeto: commit `ee0acd6a` do front (worktree `/home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-sust`, base develop `6b3e8965`), 12 arquivos, +43/-31. Lido contra `docs/qa/115-sustentacao.md` (DEF-4 a DEF-9) e a biblioteca do back na develop `e2216dd47` (`/home/rodrigoisensee/MetricasDSPD-wt/qa-115-back`): `acelerato/totalizadores.ts`, `indice.ts`, `s1.ts`, `s6.ts`, `s7.ts`, `comum.ts`.

## Achados
- A1 (bloqueante) web/src/features/sustentacao/notas.ts:9 · "qualquer pendência" é falso: `pausaOSla` (totalizadores.ts:85-95) só desconta Pendente, validação e as esperas decididas; Aguardando Equipe Interna, Aprovação, Data Acordada, RDM e Teste seguem no relógio (ei-sust.test.ts:175-183). Trocar por "nas pendências".
- A2 (bloqueante) web/src/features/sustentacao/components/CartaoS1.tsx:200 · O ramo novo do zero, que é o texto da base real, não tem teste, e nenhum teste ancora os textos novos: a nota S7 x S6 (CartaoS7.tsx:124), o singular de S3 e S7, a pergunta do S7 e a frase do CartaoMotivos. Um grep em web/src e e2e não acha nenhum teste que cite esses textos.
- A3 (recomendado) web/src/features/sustentacao/components/CartaoS1.tsx:201 · O ramo do zero afirma a causa ("o Acelerato hoje não informa essa marca"). Quando a marca vier e der zero, a frase fica falsa. A causa está em `notas` da API (`excecao-sla-sem-fonte`): condicionar a ela.
- A4 (recomendado) web/src/features/sustentacao/formatar.ts:10 · `h === 1` compara antes do arredondamento: 0,999 vira "1 h úteis". Comparar o valor arredondado a 2 casas, como `fmtPrazo` faz (formatar.ts:26-27).
- A5 (recomendado) web/src/features/complementares/sustentacao.tsx:382 · O S12 e as notas complementares (notas.ts:229,234) seguem com o jargão "abertos no sistema depois do atendimento", e também o texto da API `TEXTO_NOTA_SUSTENTACAO['excecao-sla-sem-fonte']` (contratos origem.ts:277), que o S2 mostra. A tela fica com duas redações. Vira cartão no back e no front.

## Parecer
**Reprovado**, por A1 (texto que contradiz o cálculo, mesma classe do DEF-4) e A2 (texto novo sem teste que o segure). Os dois são correções pequenas, sem número novo.

O que confere:
- **Nenhum número muda:** o diff só mexe em strings, `plural()` e um ternário de apresentação. Não há cálculo, filtro nem contrato novo. `plural` (lib/formatar.ts:13) recebe as mesmas contagens que já eram exibidas.
- **DEF-4:** "em validação" confere (`ETAPAS_PAUSA` = Pendente e Aguardando validação). Fornecedor, outra área (Pendente com motivo "Aguardando área vinculada") e janela de mudança também conferem. Só "qualquer" passa do que o código faz (A1).
- **DEF-5:** a nova redação ("registrados depois de o atendimento já ter acontecido ... quando o Acelerato informa essa marca") é o que `apuravel = fechado && !excecao_sla_registro_posterior` (indice.ts) e `excecoesForaDaApuracao` (s1.ts:87) fazem. O mock com 15 deixa de contradizer o texto.
- **DEF-6:** a pergunta nova descreve os dois blocos. A nota S7 x S6 confere com a decisão 15b: o S7 usa `selecionarReclassificacaoS7` em todas as naturezas (s7.ts:32, comum.ts:56-64) e o S6 usa `selecionarAC`, só incidente (s6.ts:33).
- **DEF-7:** os plurais estão certos nos casos 0, 1 e N. Fora isso, só A4.
- **DEF-8:** o selo dá o tamanho da amostra e o parágrafo dá a consequência, sem repetir a contagem.
- **DEF-9:** "para a restauração" é o que `itensSustentacao` usa (`restauracao.statusMeta`). Incluir o primeiro atendimento muda a contagem e ficou fora, como manda o brief.
- **Linguagem de leigo:** boa. Saiu o jargão "abertos no sistema" dos cartões S1 e S2 e da visão.
- **Tamanho:** cerca de 30 linhas de código e um comportamento só (texto), dentro do H1.
- **Testes afetados:** vitest com `--maxWorkers=1` em atencao.test.ts, ramos.test.tsx, sustentacao.test.tsx e aviso-fora-do-recorte.test.tsx: 4 arquivos, 58 testes verdes.
- ci: não há. O commit está só na worktree, sem push, por ordem do brief. O CI do PR fica pendente para o merge.
- Commit: tudo num só commit, coerente. A mensagem tem "Sustentacao" sem acento; ajustar no squash.
