---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-apontamento-hosts
commit: 696d4e9fe873f88aaeb4b39157a1aa9054757103
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-18
---
# Review: 110-ship-to-production, E2.82 (APONTAMENTO_HOSTS, P-110-27)

Escopo: `git diff 709e15e2..bb4d317e` (9 arquivos, +78/-8), conferido contra a decisão P-110-27 = A e contra a ADR 0020 revisão 7 da branch `docs/110-adr-apontamento-hosts` (9f386816), R7-1 a R7-5.

## Achados
- A1 (bloqueante) server/src/plataforma/config.ts:29 · NOME_DNS aceita IPv4 (10.0.0.5, 0.0.0.0, 127.0.0.1 passam): APONTAMENTO_HOSTS=0.0.0.0 ou um IP privado sobe sem recusa, contra a R7-2 (IP e 0.0.0.0 recusados). Muda o código: recusar item só de dígitos e pontos (ou último rótulo numérico). Ver S1.
- A2 (bloqueante) server/tests/apontamento-config.test.ts:137 · Faltam os casos de partida da R7-5: IP, .redeunifique.com.br (ponto no início), a,,b (item vazio no meio) e o nome com ponto no fim; e a checagem de não-eco só olha SEGREDO-110, não cada valor (use not.toContain(valor)).
- A3 (bloqueante) server/tests/apontamento-rota.test.ts:391 · Faltam casos obrigatórios da R7-5: Host pai (homol.redeunifique.com.br), Host atacante.exemplo e Origin https://atacante.exemplo com Host aceito sob a lista, e a repetição com APONTAMENTO_NOMES ligado e desligado (hoje só nomesReais=false).
- A4 (bloqueante) docs/api/apontamento.md:100 · Contrato da rota desatualizado: a linha do 421 e a tabela de variáveis (linha 111) não citam APONTAMENTO_HOSTS. A definição de pronto pede a documentação afetada na mesma entrega.
- A5 (recomendado) server/src/plataforma/config.ts:31 · O preprocess apara espaços em volta de cada item; a R7-2 diz "nenhuma outra normalização" além da minúscula. Comportamento razoável (é parse da lista, não da comparação): a ADR deve dizê-lo explicitamente na R7-2.
- A6 (recomendado) server/tests/apontamento-rota.test.ts:415 · Nos casos de Origin o teste confere que o log não tem o Host (o nome oficial), não o Origin recusado; conferir também not.toContain(cab.origin) quando houver.
- A7 (recomendado) server/tests/apontamento-config.test.ts:137 · A R7-5 (E2.86) cita literalmente `::`, `a, ,b` e `a b.exemplo.com`; a lista testa as formas vizinhas (`::1`, `[::1]`, `a,,b`, `a b.com`), que exercem os mesmos ramos. Comportamento conferido por S2; acrescentar os três literais quando o arquivo for tocado de novo.

## Sondas
- S1 · node -e com a NOME_DNS de config.ts:29 sobre "10.0.0.5", "0.0.0.0", "127.0.0.1", "192.168.1.10" · espera: false (R7-2 recusa IP e 0.0.0.0) · obtido: true nos quatro
- S2 · regex de config.ts:29-31 (696d4e9f) por item aparado: "::", "a, ,b", "a b.exemplo.com", "2130706433", "0x7f000001", " a.exemplo.com , b.exemplo.com " · espera: recusa os cinco primeiros, aceita os dois nomes · obtido: false, [t,f,t], false, false, false, [t,t]

## Coerência código × ADR 0020 revisão 7
- **R7-1 (lista fechada):** conforme. `nomesAceitos` (hosts.ts:8) soma locais, `APONTAMENTO_REDE_LOCAL` e os nomes de `APONTAMENTO_HOSTS` num `Set`; `origemPermitida` compara por `Set.has`, exato, Host e Origin, porta fora, minúscula dos dois lados. Sem sufixo, prefixo, curinga nem regex montada do valor (R7-2, segundo marcador).
- **R7-2 (forma recusada):** curinga, esquema, porta, caminho, espaço no meio, item vazio, ponto no início e no fim, `::` são recusados pela regex (sondado). **Diverge em IP e `0.0.0.0`** (A1): muda o código, não a ADR; a ADR é explícita e o IP privado tem lugar próprio em `APONTAMENTO_REDE_LOCAL`. A regex é mais estrita que a ADR em `_` e hífen inicial: aceitável, a forma exata é do `node-backend`. Mensagem fixa, sem o valor (config.ts:32): conforme.
- **R7-2 (ausente ou vazia):** conforme; vazia vira `undefined` e a lista é a da R4-5, coberta pelo teste "lista vazia ou ausente".
- **R7-4:** a guarda de escuta não lê `APONTAMENTO_HOSTS` (config.ts:57, teste "não muda a guarda"): conforme. A recomendação de recusar `APONTAMENTO_NOMES=1` com lista não vazia é do `security-engineer`; não é achado deste review.
- **R7-5:** cobertura parcial (A2, A3).
- **P-110-27:** lida em runtime pela configuração zod, por ambiente (`.env.example` só com exemplo comentado, nada no código nem na imagem): conforme. Valor nunca ecoado nem logado: conforme no código (log da recusa só com `codigo`, rotas.ts:63); a prova nos testes é parcial (A2, A6).

## Verificações
- Tamanho (H1): cerca de 24 linhas de código fora testes e docs, um comportamento: dentro do teto.
- Suíte: não rerrodada (fica no CI do PR); medida do autor, pronto rc 0 e 154 testes do módulo, citada sem refazer. A sonda S1 rodou só a regex isolada.
- Segredos: nenhum valor real além do nome de homologação já público na ficha (E2.75).

## Parecer
Reprovado. O desenho está certo e pequeno (comparação exata por `Set`, lista por ambiente em runtime, falha fechada sem a variável), mas a regra mínima R7-2 não recusa IP (A1, defeito provado por S1), e os testes obrigatórios da R7-5 estão incompletos (A2, A3). Também falta o contrato em `docs/api/apontamento.md` (A4). Nos quatro casos quem muda é o código e a doc da branch; a ADR só ganha o esclarecimento de A5 (recomendado). Volta ao `node-backend`; na revalidação leio só o delta.

## Delta
Lido só `git diff bb4d317e..696d4e9f` (o mesmo que `forge-check parecer delta`): config.ts +9/-1, os dois testes, `docs/api/apontamento.md` e os pareceres de QA, segurança e este. Conferido contra A1 a A6 e contra a ADR 0020 revisão 7 alinhada (`docs/110-adr-apontamento-hosts`, d4ff4dc2).
- **A1 resolvido.** `ULTIMO_ROTULO_COM_LETRA` (config.ts:31) soma-se à `NOME_DNS`: o último rótulo começa por letra, o que fecha IPv4 com pontos, `0.0.0.0`, inteiro decimal e IPv6 (R7-2 alinhada, "IP de qualquer forma"). Testes com `0.0.0.0`, `10.0.0.5`, `8.8.8.8`, `127.0.0.1`, `2130706433`, `::1`, `[::1]`, `1.2.3.4.5`, `a.1`, e o caso positivo com rótulo numérico no meio (`10a.exemplo.com`). Mensagem fixa (`MSG_NOMES`), sem valor. S2 confirma.
- **A2 resolvido.** Entram `.redeunifique.com.br`, `a,,b`, `a.com.`, `a.com,10.0.0.5`, e a checagem passa a `not.toContain(valor)` em cada caso. Faltam só os literais da R7-5 citados em A7 (recomendado).
- **A3 resolvido.** Host pai, Host atacante e Origin atacante com Host aceito, cada um com `APONTAMENTO_NOMES` ligado e desligado; mais o nome de produção numa lista de dois nomes, nos dois estados.
- **A4 resolvido.** Linha do 421 e tabela de variáveis com `APONTAMENTO_HOSTS`, as formas recusadas e a recusa combinada com `APONTAMENTO_NOMES=1`.
- **A5 resolvido na ADR.** A R7-2 alinhada declara o aparo de espaços como a única normalização além da minúscula; o código já fazia isso.
- **A6 resolvido.** `not.toContain(cab.origin)` no laço antigo e nos casos novos.
- **R7-4 como regra:** o `if` novo (config.ts:69) recusa `APONTAMENTO_NOMES=1` com a lista preenchida, independente de `HOST` e da flag de loopback, com mensagem fixa no caminho `APONTAMENTO_NOMES`. Teste das duas combinações da segurança (S2 e S3 dela: `HOST=127.0.0.1`; `0.0.0.0` com loopback) e do ramo permitido (lista vazia com nome real em loopback). A guarda de escuta da R4-5 segue intacta (teste "não muda a guarda"). Conforme.
- **R7-5:** coberta, salvo A7.
- Tamanho (H1): +8 linhas de código no delta, um comportamento por achado; dentro do teto.
- Suíte: não rerrodada. Medida do autor: server com 2647 testes e 100% de cobertura; o pronto do assistente deu rc 1 por um teste do web fora do diff (em confirmação pelo Jarvis). O aceite fica condicionado ao CI do PR verde, e2e incluso.

**Parecer do delta: aprovado** no 696d4e9f. A7 é recomendado e não segura o merge.
