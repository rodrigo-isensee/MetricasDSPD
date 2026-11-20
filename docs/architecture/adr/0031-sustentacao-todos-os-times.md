# 0031 - Sustentação com todos os times do Acelerato

Estado: vigente desde 2026-11-19 na homologação (decisões do dono de 2026-11-12 e 2026-11-19, pedido 098; recorte na `develop` pelo lote A2). Produção: com a release do 098, pela P-098-V0 (aberta). Data: 2026-11-19.
Propósito: registrar a população nova da Sustentação (todos os times do tipo DSPD - SSSC nas organizações 3 e 13) e o vocabulário que ela exige, revendo a D-8 e a população "DSPD-SSSC" do briefing. Público: node-backend, react-frontend, ux-designer, security-engineer, qa-engineer, tech-lead. Revisão: 2026-12-19.

- Pedido: `docs/pedidos/098-acelerato-todos-os-times.md` (E1.35). Plano: `docs/architecture/features/098-plano.md` (§1, §2 e linha A1). Desenhos: `docs/architecture/098-d3-vocabulario.md` e `docs/architecture/098-de-para-categorias-etapas.md`.
- **Revê:** a D-8 (plano do 056, §0: tipo DSPD - SSSC, organizações do DSPD e as equipes SSSC TOTVS, SSSC SENIOR e SSSC FLUIG) e a população "DSPD-SSSC" do briefing (§3.2, bloco "população DSPD-SSSC", e §5, "views com o recorte DSPD-SSSC").
- **Complementa:** ADR 0023 §5 (filtro de origem por chave). O mecanismo não muda; mudam só as listas `tipo_recorte`, `organizacao_recorte` e `equipe` que o filtro lê.
- Listas: `docs/architecture/fontes/acelerato-dominio.json` (dado) e `docs/architecture/fontes/acelerato-listas.md` §4 a §8, §10 e §12 (texto).

## Contexto
- Até o 098, a coleta do Acelerato aceitava só o tipo 23 (DSPD - SSSC), a organização 3 e as equipes 7, 9 e 332 (D-8). O dono pediu todos os times (pedido 097, 2026-11-11, "2-A").
- O briefing define a população "DSPD-SSSC" como `organizacao = 'DSPD Sustentação'`, `tipo = 'DSPD - SSSC'` e `equipes IN ('SSSC TOTVS', 'SSSC SENIOR', 'SSSC FLUIG')`. Pela regra do `CLAUDE.md`, mudar essa população é decisão do dono, não inferência.
- A coleta 10 da homologação (2026-11-19, já com o recorte do A2) leu 6343 chamados, 1197 novos, 0 fora do recorte e 628 chamados do tipo 23 e das equipes do recorte em organizações fora da 3 e da 13. Ela também mostrou o vocabulário incompleto: prioridade fora da escala P em 16,3% dos chamados e categoria fora do domínio em 11,3% (`098-d3-vocabulario.md` §1).

## Decisão

### 1. População (recorte)
| Lista | Antes (D-8) | Agora | Decisão do dono |
|---|---|---|---|
| Tipo (`tipo_recorte`) | 23, DSPD - SSSC | igual | P-098-1 = (a), 2026-11-12 |
| Organização (`organizacao_recorte`) | 3 | 3 e 13 (UNIFIQUE - DSPD - INTERNO); a 8 (ESCRITÓRIO DE PROJETO) fica fora | 6 (6a), 2026-11-12 15:32 |
| Equipe (`equipe`) | 7, 9 e 332 | as 20 equipes do tipo 23, sem REMOVER EQUIPE e 00. Geral | P-098-1 = (a); P-110-40 |
| Chamados do tipo 23 fora das organizações 3 e 13 | contados, fora | continuam fora e contados (`fora_organizacoes_recorte`; 628 na coleta 10) | P-098-3 = A, 2026-11-19 16:22 |

- O rótulo de cada lista é o texto exato da origem, com o espaço do fim quando existe (equipe 103, E1.24 e decisão de 2026-11-19 14:52).
- **Série histórica:** recalculada inteira pelo recorte novo, com a marca `098:recorte-todos-os-times` na data do `ac:ref-sync` que troca o recorte em cada ambiente (decisão 11, T2.6). A releitura completa vem do `pnpm coleta ac --reconhecer-mudanca` (o `recorte_sha256` muda) e só acrescenta versões.
- O painel da Sustentação com os times novos está liberado (P-098-3 = A). Equipe continua só filtro: nenhuma série, ranking ou comparação por time.

### 2. Vocabulário dos times novos
| Assunto | Regra | Decisão | Marca (T2.6) |
|---|---|---|---|
| Prioridade | SSSC - PADRAO, PROJETO NOVA ERA - PADRÃO e CONTABILIDADE - PADRÃO valem P4, como NORMAL, com o prazo da matriz do DSPD. As demais prioridades fora da escala P e das famílias da D-12 ficam nulas e contadas (`prioridade_fora_da_escala_p`) | P-098-V1 = A, 2026-11-19 17:00 | `098:vocabulario-times-novos` |
| Categoria | entram as categorias devolvidas pelo recorte, menos teste, pessoa ou cliente (regra de 2026-10-31); TESTADEV444 fica fora | regra já decidida | `098:vocabulario-times-novos` |
| Etapa de trabalho | Em Desenvolvimento, Em Preparação, Code Review, Em Testes, Projeto em Execução, Validação DSPD SSVO e as parecidas (Em Preparação HML, Em Preparação Produção, Em Testes HML, Enviar Comunicação, Anexar Evidências de Testes, Preparar RDM, Em Elaboração) contam como tempo do time | Q1 (P-098-V3a) = A, 17:02; etapas parecidas = A, 17:22 | `098:vocabulario-etapas-times-novos` |
| Etapa de entrada | Nova GMUD e To-Do são fila inicial, como Novo | Q1 = A | idem |
| Etapa de fim | Projeto Concluído e Não Aprovado / Cancelado param o relógio, como Concluído | Q1 = A | idem |
| Espera | Aguardando Atualização, Aguardando RDM, Aguardando Teste e Aguardando Execução não pausam o prazo; ficam como espera não decidida, separadas na espera invisível, como Aguardando Mudança e Aguardando Aprovação | Q2 (P-098-V3b) = A, 17:04 | idem |
| Grafias | BackLog, Aguardando aprovação, Em validação e Em Analise entram como linhas próprias, com a classe do nome já aceito (a biblioteca compara sem caixa) | regra já decidida (`098-d3-vocabulario.md` §3.2) | `098:vocabulario-times-novos` |

### 3. Incidente
Regra do dono (2026-11-19 17:23), literal no pedido: **incidente é só o chamado da organização DSPD Sustentação (organização 3) com a categoria do time e a subcategoria INCIDENTE; fora isso não é incidente.**
- Hoje isso são as categorias com prefixo `SSSC-I-` e `SSSC-I ` (`natureza_prefixo`). Só elas alimentam os painéis de incidente (S8 e O17).
- Não são incidente: SSSC-DEV-INCIDENTE-PROTHEUS (Q3 = A, 17:22) e as demais de desenvolvimento (DEV, BUG, MELHORIA, FEATURE), mudança (GMUD, RDM), atualização, administração e as requisições.
- Os incidentes dos demais times virão na organização 3, com a categoria do time e a subcategoria INCIDENTE, e entram pela mesma regra: o prefixo de incidente do time entra em `natureza_prefixo` quando aparecer na origem, pela grafia exata, por `ac:ref-sync` (versão de critério, decisão P-E3-1), sem pergunta nova ao dono.
- **Lacuna a fechar (código, fora deste lote):** a natureza é calculada só pelo prefixo da categoria (`naturezaDaCategoria`, `server/src/modulos/acelerato/normalizador.ts:36`), sem olhar a organização. Um chamado da organização 13 com categoria `SSSC-I-` contaria como incidente, o que a regra do dono não permite. Antes de corrigir, o time confere com uma consulta só de leitura se esse caso existe; se existir, a correção aplica a regra já decidida (natureza incidente só na organização 3) e é mudança de critério com marca (T2.6).

### 4. O que fica aberto
- **P-098-V0:** se a produção espera o vocabulário com prioridade e categoria fora do domínio em até 5% numa coleta de homologação (recomendação A do `098-d3-vocabulario.md` §3.1).
- **P-098-V4 (workflows novos):** os nomes de workflow dos times novos ficam fora de `descricao_workflow` (19 nomes, sem mudança); o `fluxo` nulo tira o chamado do S11, com contagem. Nenhum entra em `fluxo_proc` (S5 a S7) sem o dono.
- **P-098-V5:** chamados sem etapas (373 na coleta 10) têm a causa na origem; o código não muda.

## Alternativas
- **Manter a D-8 (só as 3 equipes SSSC):** recusada pelo dono ("2-A", 2026-11-11).
- **P-098-1 (b), todos os tipos e times das organizações do DSPD:** traria tipos de chamado que o briefing não descreve, com vocabulário próprio; o dono escolheu (a).
- **P-098-1 (c), todo o Acelerato:** traria organizações clientes, contra a minimização da ADR 0020 e da ADR 0023 §5.
- **Incluir a organização 8:** fora pela decisão 6.
- **Equipes REMOVER EQUIPE e 00. Geral:** entrariam pela literalidade de "todos", sem chamado em 12 meses; fora pela P-110-40.
- **Recalcular só daqui em diante:** deixaria a série com dois recortes sem marca de corte; o dono escolheu a série inteira (11a).
- **Natureza por palavra "INCIDENTE" no nome da categoria:** pegaria SSSC-DEV-INCIDENTE-PROTHEUS e contaria o mesmo problema duas vezes; recusada (Q3 = A e regra de 17:23).

## Consequências
- **Melhora:** a Sustentação mostra todos os times do DSPD na fila de sustentação, com uma só população e um só vocabulário, sem cálculo novo (a biblioteca T2.5 recebe a população nova; a fórmula não muda).
- **Piora:** o histograma e os percentis passam a juntar times com fluxos diferentes (desenvolvimento, mudança, sustentação). Filtrar por equipe continua possível; abaixo de 20 itens, a estatística não é publicada.
- **A manter:** cada valor novo da origem entra só pela lista, com revisão de nome de pessoa ou cliente (CP-pessoa, `security-engineer`); valor fora da lista fica nulo e contado. O texto do recorte na tela (A3, `ux-designer`) não lista equipes nem diz "SSSC" fixo.
- **Não muda:** a allow-list da coleta, as colunas lidas, o SQL versionado, BusinessMap e Acelerato separados, nenhuma métrica proibida.
- **Afrouxa?** Não. Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai. A população do briefing muda por decisão do dono, registrada aqui e nas marcas T2.6.

## Por que o existente não basta
Não se aplica: nenhum mecanismo novo. O recorte e o vocabulário usam as listas de `ref_dominio`, o `ac:ref-sync`, o reconhecimento de mudança e as versões de critério que já existem (ADR 0023; `acelerato-listas.md`, preâmbulo).

## Critério de reversão
Na coleta com releitura depois do vocabulário (passo A4 do plano 098, homologação), `fora_dominio_categoria` ou `prioridade_fora_da_escala_p` acima de 5% dos chamados lidos (R1 do plano 098). Nesse caso a produção não recebe o recorte novo, e o dono decide entre completar o vocabulário ou voltar o recorte pelo `ac:ref-sync` (P-098-V0).

## Leituras
| Data | Medida | Veredito (manter, ajustar, reverter) |
|---|---|---|
| 2026-11-19 | Coleta 10 (homologação, antes do vocabulário): prioridade fora da escala P 16,3%, categoria fora do domínio 11,3% | ajustar: vocabulário partes 1 e 2 (E1.30 e E1.31); painel liberado pelo dono (P-098-3 = A) |
| (A4) | Coleta com releitura depois do vocabulário: as duas proporções | pendente |
