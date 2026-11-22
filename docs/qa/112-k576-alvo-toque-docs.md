---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k576-alvo-toque-docs
commit: 5ebe7e5339b36a1ab1b19fa78b8a739060cd878e
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-576, alvo de toque pela regra única (documentação de UX)

Escopo: o diff `origin/develop...5ebe7e53`, cinco arquivos de `docs/ux`: `059-aba-apontamento.md`, `063-aviso-registro-incompleto.md`, `design-system.md`, `figma/prototipos/design-system-1280.html` e `revisao-geral-usabilidade/02-propostas.md`. Só leitura, nenhum teste rodado (carga de 1 minuto em 4,19 e depois 8,54, acima do teto de 4; não há código nem teste na entrega). Nota de rastreio: o `Revisar-sha` do brief (`fec623bb`) é calculado sem os commits só de documentação; revisei o head `5ebe7e53`.

## Achados

- A1 (recomendado) docs/ux/dashboard-metricas/especificacao.md:1027 · Documentos de UX não vistos pelo K-576 ainda mandam 44 px por largura: este (1027 e 1219, "44×44 px em <768 px") e `sustentacao-no-operacional/especificacao.md` (117, 267, 325, 388, "44 px a 375"; `prototipo.html` 15 e 33, `max-width:767px`). Alinhar à regra única em cartão novo.
- A2 (recomendado) docs/ux/design-system.md:50 · A isenção diz "fica fora dos 44×44 px" e a ressalva K-443 diz isento "de qualquer tamanho mínimo"; sem ponteiro de toque o MOB-CA-2 pede 24 px. Dizer se o link em frase também está fora dos 24 px, e citar `data-link-em-frase` e `A11Y-13`.
- A3 (recomendado) docs/ux/preferencias-metricas/02-definicao.md:22 · "alvos >= 44 px no mobile" é por tipo de aparelho, não por ponteiro; é definição de discovery, de baixo risco. Trocar por "com ponteiro de toque (MOB-CA-1)" se o documento for tratado como vigente.

## Conferência pedida

1. Nenhum documento vigente manda 44 px por largura ou em 375 como regra. Varredura de `44 ?px`, `44×44`, `768`, `2,75`, `47.99` e "375" em `docs/ux` (`.md` e `.html`). Os cinco arquivos do diff estão alinhados: as frases novas citam `design-system.md` 1.4 (MOB-CA-1 e MOB-CA-2) e o protótipo `design-system-1280.html:67` diz "24px sem ponteiro de toque (MOB-CA-2); 44px com ponteiro de toque (MOB-CA-1)". A seção 1.4 existe (`design-system.md:45`) e a regra está na linha 50. **Resultado: confere para tudo o que a K-576 e a K-574 listaram; não confere sem ressalva**, porque restam os itens do A1 (especificações de 2026-10, ainda vigentes, sem marca de histórico; o README do dashboard diz "rev. 3", a especificação está na rev. 4) e do A3.
   - Fora da contagem, por serem registro histórico, revisão ou descrição do problema antigo: todos os `*revisao*.md`, `06-revisao-implementada.md`, `01-diagnostico.md`, `04-decisoes.md` (T2 é a regra nova), `110-k074-k075-fatias.md:37` (descreve a divergência; a linha 65 e a 142 já dão a regra nova), `112-k508-k510.md:86`, `112-k446-k504-revisao-ux.md:24`.
   - Protótipos HTML de 375 px (`design-system-375.html`, `dados-375.html`, `preferencias-*-375.html` e outros) têm `min-height:44px` e o título "Botões (alvo 44px)": são telas desenhadas para a largura de 375 com toque, não texto de regra; não reprovam. A linha 15 do `design-system-375.html` não é regra por largura.
2. A isenção do link em frase está escrita de modo testável: sim, por remissão correta. O `design-system.md:50` aponta para "a ressalva K-443 de `02-propostas.md` (MOB-CA-1, seção 8)"; a seção 8 existe (linha 217) e a ressalva tem o critério (pai `<p>`, `<li>` ou `<dd>` com texto da mesma frase; "na dúvida, vale o link sozinho"), três regras do que não é a mesma frase, a lista de componentes e a medição por `data-link-em-frase` com a estrutura conferida pelo `A11Y-13` (pai direto, `display: inline`, texto irmão não vazio). Falta só dizer, no próprio `design-system.md`, o nome do marcador e do teste, e o que vale sem ponteiro de toque (A2). Para um teste de aceite basta o `02-propostas.md`.

## Tabela critério, teste, resultado

| Critério                                                           | Teste                                                                                       | Resultado                                                  | Fronteira protegida |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------- |
| E1.523, nenhum documento vigente manda 44 px por largura ou em 375 | varredura por texto em `docs/ux` e leitura do contexto de cada achado                       | parcial: diff limpo; A1 e A3 abertos como recomendados     | n/a                 |
| E1.523, isenção do link em frase testável                          | leitura de `design-system.md:50` e `02-propostas.md` 217 a 243; conferência da seção citada | passa, com A2                                              | n/a                 |
| Documentos válidos                                                 | `forge-check docs`                                                                          | rc=0 (só o aviso da branch `forge/upgrade-0.47.14` sem PR) | n/a                 |

Vermelho antes do verde e mutação: não se aplicam (sem código nem teste novo).
