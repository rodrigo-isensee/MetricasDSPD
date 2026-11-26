# k565-1 - Voltar deixa o botão de filtro marcado com o valor que a URL já não tem
- Severidade: média
- Status: fechado em 3708ea77 (revalidação do QA de 2026-11-25)
- Responsável sugerido: react-frontend
- Ambiente: branch fix/113-k565-filtro-lento, commit 7edcdce0, chromium; igual em 9680140 (develop)

## Passos para reproduzir
1. Abrir `/operacional?cadencia=diaria`.
2. Marcar Equipe: Fluig e fechar o popover (Esc); a URL fica `equipe=fluig`.
3. Marcar Tipo de demanda: Melhoria e fechar (Esc); a URL fica `equipe=fluig&tipo=melhoria`.
4. Apertar Voltar do navegador.

## Resultado esperado
URL `equipe=fluig`, só o chip de Equipe, e o botão Tipo de demanda com "Todos".

## Resultado obtido
URL `equipe=fluig` e só o chip de Equipe, mas o botão mostra "Tipo de demanda: Melhoria" por mais de 60 s. Não depende de relógio falso nem de CPU lenta. A ação seguinte (Período: Últimas 4 semanas) levou `tipo=melhoria` de volta à URL (`equipe=fluig&periodo=4s&tipo=melhoria`).

## Evidência
`e2e/tests/filtro-maquina-lenta-k565.spec.ts` K565-04 (não commitado): falha no head e na base. O vitest "K-565: depois de mudar o filtro e apertar Voltar" passa, então o cenário de integração real com o `FiltroMulti` não está coberto.

## Fechamento
No head 3708ea77, K565-04 passa (5 passed no arquivo, 1 worker): depois de Voltar o botão Tipo de demanda volta a Todas e a ação seguinte não devolve tipo=melhoria.
