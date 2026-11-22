---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k234-desenho
commit: 0b29dfbd0eb7916026afa1c97a0b15946fdc26b2
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: desenho do K-234, controle CA-8 no coletor do BusinessMap (E1.378, revalidações E1.390 e E1.393)

- Branch `docs/112-k234-desenho`, base `develop` em `ac4a7f35`, head `0b29dfbd`. Só documentação: `docs/analises/073-e9-desenho.md`. Sem código, sem guarda e sem mutante.
- Não rodei teste nem o `pronto` em nenhuma rodada. É só desenho, e a carga de 1 minuto ficou acima do teto de 4 do brief nas duas revalidações (9,65 e 5,81).

## Primeira rodada (head `1258b495`), resumo

Os 4 lotes em série, a releitura só com GET pelo caminho da carga inicial, a recusa antes de qualquer GET, as regras invioláveis e o L1 implementado conferiram. Ficaram três bloqueantes (A1 a A3) e três recomendados (A4 a A6). O L1 não muda.

## Primeira revalidação (head `9c53ea9b`)

- Li só o delta, pela saída de `forge-check parecer delta docs/reviews/112-k234-desenho.md`, intervalo `1258b495..9c53ea9b`, 1 arquivo no domínio (`docs/analises/073-e9-desenho.md`). Conferi o delta contra o código da base: `varredura.ts:187-262`, `toque-comando.ts:22-29`, `toque-coleta.ts:282-292`, `coleta-comando.ts:120-150`, `coleta.ts:172-300` e `dominio-businessmap.ts:236-290`.
- **A1, resolvido.** O §3.5 e o L2b novo levam a `bm:varredura` (host e quadros) e o `bm:carga-toque` (carga e portão, só host) ao controle. Usam a mesma base por chave, e quem libera é o reconhecimento único do `bm:coleta`. Conferi no código:
  - a varredura grava `host_sha256` e `quadros_sha256` na ordem do `.env` e não compara (`varredura.ts:199`);
  - ela marca `excluido_detectado` só com os quadros do `.env` (`cardsDaBase(d.pool, S, d.quadros)`, `:213`);
  - o toque grava só `host_sha256` (`toque-coleta.ts:288`) com `tarefa = 'carga_toque'` em todos os modos;
  - as etapas do incremental só rodam com `coleta.estado !== 'falha'` (`coleta-comando.ts:131` e `:147`).

  Com a base por chave (`parametros ? <chave>` e `TAREFAS_DA_BASE`), uma varredura sem `dominio_sha256` não esconde da coleta uma lista mudada. A troca da forma de `quadros_sha256` na varredura entra no mesmo lote que a põe na base, então nada compara a forma antiga com a nova.

- **Decisão técnica do L2b: concordo e não vai ao dono.** A 19a diz que "troca de endereço ou de quadros param a coleta" e pede o controle "igual ao Acelerato". No Acelerato, a varredura já passa pelo CA-8 (`acelerato/controle.ts:102`). Nenhum valor de métrica, regra de cálculo ou critério muda: é proteção de operação, que fecha um caminho concreto de `excluido_detectado` falso. A recusa da varredura logo depois do deploy está no roteiro (§4).
- **A2, resolvido.** O L2 recusa `dominio_sha256` mudado com `reconhecimento-sem-versao`, mesmo com a opção. O L3 recusa campo novo com `releitura-pendente` até o L4. Cada lote tem oráculo próprio (`lote-aberto` no critério de parada), então cada um pode ser promovido sozinho. O custo dessa escolha ficou no A9.
- **A3, resolvido.** O gatilho do §3.4 exige `vigente_de >= dia` e nenhuma vigência que cubra `dia - 1`. Isso casa com a gravação, em que `vigente_ate` e `vigente_de` recebem o mesmo `hoje` (`dominio-businessmap.ts:245` e `:249`). Um campo que só trocou de coluna mantém uma linha que cobre `dia - 1` e não conta como novo, o que deixa a P-K234-1 em aberto, sem inferência.
- **A4, A5 e A6, absorvidos.** Abriram o A7 e o A8.

## Segunda revalidação (head `0b29dfbd`)

- Li só o delta, pela saída de `forge-check parecer delta docs/reviews/112-k234-desenho.md`: intervalo `9c53ea9b..0b29dfbd`, 1 arquivo no domínio (`docs/analises/073-e9-desenho.md`: §3.2 `:73`, §3.4 `:95-100`, §4 `:125-139`, §5 `:152`, §7 `:178` e critério de parada `:191`). Conferi contra `coleta.ts:117-121`, `:181-188` e `:270-301` da base.
- **A7, resolvido.** A retomada da releitura (`:95-100`) só acontece com a carga anterior sem sucesso, `releitura: true`, o mesmo `dominio_sha256` e o mesmo `inicio_carga` que `modo.inicio`. Faltando um deles, começa da página 1.
  - A leitura de `dominiosDaColeta`, a comparação e a detecção sobem para antes de `:276` (`:73` e `:96`). Conferi que a ordem nova continua antes do `INSERT` (`:301`) e de qualquer GET.
  - O ajuste vai a `modo.inicio` antes de `ultimaCarga`, e na releitura `modo.inicio` sempre tem valor. Isso fecha o ramo "sem `modo.inicio`" de `:278`.
  - `ParametrosCarga` ganha as duas chaves opcionais. Sem isso, o `z.object` as descartaria.
  - A releitura que cai não vira base. Então o gatilho dispara de novo com o mesmo `dia` e o mesmo `inicio`, e a retomada casa.
  - Os testes (a), (b) e (c) no pg do L4 (`:178`) cobrem a carga anterior ao campo novo, a queda com `--inicio` posterior e o `bm:ref-sync` no meio. A classe `campo-novo-sem-releitura` (`:191`) passou a citar a retomada com outro mapa.
- **A8, resolvido.** O corte passou a `2026-11-17 00:00-03` (`:125` e `:128`), com o motivo e a razão de não usar o `registrado_em`. Conferi a consulta: sem carga inicial com sucesso, o `WHERE` de `c` não deixa linha e o `GROUP BY` devolve vazio, que o texto agora trata como lacuna aberta. O pg do L4 cobre a carga terminada em 16/11 e o resultado vazio.
- **A9, resolvido.** O §5 (`:152`) registra a janela entre o L2 e o L3 (`reconhecimento-sem-versao`) e entre o L3 e o L4 (`releitura-pendente`), o que para junto (incremental, toque incremental e Apontamento) e o que segue (varredura e carga do toque). O aviso vai ao `fluxo-homologacao.md` no L4 (`:135`) e ao PR de release que promover o L2 ou o L3 sem o lote seguinte. Esse aviso no PR de release fica com o `tech-lead` na promoção.
- **Teto do L4.** A estimativa subiu para ~150 linhas, no limite do H1. O desenho já prevê o corte: o script e o `.test.sh` saem num cartão próprio se a conta passar. Confiro a contagem no review do L4.

## Achados

- A1 (bloqueante) docs/analises/073-e9-desenho.md:97 · Resolvido em `9c53ea9b` (§3.5 e L2b).
- A2 (bloqueante) docs/analises/073-e9-desenho.md:77 · Resolvido em `9c53ea9b` (L2 e L3 nascem fechados).
- A3 (bloqueante) docs/analises/073-e9-desenho.md:90 · Resolvido em `9c53ea9b` (`vigente_de >= dia`).
- A4 (recomendado) docs/analises/073-e9-desenho.md:134 · Absorvido.
- A5 (recomendado) docs/analises/073-e9-desenho.md:135 · Absorvido.
- A6 (recomendado) docs/analises/073-e9-desenho.md:92 · Absorvido. A retomada ficou com o A7.
- A7 (bloqueante) docs/analises/073-e9-desenho.md:95 · Resolvido em `0b29dfbd`. A releitura só retoma com `releitura: true`, o mesmo `dominio_sha256` e o mesmo `inicio_carga`; a detecção vem antes de `:276`; testes (a), (b) e (c) no L4. Era: a retomada lia páginas de uma carga inicial que falhou antes do campo novo (`campo-novo-sem-releitura`).
- A8 (recomendado) docs/analises/073-e9-desenho.md:125 · Resolvido em `0b29dfbd`: corte em 17/11, e resultado vazio é lacuna aberta. Era: o corte em 16/11 dava como fechada a lacuna de uma carga do dia 16 anterior ao `bm:ref-sync`.
- A9 (recomendado) docs/analises/073-e9-desenho.md:152 · Resolvido em `0b29dfbd`: risco no §5, aviso no roteiro do L4 e no PR de release. Era: o §5 não registrava a janela que o fechamento do A2 abre.
- A10 (recomendado) docs/analises/073-e9-desenho.md:178 · O item do L4 repete a frase do corte do script ("Como fica no teto..." e "Se passar de 150..."), e a tabela de lotes (`:170`) ainda diz ~130 linhas, contra ~150 no texto. O texto vale sobre a tabela (`:174`), então não muda o que se constrói. Acerto de redação na abertura do L4.

## Parecer

Aprovado no head `0b29dfbd`. O A7, único bloqueante aberto, está resolvido no texto e nos testes do L4. O A8 e o A9 foram absorvidos na mesma volta. Fica o A10, recomendado e só de redação, que vira cartão depois do merge ou entra na abertura do L4. O L1, o L2, o L2b e o L3 não mudaram e seguem aprovados como na revalidação anterior.
