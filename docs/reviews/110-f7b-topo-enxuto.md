---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-topo-enxuto-b
commit: 22bd45eac2796c386f36dce4d82c88e3763c52cf
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Code review: F7b do K-074, avisos de contexto agrupados e "Entenda" vira "Detalhes da coleta" (E2.625)

Intervalo `d05d018...a1dfea8` do repositório do front. Um commit, `a1dfea8` `feat(web): avisos de contexto agrupados e Entenda vira Detalhes da coleta (K-074 F7b)`, 13 arquivos, +241 −35. Lido só com `git diff`, `git log` e `grep`. A referência é a linha F7 da seção 3 de `docs/ux/110-k074-k075-fatias.md` (linha 63), lida na worktree `k443-isencao-link`. A F7a (título e "Dados até", barra de ações) já está na `develop` (`6b5725f`); esta fatia cobre o resto da linha F7.

Ferramentas: não rodei `pnpm` (o brief não permite). Rodei os binários do repositório, só leitura, sobre os 13 arquivos do diff: `node_modules/.bin/prettier --check` deu "All matched files use Prettier code style!" (rc=0) e `node_modules/.bin/eslint` deu rc=0. Não rodei o vitest nem o Playwright. Não há PR nem CI do head para citar, então a suíte fica para o CI do PR.

## O que conferi

- **Escopo contra a linha F7.** Os avisos de contexto agora ficam num grupo "N avisos sobre estes dados", com singular e plural. A calibração continua alcançável: o "Saiba mais" leva a `/dados?fonte=ac#calibracao`. "Dados fictícios" (`AppShell.tsx:115`), falha de coleta (`FrescorFonte`) e "consolidado de N equipes/setores" (`BarraFiltros.tsx:342` e `347`, `FiltroEquipeBloco`, `FiltroSetorBloco`) ficam fora do grupo e não recolhem. "Entenda" virou "Detalhes da coleta" no texto, no `aria-label` e na linha de reserva do carregamento (`FrescorFonte.tsx:51`), então a altura reservada acompanha o texto novo (IR-001). Não sobrou "Entenda" em `web/src` nem em `e2e` fora dos testes que provam a ausência.
- **Critério.** O `AvisoCriterio` só é usado dentro do `CartaoMetrica` (`CartaoMetrica.tsx:426`). Não existe aviso de critério no cabeçalho para agrupar. Ele segue à vista no cartão, o que atende "critério continua alcançável". O ponto do autor procede.
- **Fontes nunca se misturam.** `AvisosDeContextoFontes` gera um item por fonte, cada um com o nome dela. Na Visão geral as duas fontes entram no mesmo botão como itens separados ("2 avisos"). Não há soma de dado. Os dois `useEstadoColeta` incondicionais não geram consulta nova: o `ProvedorCalibracao` (`CalibracaoDasFontes.tsx:14` e `15`) e a `PainelPagina` (`:72` e `73`) já assinam as duas chaves, e o cache é o mesmo.
- **Remoção do `FaixaCalibracaoFonte`.** Os três chamadores (`PainelPagina`, `BlocoResumo`, `VisaoGeralPage`) passaram ao componente novo, e o nome não aparece mais no código.
- **Acessibilidade.** O botão é `type="button"`, tem `aria-expanded` e `aria-controls` ligado por `useId`, e os ícones são decorativos (`Icone.tsx:40`, `aria-hidden`). O conteúdo recolhido usa `hidden`: o link "Saiba mais" sai da ordem de foco enquanto o grupo está fechado e volta quando abre. O botão tem `.alvo`, então recebe os 44 px no toque da F9a.
- **Testes.** `avisos-agrupados.test.tsx` cobre o plural e o singular, a ausência do botão sem itens, o abre e fecha com `aria-controls` e o `fixos` fora da contagem. Também cobre os CA-F7b-1, 2 e 3 na app renderizada. O CA-F7b-2 prova que a falha de coleta não fica dentro de `grupo-avisos`. O e2e roda os três CAs a 1280x800 e a 375x667, sem rolagem horizontal e com axe. Os testes antigos que liam a faixa por `toBeInTheDocument` (`calibracao.test.tsx`, `origem.test.tsx`) continuam válidos, porque o conteúdo recolhido segue no DOM. Em `secoes-coleta.test.tsx`, o teste abre o grupo antes de seguir o link. Nada mais quebra.
- **`integracao-real.spec.ts`.** Só troca o texto, e o autor não o rodou. O regex `/Detalhes da coleta/` acha o `aria-label` "Detalhes da coleta do BusinessMap" na diária, como antes achava "Entenda a coleta do BusinessMap". O teste de evidência `faixa-calibracao` (`integracao-real-evidencias.spec.ts:36`) só tira captura e não falha, mas a captura agora mostra o grupo fechado. Isso fica para a UX saber, não é defeito.
- **Regras invioláveis.** O diff não toca cálculo, dado de pessoa, credencial nem mistura de BusinessMap com Acelerato.
- **Tamanho.** São cerca de 100 linhas de produção, num comportamento só (agrupar e renomear o link, ambos da linha F7), dentro do H1.
- **Commit.** Segue Conventional Commits em português e cita a fatia.

## Conflito com a F9a

Não há conflito textual. A F9a (`feature/mob-fundamentos`, head `736f49f`, base `96fcdbf`) mexe na `VisaoGeralPage.tsx` só no `<Link>` de `REUNIOES`, nas linhas 344 a 350. A F7b mexe no import (linha 19) e no bloco de calibração (linha 250). As duas partem do mesmo blob da página (`9903856`) e os trechos ficam a quase 100 linhas um do outro, então o merge de três vias junta os dois sem conflito. Também não há conflito semântico. O spec da F9a mede todo `.alvo` visível em `/`. O botão novo é `inline-flex` com `.alvo` e chega aos 44 px no toque. O "Saiba mais" da faixa (`Calibracao.tsx:102`), que é link em frase, fica escondido com o grupo fechado e sai da medição. A ordem da seção 3 ("F7 → F9") não pede rebase de nenhuma das duas.

## Delta da volta única (E2.650, head `22bd45e`)

Li só `git show HEAD`: o commit `22bd45e`, `fix(web): F7b rotula o grupo de avisos, mostra 1 aviso direto e nomeia o destino de Detalhes da coleta`, com 9 arquivos, +111 −84. Rodei `node_modules/.bin/prettier --check` nos 9 arquivos, que deu "All matched files use Prettier code style!" (rc=0), e `node_modules/.bin/eslint`, que deu rc=0. Não rodei o vitest nem o Playwright, porque o brief não permite `pnpm`. Sem PR nem CI do head, a suíte fica para o CI do PR.

- **Meu A1 (recomendado da rodada 1): resolvido.** A prop `fixos` saiu do `GrupoAvisos` e não sobrou chamador em `web/src`. O comentário (`ContextoPainel.tsx:137` a `143`) agora diz que fictícios, falha e consolidado ficam fora do grupo e que `hidden` tira o conteúdo da árvore de acessibilidade.
- **A1 do QA (bloqueante): resolvido.** O CT-06/07 (`integracao-real.spec.ts:43` a `46`) não exige mais a faixa à vista sem abrir o grupo. Na Sustentação há uma fonte só, então a faixa aparece direto e a asserção de `status` vale sem clique.
- **Rótulo do botão.** Com 2 ou mais itens, o texto é "N avisos sobre estes dados: calibração do BusinessMap e calibração do Acelerato", montado com `ItemAviso.resumo`. O campo é obrigatório no tipo, e o único produtor (`useAvisoCalibracao`) o preenche com o nome da fonte. Cada fonte continua sendo um item, sem soma.
- **n = 1 direto.** `useState` e `useId` rodam antes dos retornos antecipados, então a ordem dos hooks não muda quando `n` muda. O botão agora só existe na Visão geral, o único chamador com dois domínios (`VisaoGeralPage.tsx:253`). `PainelPagina` e `BlocoResumo` passam um domínio só.
- **"Detalhes da coleta (página Dados)".** O `aria-label` "Detalhes da coleta (página Dados): <fonte>" começa com o texto visível, o que atende a WCAG 2.5.3. A linha de reserva do carregamento (`FrescorFonte.tsx:51`) acompanha o texto novo (IR-001). Não sobrou "Detalhes da coleta do" em `web/src` nem em `e2e`.
- **Testes que trocaram o botão pela faixa direta.** No cenário deles, não ficaram mais fracos. O CA-F7b-1 (app e e2e) e o `secoes-coleta` afirmam a faixa visível, o "Saiba mais" com `href` e a ausência do botão, que é o comportamento novo. O teste do `fixos` saiu junto com a prop, e o CA-F7b-2 segue provando que a falha fica fora do grupo. O caminho do botão (recolher, `aria-expanded`, `aria-controls`, rótulo com resumo) agora só tem o teste unitário do `GrupoAvisos`. Nenhum cenário do mock põe as duas fontes em calibração (`simulacao.ts:225`), então nem o app renderizado nem o e2e chegam ao botão. Isso não bloqueia, porque o unitário prova o comportamento (ver A3).
- **`carregando`.** A reserva só aparece com `n = 0` e uma fonte pendente, com `aria-hidden` e `invisible`. Isso evita o salto quando ainda não há nenhum aviso. Mas quando chega um aviso só, que é o caso real da Sustentação, a faixa inteira é mais alta que a reserva e o conteúdo ainda desce (ver A2).
- **Tamanho.** São cerca de 60 linhas de produção no delta, dentro do H1. O delta corrige a mesma fatia.

## Achados

- A2 (recomendado) web/src/components/ui/ContextoPainel.tsx:156 · a reserva tem a altura do botão, mas com 1 aviso o que aparece é a faixa inteira, mais alta, e o conteúdo ainda desce quando o estado chega. O comentário (linha 142) promete mais do que o código faz. Medir o CLS na Sustentação (ADR 0003) ou ajustar o comentário.
- A3 (recomendado) e2e/tests/integracao-real.spec.ts:46 · `if (count() > 0) click` lê a contagem sem esperar e, na Sustentação (uma fonte), nunca entra no ramo; o teste condicional passa dos dois jeitos. Trocar por `expect(grupo).toHaveCount(0)`, como no CA-F7b-1, e cobrir o botão de 2 avisos com um mock de duas fontes em calibração.
