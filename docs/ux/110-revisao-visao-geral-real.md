---
contrato: 0
pedido: 110-ship-to-production
etapa: E2.336
agente: ux-designer
revisar-sha: 6e46d37b73af202f98f997d52734ef23470caa73
---

# E2.336 (pedido 110): revisão de UX da Visão geral com dado real

Base: `VisaoGeralPage.tsx`, `textos.ts`, `sem-dado-real.test.tsx` e `FaixaAtencao.tsx` na worktree (mudanças de `web/` não commitadas), mais `docs/ux/110-e8-equipe-visao-geral-apontamento.md`. Tudo `lido` (código); nada foi executado nem medido, não tenho shell. Não há protótipo nem validação do dono para esta mudança: estado "aguardando o usuário".

## Veredito
Responde bem à pergunta do dono: cada parte sem dado aparece no lugar, com título, "Sem dado real ainda" e o motivo, e há aviso quando tudo está vazio. Há **um achado bloqueante**: a faixa "O que pede atenção agora" continua dizendo "Nada pede atenção agora" com ícone de confirmação verde quando partes estão sem dado, o que contradiz as próprias partes logo abaixo e esconde o motivo.

## Achados

- A1 (bloqueante) `VisaoGeralPage.tsx:352` · `FaixaAtencao` é chamada sem `estado`; o padrão é `ok` e, sem alertas, mostra "Nada pede atenção agora com base nas metas publicadas." com check verde, mesmo com Estratégico, esperas ou S1 sem dado. Passar `estado="parcial"` quando `semDadoReal` tem itens (e quando `tudoVazio`); o componente já traz o texto certo.
- A2 (recomendado) `VisaoGeralPage.tsx:370` · o aviso de "tudo vazio" aparece depois dos cartões e diz "Cada parte abaixo", mas as partes estão acima dele. Mover para antes da grade de níveis (logo abaixo do título "Por nível") e trocar "abaixo" por "nesta tela".
- A3 (recomendado) `VisaoGeralPage.tsx:382` · o bloco S1 fica solto no fim de "Por nível", longe do cartão Sustentação a que pertence; com Sustentação com dado, parece um cartão órfão. Colocá-lo logo após o cartão Sustentação (ou como linha dentro dele), com o mesmo título.
- A4 (recomendado) `VisaoGeralPage.tsx:127` · o estado de parte não tem o ícone `info` nem o rótulo "Motivo:" do `EstadoSemDadoReal` usado no mesmo arquivo (linha 335); o mesmo conceito aparece de dois jeitos. Reusar o ícone `info` e prefixar "Motivo:" na frase.
- A5 (recomendado) `textos.ts:127-135` · frases dos motivos pouco claras para quem não é técnico ("fonte de dados real", "esta conta", "preparada"). Textos propostos abaixo.
- A6 (recomendado) `textos.ts:146-149` · nas linhas da seção "Espera invisível" o rótulo repete "Espera invisível · Tático:" sob o h2 "Espera invisível", e a linha com dado diz só "Tático:". Usar o rótulo curto nas linhas (o teste aceita `/Tático:\s*Sem dado real ainda/`; o do FL3 também).
- A7 (recomendado) `VisaoGeralPage.tsx:130-131` · "Sem dado real ainda" e a frase são dois `span` sem pontuação; em leitor de tela pode soar "aindaOs prazos". Fechar com ponto ("Sem dado real ainda.") ou separar com espaço.

## Respostas às perguntas do brief

**Frases dos motivos.** Parcialmente claras. A de alvos de prazo está boa; a genérica e a da escala usam termos internos. Texto final proposto (uma ideia, sem jargão, sem número, ponto final):

| Motivo | Hoje | Proposto |
|---|---|---|
| fonte real não definida (genérica) | Esta parte ainda não tem uma fonte de dados real. | Motivo: ainda não foi definido de onde vêm os dados desta parte. |
| alvos não carregados | Os prazos combinados por prioridade ainda não foram carregados. | Motivo: os prazos combinados por prioridade ainda não foram carregados. (manter) |
| escala não projetada | A prioridade dos chamados ainda não foi preparada para esta conta. | Motivo: a escala de prioridade (P1 a P5) dos chamados ainda não foi calculada na base. |

O fallback genérico para motivo desconhecido está certo (nunca vaza texto técnico, coberto por teste).

**Cartão tracejado.** Comunica "ainda não tem dado", não erro: borda tracejada neutra (`borda-controle`, 3:1 pelo token, `lido`), sem vermelho, sem `role="alert"`, texto "Sem dado real ainda". Falta só o ícone `info` (A4) para igualar ao padrão. Não depende só de cor: o texto diz o estado. A faixa verde de A1 é o que hoje desfaz essa leitura.

**Posição do S1.** Ver A3. Não bloqueia: o título nomeia "Sustentação" e o bloco está dentro da seção "Por nível".

**Acessibilidade (WCAG 2.2 AA, `lido`).**
- Estrutura: cada cartão é `section` com `aria-labelledby` e h3 sob o h2 "Por nível"; sem salto de nível. Bloco S1 usa h3 sem `section`; aceitável.
- Contraste: texto `text-texto-2` sobre `superficie` é o mesmo par já usado nos cartões; sem medição (o QA mede com `@axe`).
- Sem alvo interativo novo; nada depende só de cor; sem animação.
- O aviso de tudo vazio tem `role="status"` mas já existe no carregamento da página, então o leitor de tela provavelmente não o anuncia; o título e a posição (A2) importam mais que o `role`.

**Consistência com `110-e8-equipe-visao-geral-apontamento.md`.** Sem conflito: o documento trata dos filtros Equipe por fonte e não define estado sem dado. Pontos de contato a lembrar na implementação do E8: o filtro não deve mudar a regra "sem dado real" das partes (parte sem fonte continua com o motivo mesmo com equipe marcada) e a nota "Não recortado por equipe" do Estratégico (CA-110-E8-4) e o cartão tracejado do Estratégico não podem aparecer juntos sem ordem definida; sugestão: o cartão sem dado substitui o cartão e a nota. Isso é para o E2.309 e não bloqueia esta entrega.

## O que não deve mudar
- Modo mock (sem `semDadoReal`): quatro níveis e quatro esperas como hoje (teste 4).
- BusinessMap e Acelerato em blocos separados; "Sustentação" nunca no mesmo bloco que as esperas do fluxo.
- Nenhum número ou texto técnico (`ac:reprojetar`, `dim_chamado`) na tela.

## Delta E2.342 (commit 32b3a368)

Tudo `lido` (código de `VisaoGeralPage.tsx`, `textos.ts` e `FaixaAtencao.tsx`); nada executado nem medido.

| Achado | Situação | Evidência |
|---|---|---|
| A1 | atendido | `VisaoGeralPage.tsx:363` passa `estado="parcial"` com `semDado` não vazio ou `tudoVazio`; `FaixaAtencao.tsx:148-153` mostra o texto de CA-1 com ícone `info` e nunca "Nada pede atenção" |
| A2 | atendido | `visao-geral-vazia` está dentro de "Por nível", antes da grade (`:369-380`); texto diz "nesta tela" |
| A3 | atendido | S1 renderizado logo após o cartão Sustentação (`:391-403`), mesmo título |
| A4 | atendido | `TextoSemDado` (`:130-140`) com ícone `info` e "Motivo:", usado em cartões e linhas |
| A5 | atendido | `textos.ts:127-135` com as frases propostas |
| A6 | atendido | `ROTULO_CURTO_DA_ESPERA` (`textos.ts:154`) usado em `LinhaEsperaSemDado` |
| A7 | atendido | "Sem dado real ainda." com ponto, spans separados |

Achado novo, menor:
- A8 (recomendado) `textos.ts:127-135` · as frases começam com maiúscula depois de "Motivo:" ("Motivo: Os prazos..."). Iniciar em minúscula ou manter a maiúscula de propósito; só estética, não bloqueia.

### Veredito para 32b3a368
**Aprovado.** Sem achado bloqueante; A1 a A7 atendidos como propostos. A8 é opcional. Segue valendo: contraste e leitor de tela `lido`, medição é do QA (`@axe`). Validação do dono: aguardando o usuário.

## Critérios de aceite sugeridos para os achados
- CA-1 SE a Visão geral tem alguma parte em `semDadoReal` ENTÃO O SISTEMA DEVE mostrar, na faixa "O que pede atenção agora", o texto "Parte das métricas está sem dado real; não dá para afirmar que nada pede atenção." e NÃO DEVE mostrar "Nada pede atenção agora".
- CA-2 SE nenhuma parte tem dado real ENTÃO O SISTEMA DEVE exibir "Nenhuma parte da Visão geral tem dado real ainda." antes dos cartões de nível.
