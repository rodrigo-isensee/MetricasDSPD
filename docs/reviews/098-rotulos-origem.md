---
tipo: review
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: fix/098-a2-rotulos-origem
commit: c3cba39dc78fb5e60b596eb5a06287df91fd1594
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: 098, rótulos do recorte iguais ao texto da origem (E1.25, review da E1.24)

Escopo: `5c313531..c3cba39d`, um commit, 4 arquivos (42 linhas a mais e 4 a menos). O código fora de testes e documentação soma cerca de 10 linhas, dentro do teto H1, e trata de um comportamento só: o recorte confere o texto da origem e o erro aponta a coluna. A referência é a consulta só de leitura da origem (fila650, 2026-11-19 ~14h), com 24 linhas de tipo, organização e equipe.

**Ferramentas (citadas, sem rerrodar):** o brief proíbe pnpm, então não rodei vitest, tsc nem eslint. Ainda não há PR, então a suíte inteira e o lint ficam para o CI do PR. A aprovação vale com o CI do head verde.

## O que confere

| Ponto | Situação |
|---|---|
| Rótulos contra a origem | Conferi por script todos os rótulos de `tipo_recorte`, `organizacao_recorte` e `equipe` em `acelerato-dominio.json` contra a saída da consulta, comparando ponto de código a ponto de código (acentos e espaços incluídos). O 23, o 3 e o 13 batem. As 16 equipes que a consulta devolve batem, e a 103 agora bate com `'PROJETO NOVA ERA '`. **Nenhum outro rótulo diverge.** A consulta ainda devolve a 1 (00. Geral) e a 10 (REMOVER EQUIPE), que ficam fora por decisão (P-110-40). As equipes 27, 261, 342 e 343 estão no JSON, mas a consulta não as trouxe (provavelmente não há chamado delas no recorte), então os rótulos delas ficam sem conferência contra a origem. Veja o A2. |
| `conferirRecorte` (`allow-list.ts:102-115`) | Chave fora da lista cita a coluna da chave (`*_key`). Chave na lista com nome diferente cita a coluna do nome. O erro leva só o nome da coluna, e o `ErroColeta` ainda filtra o texto por `PADRAO_COLUNA` (`erros.ts:46,60`), então o valor nunca vai ao log. O comportamento de falhar fechado (CA-11) continua igual. A comparação segue exata, sem `trim`, e isso é o certo: o rótulo é o texto da origem, como diz a `regra` do JSON. |
| Guardas mudadas | São duas linhas `if ... throw` (`allow-list.ts:112-113`), e cada uma tem teste de comportamento do ramo de falha: os 6 casos de `acelerato-allow-list.test.ts:102-113`, com chave e nome dos três campos. Se a primeira guarda cair, o caso da chave passa a sair com a coluna do nome e o teste reprova. Se a segunda cair, o caso do nome deixa de lançar erro e o teste também reprova. O teste ainda afirma que `MARCADOR` não aparece no erro serializado. |
| Teste do espaço final | `acelerato-allow-list.test.ts:115-120` aceita a linha com o espaço e recusa a mesma linha sem ele, com `coluna: 'equipe'`. `dominio-acelerato-real.test.ts:93-103` prende o JSON: tipo e organizações inteiros, mais a 103, a 129, a 8 e a 318. |
| Fluxo a jusante | O nome da equipe vai ao staging como veio (`normalizador.ts:137,189`, sem `trim`), então o painel de sustentação mostra o espaço final, sem efeito visível. O filtro "equipe pelo nome" do 110 (`apontamento/servico.ts`) é do BusinessMap (`dim_card.equipe`) e não lê esse campo. BusinessMap e Acelerato não se misturam. |
| Histórico e T2.6 | O `ac:ref-sync` fecha a vigência da 103 e abre outra com o rótulo novo (`dominio-acelerato.ts:130-132`). Nada é apagado, e a versão de critério `056:ref-dominio:<sha>:<dia>` é registrada sozinha, porque o arquivo mudou de hash. |
| Regras invioláveis e segurança | Os rótulos são nomes de domínio, sem pessoa e sem cliente. Nenhuma coluna nova passa pela allow-list. Nada é escrito no Acelerato. |
| Commit | Um commit só, em Conventional Commits em português, que cita a E1.24. |

## Achados
- A1 (recomendado) docs/architecture/fontes/acelerato-dominio.json:6 · O `motivo` da versão de critério não cita a correção do rótulo da 103. A versão T2.6 que o ac:ref-sync grava sairá com o texto do A2. Acrescente "2026-11-19 (098 E1.24): rótulo da equipe 103 com o espaço final da origem (fila650)".
- A2 (recomendado) server/tests/dominio-acelerato-real.test.ts:98 · O teste prende só 4 das 20 equipes. Ele passaria se outro rótulo da lista divergisse da origem. Afirme a lista inteira de `equipe` (código e rótulo). As equipes 27, 261, 342 e 343 ficam marcadas como não vistas na consulta de 2026-11-19.

## Passo de operação depois do merge (homolog)
1. Antes do `ac:ref-sync`, confira o `vigente_de` da linha vigente `equipe/103` em `dspd_ac.ref_dominio`. Se o ref-sync do A2 rodou hoje, essa linha tem `vigente_de = 2026-11-19`, e o `planejarDominio` recusa o fechamento no mesmo dia ("já existe vigência aberta em <hoje> para o mesmo código", `dominio-acelerato.ts:139-141`). Como a recusa é tudo ou nada, o sync inteiro falha. Nesse caso, o ref-sync da correção roda a partir de 2026-11-20, ou o dono decide outro caminho. A regra de histórico proíbe editar a linha à mão.
2. Depois do ref-sync, rode a coleta com `--reconhecer-mudanca`, como no runbook do A2.
