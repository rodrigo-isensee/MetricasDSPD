# Pacotes para a meta das 12h (E6.247, pedido 118)

Autor: agile-coach. Gerado em 2026-11-27 (manhã). Só leitura: nenhum cartão movido, nada commitado. Marca (R-DECISAO): contagens `medido` (script sobre `meta-08h-base.txt` e o `KANBAN.md`, sem fetch; develop do back `origin/develop` 2edafccde); "na homologação ou aprovado em fila" é `estimado` (base: placar das 07:38, `fila-27-11-manha.md` e `pacotes-noite.md`, sem consulta ao GitLab); arquivos do front são `estimado` (o front não está nesta máquina; caminhos vêm do texto dos cartões).

Nota sobre a base: o arquivo tem 197 IDs (a meta de 99 é a metade, como diz o cabeçalho do placar). Dos 197: 81 estão na homologação ou aprovados em fila, 15 em Pronto, 14 em andamento/Code review/QA, 8 Bloqueado; restam **79**.

## 1. Os 79 que faltam

### Pronto para começar (30)
K-525, K-557, K-560, K-561, K-562, K-579, K-581, K-582, K-585, K-602, K-608, K-610, K-617, K-629, K-638, K-639, K-640, K-645, K-646, K-647, K-665, K-666, K-675, K-677, K-678, K-702, K-716, K-722, K-749 e K-510 (só a parte sem a pergunta ao dono do anúncio de seção).
Observações: K-702 e K-665 são "conferir e fechar" (K-702: causa resolvida no K-668 B1, já na homolog; K-665: o 117 B1/B2 já publicou as preferências); K-645 a K-647: o L3b da varredura já está na develop (K-530, dee3ecaf3), logo a dependência caiu; K-722 precisa do ambiente com banco (medir a API), não entra em pacote.

### Com dependência (34)
- Esperam cartão em lote (K-621, K-728, K-679, K-695, K-600 modos, K-668 B2, K-711, 0.9.0, grupo FB/FE): K-634, K-686, K-693, K-694, K-696, K-704, K-674, K-739, K-742, K-743, K-746, K-750, K-751, K-752, K-753, K-755, K-759, K-760, K-761, K-719, K-731, K-740, K-735.
- Esperam contrato, tipos ou notas: K-630, K-636, K-641, K-648, K-568, K-573 (K-234 L4, bloqueado), K-708 (BA/K-706 em s4), K-714 (K-664, K-621), K-732, K-734 (sem diagnóstico).
- Parciais com resto conflitante: K-533 (F4, F12, F14), K-620 (front), K-660 (Operacional), K-599 (rodar comando na homolog).

### Não começam (15)
Espera do dono ou condicionados: K-539, K-615, K-616 (provável superado pelo K-772), K-618 (pergunta), K-627, K-754, K-757. Guarda-chuva ou adiados: K-075, K-146, K-549, K-577, K-669 (e K-531/K-529 etc. já Bloqueado).

## 2. Pacotes (um autor, uma branch, um repositório, sem tocar arquivos das branches em fila)

Back = este repositório (inclui `docs/`, `e2e/`, `tools/`, `scripts/`); front = repositório do front (remoto gitlab-front). Cada um com 1 commit por cartão. Teste de cada pacote: o leve do cartão; pesado (pg, playwright) um por vez.

### P12-1 qa-docs-e2e (qa-engineer, back) — 4 cartões
Branch sugerida `test/118-p12-1-qa-docs-e2e`. Arquivos de e2e e docs/qa; nenhum na fila (K-543 já na develop do front).
| Cartão | Entregar (uma linha) | Arquivos |
|---|---|---|
| K-608 | Tirar a redação repetida do comentário e a referência ao stub nos 4 specs | `e2e/tests/motivo-nao-classificado-075-l5a.spec.ts`, `o17-sistema-qa`, `sem-zero-ajuste-069-l9a`, `referencia-completa` |
| K-585 | Roteiros de QA citam `tools/fronteiras`; corrigir `package.json:16` (`&&bash`) e a citação em `112-k174-docs-contratos-carga.md:53,160`; caso das isenções | `docs/qa`, `package.json`, `docs/architecture/112-k174-...` |
| K-525 | Spec e2e de rolagem do `GraficoBase` com axe `scrollable-region-focusable`, Tab e 375 px | novo spec em `e2e/tests/` (pesado) |
| K-561 | Varredura de toque de 44 px inclui Resumo de /operacional, /estrategico, /sustentacao, /apontamento | `e2e/tests/mob-links-toque-k444.spec.ts` (pesado) |

### P12-2 varredura-testes (node-backend, back) — 3 cartões
Branch `test/118-p12-2-varredura`. Só teste e guardas do L3b; o K-559 (PN-1) mexe no `.pg` de entrada, arquivo diferente.
| Cartão | Entregar | Arquivos |
|---|---|---|
| K-645 | Teste do repasse de erro que não é `ErroBusinessMap` (mata M6) | `server/src/modulos/businessmap/varredura.ts` e teste |
| K-646 | Uma afirmação a mais no teste da guarda `!conferenciaFalhou` (:327 e :337) | idem |
| K-647 | Contagem `varredura_excluido_detectado`: lidos = inseridos + já existentes, com teste | idem |

### P12-3 docs-arquitetura (software-architect, back) — 3 cartões
Branch `docs/118-p12-3-arquitetura`. Só `docs/architecture` e uma regex.
| Cartão | Entregar | Arquivos |
|---|---|---|
| K-678 | Achar quem consumiu a folga do F6 (13,24 para 3,33 KB) e atualizar a ADR 0003 (:134); build do front é pesado | `docs/architecture/adr/0003-*` |
| K-581 | Resolver os recomendados da ADR 0038 (L7a/L7b, oráculos L2, L5b, L6, mmdc) | `docs/architecture/adr/0038-*` |
| K-617 | Regex do centro de custo `^[1-9]\d{0,9}$` e a frase de governança em `docs/architecture`; conferir antes se o K-600 L10 (Code review) não toca o JSON | `businessmap-dominio.json`, `docs/architecture` |

### P12-4 ux-docs (ux-designer, back) — 3 cartões
Branch `docs/118-p12-4-ux`. Só `docs/ux`.
| Cartão | Entregar | Arquivos |
|---|---|---|
| K-582 | `design-system.md:50` cita `data-link-em-frase` e A11Y-13; alvo por ponteiro e não por largura nas especificações citadas | `docs/ux/design-system.md`, `dashboard-metricas`, `sustentacao-no-operacional`, `preferencias-metricas/02-definicao.md` |
| K-510 | Texto das ações A2 a A5 (foco, 44 px, anúncio fica como pergunta ao dono) | `docs/ux` |
| K-665 | Conferir se o 117 B1/B2 cobre a escolha exibida/complementar; fechar com a evidência ou anotar o que falta | `docs/ux/preferencias-metricas` |

### P12-5 front-textos-isolados (react-frontend, front) — 4 cartões
Branch `fix/118-p12-5-textos`. Começa já se os arquivos não estão no lote dos 20 (conferir com `git diff --name-only` do lote; `estimado`).
| Cartão | Entregar | Arquivos |
|---|---|---|
| K-675 | `catalogo-metricas.ts:83` e `:177`: trocar "no acumulado do trimestre" pela decisão 7a (K-750 mexe no catálogo, em espera) | `catalogo-metricas.ts` e teste |
| K-677 | Leitura do T4: singular quando a vazão mediana é 1 | notas/cartão do T4 e teste |
| K-716 | S7: "chamados" contra "incidentes" e a frase "todas as naturezas" | texto do S7 e teste |
| K-629 | Tokens de rampa sequencial para o O8 (depende da feature/113-cores-solidas (tema.ts e tokens.css) e do contrato da rampa, decisão de UX) | `tokens.css`, `tema.ts` |

### P12-6 devops-trava (devops-engineer, back) — 3 cartões
Branch `chore/118-p12-6-trava`. Só depois de K-700, K-745 e K-699 mesclados (hoje em Code review; mesmos scripts e `105-implantacao-vm.md`).
| Cartão | Entregar | Arquivos |
|---|---|---|
| K-557 | Trava de versão dos contratos no pronto/pre-push e no CI, com busca da homolog com histórico | `.github/workflows`, scripts do pre-push |
| K-610 | Conferir a forma do comando do CronJob no pod e anotar | `docs/devops` |
| K-560 | Casos de limite da trava (cartão do tech-lead: o Jarvis troca o responsável ou o tech-lead assume) | `scripts/trava-versao-contratos.test.sh` |

### P12-7 front-notas-e-testes (react-frontend, front) — 4 cartões, só depois do lote dos 20
Conflita com K-658, K-756, K-662, K-684 (em fila: `notas.ts`, histograma).
| Cartão | Entregar | Arquivos |
|---|---|---|
| K-638 | Teste do seletor de histograma e do selo com parênteses aninhados | seletor de histograma, `Selo` |
| K-639 | Amostra insuficiente que sobra (`SeletorLocal.tsx:85`, `SerieLinhas`) | idem |
| K-640 | Teste de uma só medida no O5; `notas.ts:71` | `notas.ts` |
| K-602 | Siglas e textos dos outros painéis (conjunto grande; fatiar se passar de 1 sessão) | `tatico/notas.ts`, `operacional/notas.ts` |

### P12-8 front-sustentacao (react-frontend, front) — 3 cartões, só depois do grupo FE/FB
| Cartão | Entregar | Arquivos |
|---|---|---|
| K-562 | Linha "Sem sistema informado" no S12 (desenho `docs/ux/112-k501-sem-sistema.md`) | `CartaoS12`, `sustentacao.tsx` |
| K-579 | Mesma linha no O17 | idem |
| K-749 | Âncora reabre o cartão no mesmo hash, foco ao cartão aberto (WCAG 2.4.3), S1 sem mistura de unidades | `sustentacao.tsx` |

### P12-9 capacidade-e-pg (node-backend, back) — 2 cartões (abaixo do mínimo de 3; junte ao P12-2 se o autor tiver folga)
| Cartão | Entregar | Arquivos |
|---|---|---|
| K-666 | `parcialAte` preenchido quando a última coleta cai no fim do período, com teste | `packages/metricas/src/businessmap/apontamento/capacidade.ts` (K-668 B2 na mesma área: juntar a develop depois) |
| K-702 | Confirmar que a causa saiu no K-668 B1; se não, data fixa no CT-5 | `referencia-businessmap.pg` |

## 3. Ordem por cartões da base que fecham (e tempo até pronto)
| # | Pacote | Fecham | Quando começa |
|---|---|---|---|
| 1 | P12-1 qa-docs-e2e | 4 | já (e2e pesado, um por vez) |
| 2 | P12-5 front-textos-isolados | 4 | já, após conferir arquivos |
| 3 | P12-2 varredura-testes | 3 | já |
| 4 | P12-3 docs-arquitetura | 3 | já |
| 5 | P12-4 ux-docs | 3 | já (sem código; passa por `docs:check`) |
| 6 | P12-6 devops-trava | 3 | depois de K-700, K-745, K-699 |
| 7 | P12-7 front-notas-e-testes | 4 | depois do lote dos 20 |
| 8 | P12-8 front-sustentacao | 3 | depois de FE/FB |
| 9 | P12-9 capacidade-e-pg | 2 | já |

Total: 29 cartões em 9 pacotes (19 começam já: 4+4+3+3+3+2). Em 12h só os 6 que começam já entram; os pacotes 6 a 8 dependem de merge de outras branches. Os 79 não fecham até as 12h: 30 estão prontos, mas só 19 em pacote hoje; o resto é dependência ou dono.
