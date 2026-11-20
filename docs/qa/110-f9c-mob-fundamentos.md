---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-fundamentos-c
commit: 438c2c6
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - F9c do K-074, aviso de navegador e projetos móveis por @movel (E2.673)

Head `5478b57` do front (worktree `front-f9c`). Sem PR: a suíte inteira fica para o CI do PR; aqui rodaram só os quatro specs do brief, nos projetos `chromium` e `celular-chromium`, com `E2E_PORTA=4573 E2E_SEM_ALT=1`. O `pronto` não foi rodado.

## Critério -> teste -> resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| MOB-CA-23 (sem aviso com suporte) | `mob-aviso-navegador` 1º caso | aviso oculto no navegador atual | passa (chromium e celular) |
| MOB-CA-23 (aviso sem suporte) | `mob-aviso-navegador` 2º caso | condição do `@supports` trocada por função desconhecida | passa (chromium e celular) |
| MOB-CA-1, 2, 3, 24 | `mob-fundamentos-alvo-toque` | 44 px com toque, 24 px sem, campos 16 px, sem rolagem horizontal, 375 e 1280 | 8 passam por projeto |
| MOB-CA-5, 26 | `mob-fundamentos-altura-nota` | viewport baixo e alto, nota sem title, axe | 4 passam por projeto |
| A11Y-13 | `responsivo` (@movel) | alvos 44/24 px | 4 passam por projeto |
| RESP-01, RESP-05, A7, 048-03, M6 | `responsivo` (demais) | larguras 320 a 1920 | 17 passam (só chromium) |

Execução: 53 passed em 2,8 min (35 chromium + 18 celular-chromium), zero falha.

## Seleção por projeto
- `--project=chromium` sobre os 4 arquivos: `Total: 35 tests in 4 files`. Os 18 marcados @movel aparecem uma vez cada, sem duplicata (`sort | uniq -d` vazio na lista completa do projeto, 829 testes). Os testes @movel rodam no `chromium` por serem testes comuns, e o projeto móvel não duplica nada dentro do `chromium`.
- `--project=celular-chromium --list`: `Total: 18 tests in 4 files`; nenhuma linha sem `@movel` (contagem de linhas sem a marca: 0).

## Mutante (aviso)
Em `web/index.html`, remover o bloco `@supports not (...) { #aviso-navegador { display: block } }`: o 2º caso do spec cai (`expect(locator).toBeVisible() failed, element(s) not found`), 1 failed, 1 passed. Mutante complementar, trocar a condição do `@supports` por `color-mix-x`: o 1º caso cai (`toBeHidden() failed`). Os dois morreram; o arquivo foi restaurado (`git status` sem `web/index.html`).

## Axe com o aviso visível
Spec descartável (criada e apagada) forçando o aviso via a mesma troca de condição, `rodarAxe` com as tags WCAG 2.2 AA: `AXE {"bloqueantes":[],"informativas":[]}`. Zero violação, inclusive de contraste do aviso.

## Ressalvas
- O spec do aviso simula o navegador antigo trocando o HTML na rede; não prova o comportamento em navegador real sem `color-mix()`. É a técnica possível no Playwright e protege a regra do `@supports`.
- `celular-webkit`, `firefox` e `webkit` só existem na CI e não rodaram aqui.
- Aviso com `role="alert"` e `display:none` por padrão: leitor de tela anuncia só quando revelado; não testado com leitor real.

## Delta E2.695 (head 978584e)
Diff 5478b57..978584e: aviso reescrito (texto iOS 16.4, `#root` escondido no `@supports not`, aviso antes do app), MOB-CA-23 renomeado para MOB-CA-26, `mouse.wheel` trocado por `scrollBy`, e `@movel` tirado dos casos de alvo sem toque (A11Y-13 sem toque e MOB-CA-2).
- Rodada: 4 specs, `chromium` + `celular-chromium`, `--workers=1`, `E2E_PORTA=4573 E2E_SEM_ALT=1`: 42 passed, 1 failed (5,8 min). A falha foi `responsivo` A7 a 1024 px no chromium (não o RESP-01), sob carga; reexecutada isolada: 4 passed (26 s). Instável sob carga, não reproduz isolada; sem bug.
- Mutante: remover o bloco `#root { display: none }` do `@supports not` em `web/index.html`: o 2º caso de `mob-aviso-navegador` cai em `expect(#root).toBeHidden()` (1 failed, 1 passed). Morreu; arquivo restaurado com `git checkout`.
- WebKit: o binário do Playwright existe, mas `celular-webkit` (só com `CI=1`) em `mob-fundamentos-altura-nota` falhou nos 4 testes por bibliotecas do sistema ausentes (libwayland-server, libmanette, libenchant, libsecret, libhyphen, libGLESv2, libx264). Sem veredito: a prova do `scrollBy` no Safari fica com o assistente/CI.

## Delta E2.711 (head 438c2c6)
Diff 978584e..438c2c6: `@movel` de volta nos 4 casos com toque de `mob-fundamentos-alvo-toque`, texto do aviso com o Firefox ("o Chrome, o Edge ou o Firefox") em `web/index.html` e a asserção do spec ajustada.
- Rodada: 4 specs, `chromium` + `celular-chromium`, `--workers=1`, `E2E_PORTA=4573 E2E_SEM_ALT=1`: 47 passed (3,3 min), zero falha.
- Seleção: `chromium --list` = 35 testes, 12 @movel; `celular-chromium --list` = 12 testes, 12 @movel, nenhum sem a marca.
- Mutante: voltar o texto para "o Chrome ou o Edge" em `web/index.html`: o 2º caso de `mob-aviso-navegador` cai em `toContainText` (1 failed, 1 passed). Morreu; arquivo restaurado com `git checkout`.
- Pendência de prova: `celular-webkit` não roda nesta estação (só com `CI=1` e bibliotecas do sistema ausentes); fica com o CI/assistente.

Nenhum achado.

Nenhum achado.
