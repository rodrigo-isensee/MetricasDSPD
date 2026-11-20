---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-plano-taticas-estrategicas
commit: 58fd5eb759c287956777c0b3c1a2fe5d71e1c945
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Review do plano das táticas e estratégicas (pedido 110, E2.660)

Esta instância não escreveu o plano. Lido: `git diff origin/develop...960cbd8c` (base `7cc672f1`), só leitura, na worktree `plano-taticas-estrategicas`. O diff tem um arquivo, `docs/architecture/110-plano-taticas-estrategicas.md` (+347), num commit (`960cbd8c docs(110): ...`). As referências são as DECISÕES DO DONO de 20/11, das 10:04 às 10:31 (`docs/pedidos/110-ship-to-production.md:780-795` no commit `d279675b` da `docs/jarvis-2026-10-23`; as linhas citadas no plano batem com esse commit). Não rodei nada (o brief proíbe pnpm). É só documento, então não há suíte a citar.

## Parecer

**Reprovado** por A1 e A2. Os dois são correções curtas, cada uma numa linha do plano. O resto está conforme.

- **Decisões aplicadas:**
  - Q-1 refeita (781): o dono roda a consulta, e o `bm:diagnostico` não é ampliado. A consulta da seção 3 é o B1-b do 099 (`docs/analises/099-revisao-campos.md:57-64`), com a chave passada pela entrada padrão e os dois campos da ficha acrescentados, sem card nem pessoa.
  - Q-2: recoleta em L8 e L13.
  - Q-3: a regra "conta inteiro em cada sistema" está em L9, L11 e L12.
  - Q-4: em L4, os motivos ficam vazios por decisão; "anterior ao compromisso" é a coluna de `ordem` menor que a do compromisso, sem as de descarte. É tradução técnica, não regra nova.
  - Q-5: L3, com a revisão quando houver 20 concluídos.
  - Q-6: L8 e L10.
  - Q-7: L13 e a seção 3.
  - Q-8: L12.
  - Q-9: L5, com a função errada (A1).
  - Q-10 refeita (791): L6, mas a fonte da data traz um fallback que a decisão não autoriza (A2).
  - Q-11, as duas partes: L11. A janela de 12 meses é a regra já existente (`e8.ts:8`, `JANELA_MESES_E8`), não regra nova.
  - Q-12: L7.
  - K-446 A2 fica de fora, com razão.
  - Nenhuma regra inventada fora de A2.
- **arquivo:linha conferidos no código** (worktree em `960cbd8c`): `origem.ts:12-99`, `criterios.ts:48`, `:423-458` e `:476`, `servico.ts:92`, `:164` e `:343-347`, `e1.ts:21-22`, `:47-48` e `:98`, `e9.ts:8` e `:56-74`, `tambem.ts:252`, `t12.ts:7-12`, `:32-37` e `:55`, `modelo.ts:26`, `:91` e `:97-106`, `e4.ts:9-10`, `:28-35` e `:45`, `extensao.ts:45`, `:85-94` e `:150-155`, `marcos.ts:51`, `e6.ts:18-26`, `t13.ts:35-43`, `responsaveis.ts:17`, `allow-list.ts:88-92`, `:105-108` e `:151-197`, `grants.ts:41` e `:113`, `grants-api-colunas.pg.test.ts:12`, `normalizador.ts:115-128`, `projetor.ts:290-305`, `indice.ts:25` e `:179`, `comum.ts:59` e `:76`, `mapa.ts:46`, `repositorio.ts:59` e `:189`, `t5.ts:12-45`, `:61` e `:75`, `e7.ts:27-39`, `e2.ts:13`, `:16-22` e `:35`, `e8.ts:12-20`, `t14.ts:13`, `:61`, `:78`, `:92`, `:99` e `:134-139`, `e3.ts:14`, `seed.ts:125`, e as variáveis `BUSINESSMAP_APIKEY` e `BUSINESSMAP_URL_BASE` (`server/src`). Tudo confere, salvo `t3.ts:28` (A1).
- **Ordem e dependências:**
  - L1, L2, L3 e L7 são só código, e o L7 tem o parecer de segurança. O L4 é código, mas só publica depois do L8. O L5 espera a Q-13 e o L6 espera a Q-16.
  - L8 espera o quadro, a consulta do dono, a segurança e a recoleta. L9, L10, L11 e L12 vêm depois do L8. L13 espera o quadro, a segurança e a recoleta.
  - A sequência é coerente. Os pontos de conflito (`origem.ts`, `criterios.ts`) e a fila na `develop` estão ditos. Falta dizer que tudo isso começa depois da promoção da 0.4.0 (A5).
- **Versão de critério:** cada lote tem a sua, com `afeta` explícito e data depois do marco zero. O L8 tem um problema de forma (A3).
- **Perguntas novas (Q-13 a Q-17):** as cinco são do dono, porque mudam o que a métrica conta:
  - Q-13: a natureza do projeto misto;
  - Q-14: o vazio × "Fora de objetivo" e o conjunto "evolução", que reabre a Q5 do 011;
  - Q-15: a população do E3;
  - Q-16: o que o E6 mede;
  - Q-17: a população do E8.

  Nenhuma é decisão técnica, e cada uma traz recomendação e alternativas.

- **Regras invioláveis:**
  - Nada sai por pessoa: E8 e T14 só no projetor, no papel `dspd_coletor`.
  - Não há comparação entre times.
  - BusinessMap e Acelerato não se misturam: o sistema vem das etiquetas, não da `categoria_sistema`.
  - Abaixo de 20 não publica, pela biblioteca.
  - Story, frente e projeto nunca no mesmo histograma.
  - Biblioteca única (T2.5) e T2.6 por lote.
  - Histórico só acrescentado.
  - Nenhuma credencial no texto: a consulta lê o `.env` na máquina do dono.

  A emenda da ADR 0020 (4d e 4i) está declarada e vai à segurança e ao dono (`R-DECISAO`). Conforme.

- **Modelagem:** o `fato_vinculo` (L7) ainda passa pela revisão de modelagem antes da migração (A4).

Achados da primeira rodada (commit `960cbd8c`, parecer reprovado), todos resolvidos no head `58fd5eb7` (ver a revalidação abaixo):

- A1 (bloqueante, resolvido) L5 classificava as filhas por `naturezaDe` (`t3.ts:28`), que devolve 'Projetos' para toda filha; a fatia do T3 é `fatiaT3De` (`t3.ts:25`).
- A2 (bloqueante, resolvido) L6 usava `MarcosCard.compromisso` (`comprometido_em`), com o fallback da `marcos.ts:52`, que a Q-10 refeita não autoriza.
- A3 (recomendado, resolvido) versão do L8 com `afeta` "derivado do catálogo" dentro de um JSON literal.
- A4 (recomendado, resolvido) colunas do `fato_vinculo` divergentes do desenho vigente e sem chave única de idempotência.
- A5 (recomendado, resolvido) "Já: L1 a L7" sem dizer que a fila começa depois da 0.4.0 na `homolog`.

## Revalidação (E2.683, head 58fd5eb7)

Delta lido: `forge-check parecer delta docs/reviews/110-plano-taticas-estrategicas.md`, intervalo `960cbd8c..58fd5eb7`, um arquivo no domínio (`docs/architecture/110-plano-taticas-estrategicas.md`), no commit `58fd5eb7 docs(110): volta do plano (review A1 a A5, segurança A1 a A4)`. Fora do delta nada foi relido. Referências novas conferidas no código, na worktree em `58fd5eb7`: `t3.ts:14-25` e `:28`, `marcos.ts:51-52`, `extensao.ts:85-103`, `:147` e `:171`, `e6.ts:64`, `criterios.ts:48-51`, `grants.ts:41`, `:57-58`, `:106` e `:113`, `allow-list.ts:95`, `:158` e `:163`, `diagnostico.ts:47-52`, `lgpd.ts:8` e `metricas-tambem-disponiveis.md:277` e `:281`. Tudo confere. Não rodei nada além do `forge-check` (o brief proíbe pnpm).

**Aprovado.** Os achados do review:

- A1: L5 usa `fatiaT3De` (só pelo tipo) e diz por que não `naturezaDe` (plano `:103` e `:108`).
- A2: L6 usa só a primeira entrada em coluna de papel `compromisso`, num marco novo `entrada_compromisso_em` sem a regra da `marcos.ts:52`. Sem fallback: o projeto que nunca passou pela coluna é contado à parte (`semEntradaNoCompromisso`), e a coluna sem papel `compromisso` faz o lote parar e voltar ao dono (plano `:116-131`). O instante e a escolha da versão do prazo ficam na biblioteca (T2.5); o server só lê.
- A3: versão do L8 em duas partes, `afeta` literal no JSON de domínio e constante derivada do catálogo em `criterios.ts`, com a mesma data (plano `:172-175`).
- A4: `fato_vinculo` com as colunas do desenho vigente, `anterior_a_coleta` como acréscimo pela Q-12 e chave única de idempotência (plano `:140-142`). Resta uma inconsistência só na alternativa imutável (A6).
- A5: L1 a L7 só depois da 0.4.0 na `homolog`, e a fila na `develop` começa depois dela (plano `:54-56`).

Segurança (`docs/security/110-plano-taticas-estrategicas.md`), A1 a A4, conferidos no texto:

- A1: `--proto =https` no `get()` e sem `-L` (plano `:280` e `:287`).
- A2: `agg_t14_outros_publicavel`, com a chave de `chaveOutrosPublicavel`, sem coluna de pessoa, escrita só pelo coletor e lida pela API por nome; o server não lê `responsaveis` nem calcula o booleano (plano `:230-235`). O L12 passa a ter migração nos gatilhos e na tabela de lotes.
- A3: GRANTs por nome, nunca por prefixo, no L7 e no L11 (plano `:144` e `:214`), e no L12.
- A4: o tipo vem do `type` do arquivo de domínio por `field_id`, texto não é convertido, teto 1e12, data de calendário válida e saída de forma própria (plano `:246-247`).

Seção 6: traz as condições 4i-1 a 4i-7, 4d-1 a 4d-5, Q1-1 a Q1-3 e G-1 a G-5, iguais às do parecer de segurança; o G-2 acompanha os nomes novos do `fato_vinculo`, e o 4d-2 fixa o teto (1e12) que o parecer pedia definir. Cada condição vira teste de fronteira, e o parecer de cada lote confere o seu diff. Conforme.

Nota, sem achado: a opção recomendada para o `fato_vinculo` (`PROJECAO`) dá `DELETE` ao coletor. A remoção é `UPDATE` de `removido_em`, nunca `DELETE` (desenho vigente `:281`); a revisão de modelagem do L7 confere.

## Achados

- A6 (recomendado) docs/architecture/110-plano-taticas-estrategicas.md:144 · Na alternativa imutável do `fato_vinculo`, a "remoção como linha nova" repete `(card_id, card_relacionado_id, tipo_vinculo, criado_em)` e fere a chave única de `:142`. Se o `node-backend` escolher essa via, a chave e a forma da linha de remoção mudam na revisão de modelagem do L7.
