# 113-k594-f3-2 - Com o mock, o O3 perde o gráfico e deixa a coluna em branco

- Severidade: média
- Responsável sugerido: node-backend (pacote mock) e react-frontend (estado sem faixas)
- Ambiente: branch feature/113-o3-tela, head 7ac3c0cd, vitest (jsdom) com `MockFonteMetricas`

## Passos para reproduzir

1. `renderizarApp('/operacional?cadencia=semanal', new MockFonteMetricas({ latenciaMs: 0 }))`.
2. Abrir o cartão O3 (estado ok).

## Resultado esperado

Histograma por faixas (ou aviso de que as faixas não vieram).

## Resultado obtido

`o3-histograma` não existe: `@metricas-dspd/mock@0.5.0` não emite `faixasDias*`, `HistogramaO3` devolve `null` (`HistogramaO3.tsx:19`) e a coluna de 8/12 fica vazia, sem aviso. O mesmo vale para qualquer resposta de n >= 20 sem faixas. Os números grandes, a frase e a tabela seguem.

## Evidência

Teste descartável rodado nesta sessão: `{ histograma: false, P50/P85/P95: true }`. Nenhum e2e do repositório afirma o gráfico do O3, então nenhum quebra; o demo e os e2e em modo mock ficam sem o gráfico novo até o mock ganhar as faixas.
