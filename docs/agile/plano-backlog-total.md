# Plano do backlog total (ordem do dono de 26/11 20:45 e 20:49: coloque tudo)

Autor: agile-coach (E6.46, pedido 118). Gerado em 2026-11-26 a partir do `KANBAN.md` do working tree (Entrada, Pronto para fazer e Bloqueado), do `git log develop` local (até 25/11), das branches locais, do Histórico do pedido 118 e de `~/pedidos-assistente/`. Só leitura: nenhum cartão foi movido e nada foi commitado. Marca de cada número (R-DECISAO): `medido` traz o comando; `estimado` traz a base; o resto é `não medido`.

## 1. Primeiro: perguntas e pedidos que o dono quer já

### P-K213 (K-213, Bloqueado): o resultado da consulta D1 já existe; só falta o dono aceitar a leitura
Contexto: a aba Apontamento mostra 40% das horas como "não classificado" e 95,8% com alguma marca de qualidade. A dúvida de 04/11 era se isso é falta de comentário no BusinessMap ou erro de leitura nosso. D2 e D3 você já decidiu em 10/11 (pedido 089, PRs 293 e 294 mesclados). Faltava o D1: ver se o BusinessMap entrega o comentário do lançamento.

- O K-330 está na develop? **Sim.** Commit `a597d1423` (PR 426, 14/11), comando `bm:d1-comment` em `server/package.json` da develop (`medido`: `git show a597d1423 --stat`, `git show develop:server/package.json | grep d1-comment`, `git cat-file -e develop:server/src/entradas/d1-comentario-businessmap.ts`).
- Comando exato, no clone com o `.env` na raiz: `pnpm --filter @metricas-dspd/server run bm:d1-comment`. Só leitura, só GET, uma página de worklogs, imprime uma linha com quatro contagens, sem nome nem texto. No pod, a forma que o CronJob usa é `node --import tsx src/entradas/d1-comentario-businessmap.ts` (forma citada no K-610, **não verificada** neste plano).
- Já foi rodado: o assistente executou em 26/11 09:53 (`~/pedidos-assistente/dono-consultas-0953/k213.txt`, `medido`): `{"comComentario":93,"semChave":0,"comentarioVazio":62,"total":155}`. Ou seja, a chave `comment` vem em todos os 155 lançamentos; 62 de 155 (40%) vêm vazios. Esse 40% bate com o "não classificado" da tela. Isto é hipótese minha, não prova: é uma página só (155 lançamentos) e o recorte não é aleatório (`estimado`).

PERGUNTA: O BusinessMap entrega o comentário (93 com texto, 62 vazios, 0 sem a chave), então o "não classificado" de 40% é falta de comentário nos lançamentos e não erro nosso. Posso fechar o K-213 com isso?
- 1a [recomendada] Sim, fechar o K-213 com este resultado. Custo: nenhum; o rótulo "Sem comentário" (D3) já está valendo.
- 1b Não, quero uma amostra maior. Custo: o node-backend muda o comando para ler até 5 páginas (cerca de 0,5 dia, `estimado`) e você ou o DevOps roda de novo.
- Destrava: K-213 sai do Bloqueado e o arquiteto escreve a conclusão no `docs/analises/087-k213-qualidade-apontamento.md`.

### P-K215 (K-215, Bloqueado): a pergunta já foi respondida; o cartão ficou com o texto velho
Contexto: a tela da Sustentação mostra o recorte (organização e equipes) em uma frase. A dúvida era: quando várias equipes começam com a mesma palavra, o texto junta pela primeira palavra ou mostra o nome inteiro?

**Você já decidiu em 14/11 15:35** (pedido 087, linha 70, P-K215-2 = "a": equipes com o nome inteiro; P-K215-1 = "a": nome da organização como no Acelerato). A Obs do Bloqueado ainda diz "confirmar com o dono". Recomendo não perguntar de novo e tirar o cartão do Bloqueado (classe c). Se quiser reabrir, exemplos fictícios, sem nome de pessoa:

| Equipes no recorte (fictícias) | 1a nome inteiro (decidido) | 1b junta pela primeira palavra |
|---|---|---|
| Suporte Alfa, Suporte Beta, Suporte Gama, Projetos Delta | Equipes: Suporte Alfa, Suporte Beta, Suporte Gama, Projetos Delta | Equipes: Suporte (Alfa, Beta, Gama), Projetos Delta |
| Atendimento Norte, Atendimento Sul, Atendimento Alfa | Equipes: Atendimento Norte, Atendimento Sul, Atendimento Alfa | Equipes: Atendimento (Norte, Sul, Alfa) |
| Alfa Cobrança e Alfa Cadastro (duas equipes sem relação) | Equipes: Alfa Cobrança, Alfa Cadastro | Equipes: Alfa (Cobrança, Cadastro), lê como uma marca só |

- 1a [recomendada, já decidida] Nome inteiro. Custo: frase mais longa (o desenho da lista longa de 14/11 já resolve com contagem e lista recolhida). Nenhuma regra nova.
- 1b Primeira palavra como marca. Custo: erra quando duas equipes sem relação começam igual (terceira linha), e a regra exigiria um campo novo no domínio do Acelerato.
- Destrava: o front do K-215 (`feature/087-k215-recorte-sust`, `5e051a37`, não mesclada; o back `12da5aa69` está na develop) segue com 1a; `textoEquipes` deixa de supor a marca.

### Pedidos ao DevOps (para o dono encaminhar)
Regras comuns: só leitura, só GET ou SELECT, nenhum dado de pessoa, nada gravado; o `.env` fica com quem roda; devolver só o que está escrito em "devolver".

**D-1. K-471, consulta de `ref_coluna` (banco da homolog, só SELECT).** Contexto: o GRANT por coluna em `dim_card_versao` já está na develop (`2be27e48d`). Falta provar que a coluna Comprometido dos quadros reais tem `papel = 'compromisso'`; só então o E6 entra em `METRICAS_ORIGEM_REAL`. Rodar com o papel de leitura, no schema do BusinessMap (`dspd_bm`):

```sql
SELECT quadro_id, coluna_id, nome, tipo_coluna, papel, ordem
FROM dspd_bm.ref_coluna
WHERE vigente_ate IS NULL AND nome ILIKE '%comprometid%'
ORDER BY quadro_id, ordem;
```
Devolver: as linhas inteiras (nome de coluna de quadro não é dado de pessoa, `docs/qa/k085-grants-por-coluna.md:110`). Se vier `papel` nulo em algum quadro, dizer qual. Isso destrava o K-471 (o time liga o E6 e o front mostra `semEntradaNoCompromisso`). Não rodei: o time não lê o `.env` nem a homolog.

**D-2. K-529, impacto, urgência e exceção de SLA no Acelerato (a premissa do cartão está velha).** O cartão fala em API pública com GET, mas a ADR 0023 (vigente desde 04/11) lê o Acelerato pela tabela MySQL de leitura. Pedido, só SELECT com o usuário leitor, na tabela da ADR 0023 (nome em `docs/architecture/fontes/acelerato-mysql.sql`):
1. `SELECT COLUMN_NAME, DATA_TYPE FROM information_schema.COLUMNS WHERE TABLE_NAME = '<tabela>';` e devolver só os nomes que contenham `impact`, `urgen`, `sla` ou `excec`.
2. Para cada nome achado: `SELECT COUNT(*) AS total, SUM(<coluna> IS NOT NULL) AS preenchido FROM <tabela>;`.
3. Para as colunas json (`campos_personalizados`): só os NOMES das chaves, por exemplo `SELECT DISTINCT JSON_KEYS(campos_personalizados) ... LIMIT 50`, nunca valores (as colunas json têm pessoa e texto livre, ADR 0023).
Devolver: nomes de colunas e chaves, tipos e as contagens `total` e `preenchido`. Nenhuma linha de chamado. Depende também da pergunta P-112-L5-1 ao dono (ver seção 3): saber se a exceção de SLA é registrada por chamado e em qual campo.

**D-3. K-237, forma de `block_reason`, `block_times` e `current_block_time`.** Já existe resultado: o assistente rodou `bm:spike` em 26/11 12:53 (`~/pedidos-assistente/dono-consultas-0953/k237.txt`; saída bruta em `~/metricas-dspd-spike-bm/2026-11-26T12-53-54-098Z`, `medido`). Está lá a forma de `block_times` (array de 0 a 2 por card, 10 objetos em 175 cards, chaves `block_type`, `board_id`, `column_id`, `comment` (string), `end` (null ou string), `lane_id`, `reason_id`, `section`, `start`, `workflow_id`). **Não rode de novo.** Resta pedir, na saída bruta que já está no disco, só a forma (nome da chave e tipo, sem valor) de `block_reason` e `current_block_time` (o relatório resumido não as lista; `grep -c block_reason k237.txt` deu 0). Se a saída bruta também não as trouxer, o pedido vira um GET de um card bloqueado do quadro 35 só com `fields` das duas chaves. Com isso o arquiteto anexa a forma ao repositório (K-237 passa a classe c).

**D-4. K-531, webhook do BusinessMap (T2.3, F7 do K-182).** Este não é só leitura: expõe um endpoint. Pedido: (1) DevOps publica uma URL pública com TLS que chegue na rota do webhook do servidor (`server/src/modulos/businessmap/webhook.ts`; o cartão cita o plano 052, linha 235); (2) quem administra o BusinessMap cadastra o webhook apontando para ela, só para os quadros da lista; (3) devolver um payload real de uma transição, **com os campos de pessoa e de texto cortados antes de colar** (a allow-list do coletor já descarta, mas o que o DevOps cola na conversa não passa por ela); (4) a F5 (varredura e reconciliação) já está pronta. Antes de ligar: parecer de segurança do endpoint exposto e decisão sua (R-DECISAO). Destrava: K-531 (3 dias do node-backend depois do payload, `estimado`). Em 26/11 09:55 você disse que o K-531 "não entra, precisa da URL do DevOps"; segue assim.

Outros pedidos de DevOps já escondidos no Bloqueado (não pedidos por você, listados para não se perderem): K-427 (smoke 200/421 do `APONTAMENTO_HOSTS` na homolog, roteiro `docs/qa/110-smoke-homologacao.md`) e K-211 (V1 carga inicial em `ctl_coleta` e V2 primeira chamada fria da tendência com o Postgres real, limite de 300 ms; `docs/devops/110-k211-verificacoes.md`, commit `f1e0caa6d`).

## 2. Resumo da triagem
- Cartões triados: 195 únicos = 179 da Entrada + 6 do Pronto para fazer + 10 do Bloqueado. O quadro diz "191" na Entrada porque **12 cartões aparecem duas vezes**: K-705 a K-716 estão repetidos em bloco (uma vez entre K-704 e K-717 e outra entre K-753 e K-669). Contados uma vez (`medido`: `sed -n '22,213p' KANBAN.md | grep -o '^| K-[0-9]*' | sort | uniq -c | awk '$1>1'`). O Jarvis apaga o bloco repetido.
- Classes (a já feito, b duplicado, c pronto, d depende de cartão, e depende do dono, f depende de ambiente): a = 16, b = 4, c = 121, d = 41, e = 8, f = 5.
- Ondas: em curso = 42, 1 = 15, 2 = 19, 3 = 55, 4 = 28, 5 (depois da produção) = 4, — = 32. "Em curso" é o que já tem etapa delegada no 118 ou branch com pareceres: não reabrir, só terminar e mesclar.
- Fechar (classe a): K-274, K-517, K-564, K-565, K-569, K-571, K-611, K-613, K-614, K-625, K-628, K-631, K-661, K-683, K-718, K-747. K-274 e K-661 são candidatos só pela Obs do quadro (B3 rodado, deploy 9674); K-625 e K-628 só pela Obs (outro repositório, não verificável aqui).
- Juntar (classe b): K-670 em K-621/K-737, K-671 em K-738, K-732 em K-656, K-666 em K-661 (com ressalva).
- **Achado de processo:** muitos cartões da Entrada já têm branch com review, QA e segurança (K-621/K-670, K-679, K-728, K-738, K-695, K-668 B1 e B2, K-663, K-656, K-657, BA, K-567 L3b) e continuam como Entrada no quadro: o quadro está atrás do trabalho. Pelo `git log develop` local (até 25/11), nenhum deles está mesclado; a conferência fina é do Jarvis com `git fetch` (não fiz fetch: só leitura local).
- Cartões que dependem de "mesclado na develop" de outro repositório (front): classe d com a dependência escrita; não verifiquei o front (não está nesta máquina).

## 3. Decisões do dono escondidas na Entrada ou no Bloqueado
Já formuladas no pedido 118 e **ainda sem decisão** (confirmei por `grep` das linhas `DECISÃO DO DONO` do pedido):
1. **P-705-5** (K-705): a "espera do solicitante" do EI-SUST inclui fornecedor, terceiros e janela de mudança (1a, recomendado) ou só o solicitante, com os outros numa quarta parte (1b).
2. **P-K728-1** (K-728, O11 e T6): o O11 e o T6 passam a contar Bug interno na vazão, com data marcada (1a, recomendado), ou ficam como estão com uma nota (1b).
3. **P-BD-2** (K-713, S11): a conversão em Registro de Problema olha só P1, P2 e contorno, base do cabeçalho (1a, recomendado), ou mantém todos os avaliados e mostra as duas bases (1b).

Novas, a escrever no formato do projeto (contexto curto, 1a e 1b, recomendada, custo, o que destrava) quando o dono pedir; deixei só o essencial:
4. **K-659 (alto), conflito de ordens:** a decisão de 09:30 (P-115-1 = 1b) mantém a Fila no T2 separada, com a frase "antes de o relógio começar"; a ordem de 20:45 diz "Fila não conta". O assistente já perguntou (`~/pedidos-assistente/ordem-dono-backlog-jarvis.md`: 1a manter o gravado, recomendada, custo nenhum; 1b tirar a Fila do mapa, custo pequeno de refazer o lote do T2). Sem resposta registrada; o K-659 espera.
5. **K-750:** a decisão 7a (texto "no trimestre") vale também para o O7? É regra de negócio; o K-675 (T4) segue sem esperar.
6. **K-660 (D10):** o "semestre anterior" do T5 é regra de negócio: sai do cartão e vira pergunta ao dono (a Obs do próprio cartão já diz isso).
7. **K-510:** anúncio de leitor de tela quando a seção inteira some (pergunta do UX).
8. **K-603:** vocabulário dos rótulos e das naturezas do T3 (perguntas do UX em aberto).
9. **K-626:** regra do O21 sem papel e do O20; depende também de consultas na homolog (pedido ao DevOps a escrever com o mesmo padrão da seção 1, só SELECT).
10. **K-618:** só vira pergunta se a data real das duas marcas do pedido 098 for diferente de 24/11 (propor ao dono uma marca de correção).
11. **P-112-L5-1** (K-529): a exceção de SLA é registrada por chamado? em qual campo? Fonte: o dono ou o processo do Acelerato.
12. **K-623(b):** quebrar a etapa de detecção "Desenvolvimento" em code review, testes e outras, se as colunas do BusinessMap permitirem; se mexer em regra, pergunta.
13. **K-593:** afrouxa a trava fora da produção; a decisão de 23/11 existe, mas o PR de L4/L5 volta ao dono como `afrouxa-regra` (parecer de segurança).
14. **K-627 (regra inviolável):** apontamento diário por pessoa bate na regra de nenhuma métrica individual. Não entra em onda. Decisão de 24/11 20:36 (pedido 113 linha 875): exceção só com o dono alterando o briefing e o `CLAUDE.md` (texto exato do time), desenho do arquiteto, parecer de segurança e LGPD. Fica como pergunta.
15. **K-598:** a Obs cita "a decisão 27" sem número que eu ache; conferir no Histórico do 113 antes de mandar o front.
16. **K-531** (endpoint exposto) e **K-146, K-183, K-577** (adiados para depois da produção, dono 25/11 12:40): a data da produção decide a onda 5.

Cartões que batem em regra inviolável: só o K-627. Nenhum cartão mistura BusinessMap com Acelerato; o K-714 (filtro de equipe do Acelerato) e o K-664 (Setor no Acelerato) ficam só no Acelerato.

## 4. Regras do plano
- Carga: 8 núcleos; no máximo **4 pacotes pesados ao mesmo tempo**. Pesado = suíte `.pg` com banco, migração, e2e ou build completo. Os demais (texto, vitest de unidade, documento, desenho) não contam, mas contam para o teto de **20 agentes e 12 branches abertas**.
- Corte por arquivo: cartões do mesmo pacote (coluna "Arquivos ou área" com o mesmo prefixo `P...`) vão ao mesmo agente, na mesma branch, um depois do outro. Pacotes por área: PB séries e O4/O18, PO1 e PO1F (O1 back e front), PT4 e PT4f, PT7, PSEI, PSBD, PS12F (Sustentação front: K-584, K-562, K-579), PSF, PE (Estratégico: K-731, K-741, K-740, K-735), PAPB (Apontamento back: K-720, K-742, K-743, K-599), PAPF (Apontamento front), PVG (Visão geral), PTXT e PSD (notas e `fraseDoMotivo.ts`), PMOB (K-533, K-537, K-539), PFILT, PHASH, PL3B, PTIPO, PFLAKY, PMET.
- Ordem: severidade alta primeiro, depois valor (o que destrava outros cartões, depois o que o dono pediu, depois o resto). Dependências "depois do K-x na develop" só liberam o cartão quando o K-x estiver mesclado.
- Previsão em dias: `estimado` (base: tamanho do escopo no cartão e o que já exigiu cartão parecido; **não medido** o cycle time por tamanho, porque o histórico não tem amostra de 20 por tamanho). Dias de trabalho do agente, não de calendário, sem contar fila de review, QA e merge.
- Fila de merge é o gargalo: a onda em curso tem cerca de 20 branches com pareceres (`medido`: `git for-each-ref refs/heads` mostra as branches ativas hoje); acima do teto de 12, nenhuma onda nova começa até caírem para 12 ou menos.

## 5. Ondas (resumo)
- **Em curso (onda 0)**: não reabrir. Ordem de mesclagem sugerida: K-621/K-670/K-737 (migração 0051/0052, trava a release do O1), K-679 e K-728 (PB, mudam O4 e O18 com marca T2.6), K-738 e K-695 (PT7), K-656 e K-657 (alta, PPF), K-668 B1 e B2, K-663, BA, K-711, e os grupos de front FA, FB, FD, FE, FF, K-680, K-684.
- **Onda 1** (alta e destravadores; 4 pesados: PT4, PSEI, PSBD, PE; leves: K-700, K-745, K-578, K-667, K-583, K-591, K-662 com K-616, K-664): cerca de 4 dias de calendário depois de caírem os merges de K-657 e K-679 (`estimado`).
- **Onda 2** (alta liberada e médios pesados; 4 pesados: PAPB (K-720, K-742), PT7 (K-696, K-674, K-704), PVG (K-686, K-734), PFLAKY (K-701, K-702)): cerca de 4 dias (`estimado`). Leves: K-612, K-699, K-584, K-655, K-658 (alta, depois do K-592 L11), K-665, K-215, K-237, K-685, K-713 (se a P-BD-2 vier).
- **Onda 3** (médios de front e texto, recomendados): cerca de 8 a 10 dias com 6 a 8 agentes leves (`estimado`); e2e pesado só K-643 e K-722 (nunca juntos).
- **Onda 4** (baixos, testes, documentos, DevOps menores): cerca de 3 dias (`estimado`).
- **Onda 5** (depois da produção ou com data): K-549 (dezembro, antes de 01/02/2027), K-146, K-183, K-577.
- **Sem onda** (esperam o dono ou o ambiente): classes e e f, guarda-chuvas K-669 e K-075.

## 6. Tabela por cartão
Classe: a já feito ou superado (prova na última coluna); b duplicado (junta); c pronto para fazer; d depende de outro cartão (qual está na última coluna); e depende de decisão do dono (pergunta na seção 3); f depende de ambiente, DevOps ou de quem tem o `.env` (pedido na seção 1). Onda "em curso" = já delegado no 118 ou com branch e pareceres. Ordenada por onda, depois severidade, depois ID.

| ID | Classe | Autor | Onda | Arquivos ou área | Severidade | Previsão (dias, estimado) | Prova, dependência ou observação |
|---|---|---|---|---|---|---|---|
| K-621 | c pronto | forge:node-backend | em curso | PO1 view de pessoas por time | alta | 0 | em curso: fix/118-k670-limite-o1; E4.3, E4.7, E4.12, E4.16; suíte pg 463 verdes (pedidos-assistente/k621-merge-ASSISTENTE-202203.txt); falta merge |
| K-656 | c pronto | forge:node-backend | em curso | PB séries mensais | alta | 0 | em curso: fix/115-b1a-meses-parciais (review e QA cc92502d2) |
| K-657 | c pronto | forge:node-backend | em curso | PT4 t4.ts | alta | 0 | em curso: fix/115-b3-t4-fila (review, QA e aceite 7bba0b974) |
| K-668 | c pronto | forge:software-architect | em curso | PAP AP-PROJETO | alta | 0 | em curso: fix/113-k668-ap-projeto-b1 e -b2 com review, QA e segurança; falta merge |
| K-670 | b duplicado | forge:node-backend | em curso | PO1 o1.ts | alta | 0 | junta no K-621/K-737: mesma branch fix/118-k670-limite-o1 (c3dedcfa8, 05ec32640), E4.16/E4.17 em curso; nada na develop ainda |
| K-671 | b duplicado | forge:node-backend | em curso | PT7 t7/t9/ei_fl2 | alta | 0 | junta no K-738 (decisão P-K671-1 = 1a; fix/118-k738-recorte-frente; E5.30, E5.41, revalidação E6.22) |
| K-679 | c pronto | forge:node-backend | em curso | PB biblioteca de séries | alta | 0 | em curso: fix/118-k679-data-entrega; E5.23, E5.31 (volta), revalidação E5.32/E5.33 (df41ea515); falta merge |
| K-680 | c pronto | forge:react-frontend | em curso | PFILT filtros a11y | alta | 0 | em curso: E5.3, E5.13, revalidação E5.15/E5.16 (a63de8f); falta merge no front |
| K-706 | c pronto | forge:node-backend | em curso | BA s4 | alta | 0 | em curso: fix/118-ba-sustentacao (a5f467c24); E6.16 a E6.18, volta E6.24, revalidação E6.26/E6.27 |
| K-728 | c pronto | forge:node-backend | em curso | PB O4 Bug interno | alta | 0 | em curso: fix/118-k728-o4-bug-interno; E5.34, E6.2 a E6.4; P-K728-1 aberta (O11 e T6) |
| K-738 | c pronto | forge:node-backend | em curso | PT7 t7/t9/ei_fl2 | alta | 0 | em curso: E5.30, E5.41, revalidação E6.22; falta merge |
| K-567 | c pronto | forge:software-architect | em curso | K-567 L3b varredura | média | 0 | em curso: feature/113-k567-l3b com pareceres de QA; desenho em c6e39df3c |
| K-663 | c pronto | forge:node-backend | em curso | PAL alertas de amostra pequena | média | 0 | em curso: fix/113-k663-alertas-amostra (review, QA e segurança); front espera a 0.7.0 |
| K-675 | c pronto | forge:react-frontend | em curso | PFD catalogo-metricas.ts | média | 0 | grupo FD (E6.33, E6.37) em curso; conferir com K-750 |
| K-681 | c pronto | forge:react-frontend | em curso | FB filtros | média | 0 | grupo FB (E6.34) em curso |
| K-682 | c pronto | forge:react-frontend | em curso | FA textos Operacional | média | 0 | grupo FA (E6.1) em curso, revalidação E6.23 |
| K-684 | c pronto | forge:react-frontend | em curso | PO3 histograma | média | 0 | em curso: E5.11, E5.20, E5.24, revalidação E5.28/E5.29 |
| K-687 | c pronto | forge:react-frontend | em curso | FB filtros | média | 0 | grupo FB (E6.34) em curso |
| K-689 | c pronto | forge:react-frontend | em curso | FB filtros | média | 0 | grupo FB (E6.34) em curso |
| K-695 | c pronto | forge:node-backend | em curso | PT7 t7.ts | média | 0 | em curso: fix/118-k695-t7-sem-projeto; E5.4 a E5.7 |
| K-709 | c pronto | forge:react-frontend | em curso | FE sustentação front | média | 0 | grupo FE (E6.6, E6.25) em curso |
| K-710 | c pronto | forge:react-frontend | em curso | FE sustentação front | média | 0 | grupo FE em curso |
| K-711 | c pronto | forge:node-backend | em curso | PS12 reincidência | média | 0 | em curso: fix/118-k711-reincidencia-s12 (a881c76df); E6.36, E6.42 |
| K-712 | c pronto | forge:node-backend | em curso | BA s12/o17 | média | 0 | em curso: fix/118-ba-sustentacao (81733699f, ddd1590ae) |
| K-717 | c pronto | forge:react-frontend | em curso | FE sustentação front | média | 0 | grupo FE em curso |
| K-721 | c pronto | forge:react-frontend | em curso | FF apontamento front | média | 0 | grupo FF (E6.12, E6.41) em curso |
| K-723 | c pronto | forge:react-frontend | em curso | FF apontamento front | média | 0 | grupo FF em curso |
| K-727 | c pronto | forge:react-frontend | em curso | FA textos Operacional | média | 0 | grupo FA (E6.1) em curso |
| K-729 | c pronto | forge:react-frontend | em curso | FD textos Tático | média | 0 | grupo FD em curso |
| K-730 | c pronto | forge:react-frontend | em curso | FF apontamento front | média | 0 | grupo FF em curso |
| K-736 | c pronto | forge:react-frontend | em curso | FD textos Estratégico | média | 0 | grupo FD em curso |
| K-737 | c pronto | forge:node-backend | em curso | PO1 o1.ts | média | 0 | em curso: E4.12 (de2565690), junto com K-621/K-670 |
| K-691 | c pronto | forge:react-frontend | em curso | FB filtros | baixa | 0 | grupo FB (E6.34) em curso |
| K-692 | c pronto | forge:react-frontend | em curso | FA textos Operacional | baixa | 0 | grupo FA (E6.1) em curso |
| K-697 | c pronto | forge:react-frontend | em curso | FD textos Tático | baixa | 0 | grupo FD (E6.33, E6.37) em curso |
| K-698 | c pronto | forge:react-frontend | em curso | FD textos Tático | baixa | 0 | grupo FD em curso |
| K-703 | c pronto | forge:react-frontend | em curso | FD textos Tático | baixa | 0 | grupo FD em curso |
| K-715 | c pronto | forge:react-frontend | em curso | FE sustentação front | baixa | 0 | grupo FE em curso |
| K-716 | c pronto | forge:react-frontend | em curso | FE sustentação front | baixa | 0 | grupo FE em curso |
| K-724 | c pronto | forge:react-frontend | em curso | FF apontamento front | baixa | 0 | grupo FF em curso |
| K-725 | c pronto | forge:react-frontend | em curso | FF apontamento front | baixa | 0 | grupo FF em curso |
| K-726 | c pronto | forge:react-frontend | em curso | FF apontamento front | baixa | 0 | grupo FF em curso |
| K-583 | c pronto | forge:ux-designer | 1 | texto do O26 sem pessoa | alta | 1.5 | fere a regra inviolável (nada de pessoa na métrica); texto e teste leve; vai cedo |
| K-591 | c pronto | forge:react-frontend | 1 | PFILT filtro setor e times | alta | 1.5 | correção do dono 23/11 marcada urgente; sem branch no git |
| K-662 | c pronto | forge:react-frontend | 1 | PO9F relógios do O9 | alta | 2 | mesma branch do K-616; testes passam a ver a API 0.6.0 |
| K-693 | d depende de cartão | forge:node-backend | 1 | PT4 t4.ts | alta | 2 | depois do K-657 B3 e do K-679 na develop (semana de 462 saídas) |
| K-705 | c pronto | forge:node-backend | 1 | PSEI ei-sust | alta | 3 | desenho E5.35 feito; decisão P-705-1 = 1a; a parte espera do solicitante espera a P-705-5 (aberta, ver decisões escondidas); K-717 (front) em curso |
| K-578 | c pronto | forge:tech-lead | 1 | publicar 0.7.0 | média | 0.5 | K-563 está em Pronto; libera K-579 e K-580; conferir se a 0.7.0 já saiu (K-663 cita 0.7.0 e há 0.8.0 em branch) |
| K-616 | c pronto | forge:react-frontend | 1 | PO9F package.json do front | média | 1 | mesma branch e mesmo agente do K-662 (sem isso o K-662 não vê a API 0.6.0) |
| K-664 | c pronto | forge:software-architect | 1 | discovery do filtro Setor no Acelerato | média | 2 | sem código; desenho antes (116 B1 e B2 em review) |
| K-667 | c pronto | forge:node-backend | 1 | contratos teste do §5 | média | 1 | trava a release dos tipos para a main; teste leve (unit) |
| K-694 | d depende de cartão | forge:node-backend | 1 | PT4 t4.ts | média | 2 | depois do K-693 (mesmo arquivo); K-657 trata o mínimo de 20 |
| K-700 | c pronto | forge:devops-engineer | 1 | scripts/test-pg.sh | média | 0.5 | repassar argumentos: cada .pg roda um arquivo e não a suíte inteira; reduz a carga de todas as ondas, por isso vai primeiro |
| K-707 | c pronto | forge:node-backend | 1 | PSBD s7 e acelerato | média | 2 | diagnóstico BD (E6.35) pronto; mesmo agente e branch do K-601 (s7.ts) |
| K-708 | c pronto | forge:node-backend | 1 | PSBD bases de S2 e S4 | média | 2 | diagnóstico BD pronto; mesmo agente do K-707 |
| K-741 | c pronto | forge:node-backend | 1 | PE e5 | média | 2.5 | decisão P-118-D; sem dependência de código aberta |
| K-745 | c pronto | forge:devops-engineer | 1 | lint do pre-push (cache do eslint) | média | 0.5 | economiza carga e rodadas vermelhas; vai cedo |
| K-658 | d depende de cartão | forge:react-frontend | 2 | PREG4A front | alta | 3 | depois do K-592 L11 (em andamento) e do K-616; checar duplicidade com K-639 |
| K-584 | c pronto | forge:react-frontend | 2 | PS12F FRASE_SEM_DADO_GENERICA | média | 1.5 | K-515 está em Pronto; primeiro do trio K-584, K-562, K-579 |
| K-612 | c pronto | forge:devops-engineer | 2 | CronJob da coleta | média | 0.5 | prioridade do dono sobre o backlog; backoffLimit 0 |
| K-655 | c pronto | forge:react-frontend | 2 | PAPF estado vazio | média | 1 | junto com o K-651 (Pronto); mesmo agente do FF |
| K-665 | c pronto | forge:ux-designer | 2 | discovery das preferências | média | 3 | ordem do dono; sem código; 117 B1 a B3 em curso |
| K-674 | d depende de cartão | forge:react-frontend | 2 | PT7 CartaoT7.tsx + API do T7 | média | 2 | depois do K-695 (mesmos arquivos); a API manda o id da frente (back primeiro, front depois) |
| K-685 | c pronto | forge:react-frontend | 2 | PSD fraseDoMotivo.ts | média | 1.5 | sem branch; mesmo agente do K-649, K-632 e K-628 (mesmo arquivo) |
| K-686 | c pronto | forge:node-backend | 2 | PVG Visão geral (back + front) | média | 1.5 | sem branch; K-734 vai junto (mesmos arquivos da Visão geral) |
| K-696 | d depende de cartão | forge:node-backend | 2 | PT7 t7/e5/ei_fl2 | média | 2 | diagnóstico E5.12 pronto (docs/tecnica/118-k696-diagnostico.md); depois do K-695; o conceito de concluído vem do K-740 |
| K-699 | c pronto | forge:devops-engineer | 2 | docs/devops/105-implantacao-vm.md | média | 0.5 | antes da release que levar o K-621 (marca T2.6 do O1) |
| K-701 | c pronto | forge:node-backend | 2 | PFLAKY desempenho.test.ts, preparar-versao.pg | média | 1.5 | confirmar se é instável ou defeito; mesmo agente do K-702 e do resto do K-611 |
| K-702 | c pronto | forge:node-backend | 2 | PFLAKY referencia-businessmap.pg CT-5 | média | 0.5 | data relativa no teste; mesmo agente do K-701 |
| K-713 | e depende do dono | forge:node-backend | 2 | PSBD s10 e s11 | média | 2 | depende da P-BD-2 (aberta 26/11 19:52); ver decisões escondidas |
| K-720 | c pronto | forge:node-backend | 2 | PAPB capacidade (back) | média | 1.5 | sem branch; mesmo agente do K-742 e do K-743 (capacidade e utilização) |
| K-731 | d depende de cartão | forge:software-architect | 2 | PE estratégico | média | 1 | depois do K-668 B1 na develop (branch fix/113-k668-ap-projeto-b1 com review, QA e segurança) |
| K-734 | c pronto | forge:node-backend | 2 | PVG Visão geral | média | 1.5 | junto com K-686; back e front |
| K-742 | d depende de cartão | forge:node-backend | 2 | PAPB apontamento completo | média | 2.5 | depois do K-668 na develop (B1 e B2 com pareceres) |
| K-215 | c pronto | forge:react-frontend | 2 | PSF recorte da Sustentação | baixa | 2 | a pergunta já foi respondida em 14/11 (P-K215-2 = a); front em feature/087-k215-recorte-sust (5e051a37) |
| K-237 | c pronto | forge:software-architect | 2 | docs/integracao | baixa | 0.5 | resultado do spike já em mãos (pedidos-assistente/dono-consultas-0953/k237.txt); sobra conferir block_reason e current_block_time |
| K-234 | c pronto | forge:node-backend | 3 | coleta BM CA-8 L3 e L4 | média | 3 | L1, L2 e 2b na develop (91afdd4f6, !208); L3 e L4 na fila do back |
| K-533 | c pronto | forge:react-frontend | 3 | PMOB fatias F1b, F4, F12, F14 | média | 5 | K-075 fecha com ele; mesmo agente das fatias, uma branch por fatia |
| K-537 | c pronto | forge:react-frontend | 3 | PMOB selo Atualizando | média | 2 | mesma pasta de CartaoMetrica.tsx; depois do K-533 F4 |
| K-539 | c pronto | forge:react-frontend | 3 | PMOB recomendados | média | 2 | A2 liberado: P-112-RESTAURAR = 10a (dono 22/11 06:19) |
| K-557 | c pronto | forge:devops-engineer | 3 | CI trava de versão | média | 1.5 | K-485 e K-551 em Pronto; CI com histórico da homolog |
| K-562 | c pronto | forge:react-frontend | 3 | PS12F CartaoS12 | média | 2 | K-515 em Pronto; UX fechou A1 a A7 (a6be4a659); depois do K-584 |
| K-566 | c pronto | forge:react-frontend | 3 | PFILT FiltroMulti.tsx | média | 1 | K-565 na develop; back e front |
| K-568 | c pronto | forge:software-architect | 3 | desenho do fora do recorte | média | 2 | desenho c6e39df3c; UX escreve o Como ler |
| K-579 | d depende de cartão | forge:react-frontend | 3 | PS12F sustentacao.tsx | média | 1 | depois do K-578 publicado; um agente com K-584 e K-562 |
| K-593 | c pronto | forge:software-architect | 3 | L4 e L5 da trava | média | 1.5 | L1 na develop (63575830b, !200); afrouxa regra fora da produção: parecer de segurança já exigido |
| K-598 | d depende de cartão | forge:react-frontend | 3 | PSF aviso SSSC | média | 1 | L1 na develop (6ebb1e901); a decisão 27 citada na Obs precisa ser conferida no Histórico do 113 |
| K-599 | d depende de cartão | forge:node-backend | 3 | PAPB tipo das horas | média | 1 | L3 na develop (cba483df7, !199); falta o contrato publicado e a tela |
| K-602 | c pronto | forge:react-frontend | 3 | PTXT notas.ts | média | 2 | mesmo agente do K-660 (mesmos arquivos de notas) |
| K-609 | c pronto | forge:node-backend | 3 | PO3 recomendados do O3 | média | 2 | back e metricas; a parte do Barras vai ao front junto com o K-637 |
| K-615 | d depende de cartão | forge:node-backend | 3 | toque-coleta.ts | média | 1 | confirmar depois do destrave da coleta (K-612 e o B3 do K-274) |
| K-618 | c pronto | forge:node-backend | 3 | marcas do pedido 098 | média | 0.5 | conferir a data real; só vira pergunta se for diferente |
| K-620 | c pronto | forge:software-architect | 3 | ver os cards no O12 e O10 | média | 2 | viabilidade; lista de card, nunca de pessoa (ADR 0020) |
| K-622 | d depende de cartão | forge:react-frontend | 3 | PO1F CartaoO1 | média | 0.5 | depois do K-621 na develop; mesmo agente do K-751 |
| K-623 | d depende de cartão | forge:software-architect | 3 | PO18 qualidade O18 | média | 2 | depois do K-679; branch feature/113-k623-o18-fora-b existe; (b) etapa de detecção depende do que o BusinessMap permite |
| K-630 | d depende de cartão | forge:react-frontend | 3 | PTIPO filtro de tipos | média | 2 | depois do back dos tipos (feature/113-tipos-nome-real, pacotes 0.8.0) |
| K-637 | d depende de cartão | forge:react-frontend | 3 | PO3 F3 do O3 | média | 1.5 | depois do K-684 na develop (mesmos arquivos do O3) |
| K-639 | d depende de cartão | forge:react-frontend | 3 | PSD K-592 L7 lote 2 | média | 1.5 | depois do lote 1 do K-592 (em andamento) |
| K-643 | c pronto | forge:react-frontend | 3 | PE2E COMP-01 do Estratégico | média | 1.5 | e2e pesado; falha também na develop do front |
| K-660 | c pronto | forge:react-frontend | 3 | PTXT notas.ts | média | 3 | D10 do T5 (semestre anterior) é regra de negócio: sai do cartão e vira pergunta |
| K-672 | d depende de cartão | forge:react-frontend | 3 | PAP CartaoDiario.tsx | média | 1 | depois do K-661 (mesmo arquivo, mesmo agente); K-661 já na homolog do front |
| K-688 | c pronto | forge:react-frontend | 3 | PTXT rótulos | média | 1 | sem branch; mesmo agente do K-682 depois do FA mesclado (rótulos e notas) |
| K-714 | d depende de cartão | forge:react-frontend | 3 | PSF filtro de equipe do Acelerato | média | 1 | depois do desenho do K-664 (mesmo filtro) e do K-215 |
| K-722 | c pronto | forge:react-frontend | 3 | PAPF desempenho da tela | média | 3 | medir antes (10 a 12 s com uma semana); pesado por medição em e2e |
| K-733 | c pronto | forge:node-backend | 3 | PSBD s6 | média | 1 | decisão do time (SU5 da simulação), não do dono; diagnóstico BD pronto |
| K-735 | c pronto | forge:node-backend | 3 | PE e1 | média | 1 | K-619 está em Pronto; mesma sequência do PE |
| K-739 | d depende de cartão | forge:react-frontend | 3 | PAPF tela do K-600 | média | 1 | depois do K-600 na develop (K-600 em Code review) |
| K-740 | d depende de cartão | forge:node-backend | 3 | PE e1/e4/ei_fl3 | média | 2 | depois do K-679 e do K-731 |
| K-743 | d depende de cartão | forge:node-backend | 3 | PAPB capacidade e utilização | média | 2 | depois do K-600 e do K-742 (mesmos arquivos) |
| K-751 | d depende de cartão | forge:react-frontend | 3 | PO1F CartaoO1 | média | 0.5 | depois do K-621/K-737 na develop e dos pacotes publicados; mesmo agente do K-622 |
| K-570 | c pronto | forge:node-backend | 3 | tipos de critério (acelerato) | baixa | 0.5 | K-235 L3 na develop (!196) |
| K-573 | d depende de cartão | forge:node-backend | 3 | coleta.ts, coleta-comando.ts | baixa | 2 | depois do K-234 L4 na develop (mesmos arquivos) |
| K-601 | c pronto | forge:node-backend | 3 | PSBD acelerato/s7.ts e testes | baixa | 1.5 | K-597 em Pronto; mesmo agente do K-707, depois dele |
| K-629 | c pronto | forge:react-frontend | 3 | tokens.css e tema.ts | baixa | 1 | F3 do O3 em curso |
| K-632 | c pronto | forge:react-frontend | 3 | PSD fraseDoMotivo.ts | baixa | 1 | mesmo agente do K-685 e K-649 |
| K-633 | c pronto | forge:node-backend | 3 | PMET o27.ts | baixa | 1 | biblioteca de cálculo (T2.5) |
| K-634 | d depende de cartão | forge:node-backend | 3 | PO1 docs/api e o1.ts | baixa | 0.5 | depois do K-621 na develop (mesmo o1.ts) |
| K-635 | c pronto | forge:node-backend | 3 | PMET relógios testes | baixa | 1.5 | K-619 em Pronto |
| K-636 | d depende de cartão | forge:node-backend | 3 | PTIPO testes de tipos | baixa | 1.5 | depois dos tipos na homolog (feature/113-tipos-nome-real) |
| K-638 | c pronto | forge:react-frontend | 3 | PTXT K-605 L1 | baixa | 1 | testes do seletor de histograma |
| K-640 | c pronto | forge:react-frontend | 3 | PTXT K-605 L4 | baixa | 1 | mesmos arquivos de notas do K-660 |
| K-641 | c pronto | forge:react-frontend | 3 | PTXT EI-FL1 | baixa | 1 | mesmos arquivos de notas |
| K-642 | c pronto | forge:ux-designer | 3 | frase do O1 sem limite | baixa | 0.5 | decisão de UX |
| K-677 | d depende de cartão | forge:react-frontend | 3 | PT4f CartaoT4.tsx | baixa | 0.5 | depois do K-657 B3 (mesmo CartaoT4.tsx) |
| K-704 | d depende de cartão | forge:node-backend | 3 | PT7 testes e biblioteca-de-calculo.md | baixa | 1 | depois do K-695 na develop |
| K-719 | d depende de cartão | forge:react-frontend | 3 | PFILT filtros | baixa | 0.5 | depois do K-680 na develop (mesmos arquivos) |
| K-746 | d depende de cartão | forge:node-backend | 3 | PT7 testes O4 e T7 | baixa | 1 | depois do K-738 e do K-728 na develop |
| K-748 | c pronto | forge:ux-designer | 3 | BadgeBase selo de amostra | baixa | 1 | UX decide o texto; depois o front |
| K-749 | c pronto | forge:react-frontend | 3 | PSF âncora e foco | baixa | 1 | sem branch; mesmo agente do FE depois do merge |
| K-752 | d depende de cartão | forge:node-backend | 3 | PO1 teste do piso | baixa | 0.5 | depois do K-621 na develop |
| K-753 | d depende de cartão | forge:react-frontend | 3 | PSF S12 e S8 texto | baixa | 0.5 | depois do K-711 na develop |
| K-690 | c pronto | forge:react-frontend | 4 | CSS aviso de calibração | média | 0.5 | quebra em 375 px; um arquivo de estilo |
| K-525 | c pronto | forge:qa-engineer | 4 | e2e GraficoBase | baixa | 1 | tela com mais de 20 linhas existe (K-625) |
| K-553 | c pronto | forge:node-backend | 4 | O22 recomendados | baixa | 1 | K-545 em Pronto |
| K-554 | c pronto | forge:node-backend | 4 | runbook-coleta-diaria.md | baixa | 0.5 | K-530 em Pronto; só documento |
| K-555 | c pronto | forge:node-backend | 4 | PHASH hashesFixados.test.ts | baixa | 0.5 | K-517 fechado; mesmo agente do K-556 |
| K-556 | c pronto | forge:node-backend | 4 | PHASH lista FILHO | baixa | 1 | K-544 em Pronto |
| K-559 | c pronto | forge:node-backend | 4 | teste pg da varredura | baixa | 0.5 | K-530 em Pronto |
| K-560 | c pronto | forge:tech-lead | 4 | testes da trava de versão | baixa | 1.5 | K-551 em Pronto |
| K-561 | d depende de cartão | forge:react-frontend | 4 | e2e mob-links-toque | baixa | 1 | depois do K-543 (Code review) |
| K-575 | c pronto | forge:react-frontend | 4 | e2e b12-fluxo e intensivo | baixa | 0.5 | K-572 está em Pronto |
| K-580 | c pronto | forge:node-backend | 4 | teste de rota do O17 | baixa | 0.5 | K-563 em Pronto |
| K-581 | c pronto | forge:software-architect | 4 | ADR 0038 recomendados | baixa | 1.5 | só documento |
| K-582 | c pronto | forge:ux-designer | 4 | docs de UX | baixa | 1 | K-576 está em Pronto |
| K-585 | c pronto | forge:qa-engineer | 4 | docs/qa e package.json | baixa | 1 | K-577 L1 na develop |
| K-607 | c pronto | forge:node-backend | 4 | server coleta.ts e config.ts | baixa | 1 | teste e tipo de retorno |
| K-608 | c pronto | forge:qa-engineer | 4 | e2e comentários | baixa | 0.3 | só comentário |
| K-610 | c pronto | forge:devops-engineer | 4 | docs/devops | baixa | 1 | conferir a forma do pod (a consulta pode ser nossa: ver pedido K-213) |
| K-617 | c pronto | forge:software-architect | 4 | regex do centro de custo e doc | baixa | 1 | um arquivo de regra e um documento |
| K-645 | d depende de cartão | forge:node-backend | 4 | PL3B varredura testes | baixa | 0.5 | depois do K-567 L3b mesclado; mesmo agente de K-646 e K-647 |
| K-646 | d depende de cartão | forge:node-backend | 4 | PL3B varredura testes | baixa | 0.5 | depois do K-645 |
| K-647 | d depende de cartão | forge:node-backend | 4 | PL3B varredura contagem | baixa | 0.5 | depois do K-646 |
| K-648 | d depende de cartão | forge:react-frontend | 4 | foraDoRecorte.ts | baixa | 0.5 | depois do K-568 |
| K-649 | c pronto | forge:react-frontend | 4 | PSD fraseDoMotivo.ts | baixa | 0.5 | K-628 está na develop do front |
| K-650 | c pronto | forge:node-backend | 4 | coleta-comando.ts | baixa | 1 | K-274 B2 na homolog; aperta a regra |
| K-673 | c pronto | forge:react-frontend | 4 | PAP CartaoKpis.tsx | baixa | 0.5 | só teste; mesmo agente do K-672 |
| K-676 | c pronto | forge:react-frontend | 4 | PT4f testes T5 e chip T7 | baixa | 1 | mesmo agente do K-677 |
| K-678 | c pronto | forge:software-architect | 4 | ADR 0003 linha 134 | baixa | 1 | só documento; sem teste pesado |
| K-744 | c pronto | forge:devops-engineer | 4 | .gitignore dos dois repositórios | baixa | 0.3 | DevOps; sem teste pesado |
| K-549 | c pronto | forge:node-backend | 5 (depois da produção) | O26 fatias T0 a H | média | 8 | P1 a P3 respondidas 22/11; código em dezembro, antes de 01/02/2027 (Obs) |
| K-146 | d depende de cartão | forge:tech-lead | 5 (depois da produção) | deps eslint 10 e TypeScript 6 | baixa | 2 | adiado para depois da produção (dono 25/11 12:40) |
| K-183 | d depende de cartão | forge:tech-lead | 5 (depois da produção) | pnpm-workspace.yaml | baixa | 0.3 | adiado para depois da produção; depende de versão publicada de jspdf e mermaid |
| K-577 | d depende de cartão | forge:software-architect | 5 (depois da produção) | ADR 0038/0034 e retirada do web/ | — | 3 | adiado para depois da produção (Obs) |
| K-659 | e depende do dono | forge:react-frontend | — | PT2 t2.ts e CartaoT2.tsx | alta | 1 | ordens do dono em conflito sobre a Fila (decisão de 09:30 contra a ordem de 20:45); ver decisões escondidas |
| K-732 | b duplicado | forge:node-backend | — | — | alta | 0 | junta no K-656 (mesma raiz: o mês parcial inicial some); K-656 B1a em fix/115-b1a-meses-parciais |
| K-211 | f depende de ambiente/DevOps | forge:node-backend | — | dev/ops: V1 e V2 do K-211 | média | 2 | plano aprovado E2.513; V1 e V2 são consultas do DevOps (docs/devops/ f1e0caa6d) |
| K-213 | e depende do dono | forge:software-architect | — | Apontamento qualidade | média | 0.5 | pergunta ao dono abaixo (resultado do D1 em mãos) |
| K-471 | f depende de ambiente/DevOps | forge:node-backend | — | dev/ops: ref_coluna | média | 1 | GRANT por coluna já na develop (2be27e48d); falta só a consulta do dono |
| K-510 | e depende do dono | forge:ux-designer | — | anúncio de seção inteira oculta | média | 1 | pergunta ao dono (anúncio quando a seção inteira some) |
| K-529 | f depende de ambiente/DevOps | forge:node-backend | — | dev/ops: tabela do Acelerato | média | 1 | pedido ao DevOps abaixo; premissa do cartão (API) está velha: ADR 0023 lê a tabela MySQL |
| K-531 | f depende de ambiente/DevOps | forge:node-backend | — | dev/ops: webhook do BusinessMap | média | 3 | pedido ao DevOps abaixo; mexe em infraestrutura exposta |
| K-603 | e depende do dono | forge:ux-designer | — | rótulos do T3 e vocabulário | média | 1 | perguntas do UX ao dono em aberto |
| K-626 | e depende do dono | forge:node-backend | — | PO21 o21/o20 | média | 2 | regra depois das perguntas e das consultas na homolog; ver decisões escondidas |
| K-666 | b duplicado | forge:node-backend | — | — | média | 0 | junta no K-661 (mesma linha capacidade.ts:82); se a homolog do K-661 não cobriu, o Jarvis reabre como K-720 |
| K-427 | f depende de ambiente/DevOps | forge:node-backend | — | dev/ops: smoke 200/421 | baixa | 0.5 | testes e ADR na develop (ff62b9646, !36); falta o smoke no ambiente |
| K-750 | e depende do dono | forge:react-frontend | — | catalogo-metricas.ts, notas.ts do O7 | baixa | 0.5 | pergunta ao dono: a 7a vale para o O7? |
| K-075 | d depende de cartão | forge:react-frontend | — | guarda-chuva MOB | — | — | fecha com a última fatia do K-533 |
| K-274 | a já feito | forge:software-architect | — | — | — | 0 | candidato a fechar: B2 na homolog e B3 rodado (T-B3.1 verde) pela Obs; Jarvis decide a coluna |
| K-517 | a já feito | forge:node-backend | — | — | — | 0 | fechado: test na develop 1f6a58d6f (K-517) |
| K-564 | a já feito | forge:ux-designer | — | — | — | 0 | fechado: docs na develop 683f64188 (K-564, F11 e MOB-CA-6) |
| K-565 | a já feito | forge:react-frontend | — | — | — | 0 | fechado: fix na develop b99fd10b7 (K-565); o front, se existir, vai no K-566 |
| K-569 | a já feito | forge:node-backend | — | — | — | 0 | fechado: feat na develop fd27c0ddc (reconciliação conta arquivados e descartados desde 01/01/2025) |
| K-571 | a já feito | forge:node-backend | — | — | — | 0 | fechado: fix na develop 892f68c74 (K-571, decisão 29a) |
| K-611 | a já feito | forge:node-backend | — | — | — | 0 | fechado: T6 dividido na develop (527c29ac2, !210); o desempenho do mock fica como está (Obs) |
| K-613 | a já feito | forge:node-backend | — | — | — | 0 | fechado: fix na develop dba86b9b1 (K-613, 2026-11-24) |
| K-614 | a já feito | forge:node-backend | — | — | — | 0 | fechado: fix na develop c7f938d1c (K-614, 2026-11-24) |
| K-625 | a já feito | forge:react-frontend | — | — | — | 0 | fechado pela Obs: na develop do front (!147); não verificável aqui (outro repositório) |
| K-627 | e depende do dono | forge:jarvis | — | — | — | — | regra inviolável (métrica individual): fica como pergunta (decisão do dono 24/11 20:36, pedido 113 linha 875); nada de código antes do parecer |
| K-628 | a já feito | forge:react-frontend | — | — | — | 0 | fechado pela Obs: na develop do front (!156); não verificável aqui |
| K-631 | a já feito | forge:node-backend | — | — | — | 0 | fechado: fix na develop c17f13b81 (K-631, 2026-11-25) |
| K-661 | a já feito | forge:react-frontend | — | — | — | 0 | candidato a fechar: na homolog do front (deploy 9674) pela Obs; o K-666/K-672 seguem |
| K-669 | d depende de cartão | forge:software-architect | — | guarda-chuva do 118 | — | — | fecha com a retrospectiva do 118 (passo novo); não entra em onda |
| K-683 | a já feito | forge:react-frontend | — | — | — | 0 | fechado pelo título e pela Obs; prova: K-747 (leitura trocada, diagnóstico E6.10/E6.13) |
| K-718 | a já feito | forge:node-backend | — | — | — | 0 | fechado pelo título: servidor coerente (review E5.17); a correção é o K-684 |
| K-747 | a já feito | forge:node-backend | — | — | — | 0 | fechado: título e Obs (leitura trocada, 27/11); o ajuste de leitura é o K-748 |

## 7. Para o Jarvis conferir antes de mover cartão
1. Apagar o bloco repetido K-705 a K-716 da Entrada (12 linhas) e corrigir a contagem de 191 para 179.
2. Antes de fechar os de classe a, repetir o comando de prova: `git log develop --oneline --grep=<id>` ou a Obs do cartão. K-625 e K-628 só pela Obs.
3. K-215 e K-213 saem do Bloqueado só depois da resposta do dono (K-213) ou já (K-215, decisão de 14/11).
4. Os pedidos D-1 a D-4 e as perguntas P-K213 e P-K215 vão ao dono nesta ordem.
