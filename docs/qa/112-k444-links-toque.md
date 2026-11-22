---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k444-links-toque
commit: e031c2bdd69404c80077b1e31a5607192b5f12dc
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# Parecer de QA - K-444, links sozinhos com 44 px no toque (E1.207)

Head `e031c2b` sobre `04a628e` (um commit, 28 arquivos). Critérios: cartão K-444 e F9 do plano de fatias (`110-k074-k075-fatias.md`, ressalva do `MOB-CA-1`: link sozinho 44 px; link em frase isento e marcado com `data-link-em-frase`). Sem PR: a suíte inteira fica para o CI do PR. Teste do autor lido depois do código, sem independência; as medições abaixo são minhas, fora do e2e.

## Critério, teste, resultado

| Critério                                                                                                                                                    | Teste                                                                             | Fronteira protegida                             | Resultado                                    |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------- |
| Links do rodapé (Ajuda, Regras de uso, Catálogo) com 44 px no toque                                                                                         | e2e `mob-links-toque-k444` caso 1; medição minha em /ajuda, /tatico, /operacional | altura e largura mínimas                        | passa; mutante M1 morre                      |
| Link da página não encontrada com 44 px                                                                                                                     | e2e caso 2; medição minha em /rota-inexistente                                    | altura mínima                                   | passa; M2 morre                              |
| Link em frase leva `data-link-em-frase`, em pai P/LI/DD, `display: inline`, texto irmão                                                                     | e2e caso 3 (A11Y-13)                                                              | estrutura do marcador; mínimo de 1 link marcado | passa (8 marcados em /ajuda); M3 e M4 morrem |
| Nenhum link sem marcador do conteúdo abaixo de 44 px no toque                                                                                               | e2e caso 4, só /ajuda                                                             | altura e largura                                | passa                                        |
| Links sozinhos em p com `alvo inline-flex items-center` (CartaoT1/T4, LegendaPercentis/Previsao, BlocoSustentacao, AvisoRegistroIncompleto, VisaoGeralPage) | vitest `toHaveClass` por componente                                               | classe no link sozinho                          | passa; M5, M6, M7 e M8 morrem                |
| Alvos por ponteiro (44 px com toque, 24 px sem) sem regressão                                                                                               | e2e `mob-fundamentos-alvo-toque` (/ e /metricas, 375 e 1280, com e sem toque)     | 24 e 44 px                                      | passa                                        |

## Execução

- e2e com 1 worker, `E2E_PORTA=4391 E2E_SEM_ALT=1`, projeto `chromium`, `mob-links-toque-k444` e `mob-fundamentos-alvo-toque`: `12 passed (16.0s)`.
- Navegador emulado 375x667 com toque (`any-pointer: coarse` verdadeiro), fora do e2e, build do head: /ajuda (86 links, 8 marcados), /tatico (17), /operacional (25) e /rota-inexistente (6). Nenhum link sem marcador abaixo de 44 px, exceto "Pular para o conteúdo" (24x16, link de pular, fora do escopo: ver Melhoria vista). axe (wcag2a, 2aa, 21a, 21aa, 22aa): zero violações nas quatro telas.
- 1280x800 sem toque (`any-pointer: coarse` falso), build da base `04a628e` contra o head, /ajuda, /tatico, /operacional, /preferencias e /rota-inexistente: mesma quantidade de links, mesmos x e largura; muda só a altura dos links e, com ela, a altura da página. axe: zero violações nas cinco telas. Diferenças de caixa:
  - rodapé (Ajuda, Regras de uso, Catálogo): altura 20 para 24 px nas cinco telas;
  - "Leia junto com Demanda × capacidade (T4)" e "Veja o lead time (T1)": 16 para 24 px; "Abrir a aba Sustentação" (faixa de alerta): 14 para 24 px;
  - altura total da página: /ajuda 8238 para 8242, /tatico 5233 para 5241, /operacional 3239 para 3251, /preferencias 2700 para 2704, /rota-inexistente 800 para 800.
    O desenho não ficou idêntico: os links sozinhos passam ao piso de 24 px de `.alvo` (`MOB-CA-2`, sem toque). É efeito previsto da F9 (o mínimo de 24 px sem toque), não regressão; a UX confere se aceita os 4 a 12 px de altura a mais.
- Mutantes, uma cópia por vez (`e2e` para M1 a M4, vitest com 2 workers para M5 a M8): todos mortos.
  - M1 `Rodape.tsx` sem `alvo` no link Ajuda: cai o caso 1 do e2e.
  - M2 `Erros.tsx` sem `alvo`: cai o caso 2.
  - M3 `AjudaPage.tsx` sem `data-link-em-frase` na Ancora: cai o caso 3.
  - M4 `data-link-em-frase` no link do rodapé: cai o caso 3.
  - M5 `CartaoT1.tsx` sem `inline-flex`: cai `tatico.test.tsx` (A1/A2/A3).
  - M6 `AvisoCriterio.tsx` sem `alvo`: cai o teste K-444 de `componentes.test.tsx`.
  - M7 `LegendaPercentis.tsx` sem `inline-flex`: cai o teste K-444 de `TermoDica.test.tsx`.
  - M8 `VisaoGeralPage.tsx` sem `alvo inline-flex items-center`: cai `preferencias.test.tsx` ("a Visão geral nunca é recortada…").
- Vermelho antes do verde: provado pelos mutantes acima (M1 a M8 revertem a implementação de cada teste novo); não rodei o commit só de testes sobre a base.
- Sem pronto e sem pg, como pedido.

## Achados

- A1 (recomendado) e2e/tests/mob-links-toque-k444.spec.ts:67 · o caso 4 mede os 44 px só em /ajuda; /tatico e /operacional (links em p com `inline-flex`) ficam só em `toHaveClass` no vitest, que não prova a altura real. Medi à mão em /tatico e /operacional (ok); a Visão geral (/) não medi no navegador, só vitest (M8); falta o e2e.
