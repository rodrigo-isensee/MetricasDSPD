---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-compartilhar
commit: e0a5a38
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# QA da F13 do K-074: botão Compartilhar com a folha nativa (E2.678)

## Escopo
`CabecalhoPainel`: com `navigator.share` o botão vira "Compartilhar" e abre a folha nativa com a URL sem `mock`; sem a API, segue "Copiar link" e "Link copiado" por 5 s. Chromium, build `VITE_FONTE=mock`, porta 4391, sem semente alternativa, `hasTouch`, 375x667 e 1280x800. Não rodei o pronto nem a suíte inteira: fica para o CI do PR. O teste de componente (`componentes.test.tsx`) é do autor e não rodei.

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| MOB-CA-22: toque em Compartilhar chama a folha 1 vez, URL sem `mock`, com `cadencia` | compartilhar-f13 (375 e 1280) | `mock` na URL de entrada, removido na saída | aprovado (2/2) |
| Cancelar (AbortError) não mostra erro nem campo manual | compartilhar-f13 (375 e 1280) | rejeição da folha | aprovado (2/2) |
| Sem `navigator.share`: "Copiar link", "Link copiado", volta | compartilhar-f13 (375 e 1280) | `share` indefinido | aprovado (2/2) |
| axe sem violações bloqueantes (toque, 375 e 1280) | `rodarAxe` dentro dos 3 cenários | n/a | aprovado |
| Vizinhos do cabeçalho: ST-12c, IF-I11, PREF-12 | estados, intensivo-filtros, preferencias | link sem `mock`, com filtros | aprovado (3/3) |

## Conferência à mão (spec temporário `zz-qa-tmp.spec.ts`, apagado no fim)
A 375 px, `navigator.share` simulado, URL de entrada com `mock=sem-calibracao`:
- URL passada à folha: sem `mock`, com `cadencia=semanal`; 1 chamada; sem "Link copiado" após compartilhar. OK.
- Cancelar (AbortError): zero `alert`, zero "Link copiado". OK.
- Falha que não é AbortError (NotAllowedError): cai no clipboard, mostra "Link copiado", a área de transferência não tem `mock`. OK.
- "Link copiado" some em 5194 ms medidos (faixa aceita 3500 a 5600). OK.
- Sem `navigator.share`: Copiar link copia a URL com `cadencia`, sem `mock`. OK.

## Mutante
Mutação em `web/src/components/ui/CabecalhoPainel.tsx` (a linha que remove `mock` da URL trocada por comentário, ou seja, URL com `mock` passada à folha): "toque em Compartilhar abre a folha com a URL sem mock" caiu em 375 e 1280 (2 failed, 4 passed). Morreu. Arquivo restaurado; sem diff de código.

## Vermelho antes do verde
Não rodei `forge-testes --vermelho` (repositório do front, sem a ferramenta). A prova de que o teste da URL cai sem a regra é o mutante acima.

## Observação (não bloqueia)
O cenário de 5 s do spec só afirma o limite superior (volta em até 8 s). O limite inferior (não sumir antes de 5 s) foi conferido à mão (5194 ms), sem teste automático.

## Delta e0a5a38 (E2.692)
Escopo conferido contra o diff: Compartilhar só com `(pointer: coarse)`, aviso visível com campo manual focado e selecionado, botão Fechar. Chromium, `compartilhar-f13`, de dentro de `e2e/`.
- 2a rodada: 8 passed (41,9 s), incluindo 1280x800 sem toque (fica "Copiar link", sem botão Compartilhar) e folha mais clipboard falhando a 375 px (aviso, campo focado, axe sem bloqueantes, Fechar dispensa).
- 1a rodada (build frio): 6 passed, 2 failed (o "5 s" a 375 e o da folha com clipboard falhando, este com erro em `analyze()` do axe); repetidos sem alteração, passaram. Instabilidade reportada, sem causa isolada.
- Mutante: remover `window.matchMedia('(pointer: coarse)').matches` de `CabecalhoPainel.tsx`: "com navigator.share mas sem toque, fica Copiar link" caiu (1 failed, 7 passed; `toHaveCount(0)` do botão Compartilhar). Morreu; arquivo restaurado.
- À mão (375 px, toque; spec temporário apagado): campo focado com seleção 0..50 de 50 caracteres; Tab leva ao "Fechar"; Enter fecha o campo e o aviso. Depois de Fechar o foco cai no BODY, não volta ao botão Compartilhar.

## Achados
- A1 (recomendado) web/src/components/ui/CabecalhoPainel.tsx:148 · ao ativar Fechar o foco cai no body; devolver o foco ao botão Compartilhar (teclado, WCAG 2.4.3).
