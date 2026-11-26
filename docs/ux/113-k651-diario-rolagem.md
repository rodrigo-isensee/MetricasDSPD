---
pedido: 113-como-ler-para-leigos
---

# UX: tabela do dia a dia com 10 linhas visíveis (K-651, E18.360)

Ordem do dono de 26/11: no cartão "Como os apontamentos se distribuem dia a dia?" (aba Apontamento), a tabela (modo "Ver como tabela") mostra 10 linhas e o resto rola por dentro.

- Altura da região: legenda (2 rem) + cabeçalho (2,25 rem) = 4,25 rem, mais as linhas; legenda + cabeçalho + 10 linhas (`calc(4.25rem + 10 * (2.25rem + 1px))`); com mais de 10 linhas rola na vertical, com 10 ou menos não rola.
- Largura mínima: as 10 linhas valem a partir de cerca de 640 px de largura da região; abaixo disso a legenda quebra em duas linhas, ocupa mais que 2 rem e aparecem menos de 10 linhas.
- Cabeçalho fixo (`sticky top-0`) e primeira coluna (Pessoa) fixa à esquerda.
- Região rolável com `role="region"`, `tabindex="0"` (teclado: setas e Page Down) e rótulo "Tabela de ..., role para os lados e para baixo" para leitor de tela.
- Nenhum dado some: todas as linhas continuam no DOM. As outras tabelas mantêm a altura padrão do K-625 (28 rem ou 70% da tela).
- Limite técnico: linhas que quebram texto ficam mais altas que 2,25 rem, então podem aparecer menos de 10; a altura é uma estimativa por rem.

Documentação técnica: `RegiaoRolavel` e `TabelaDados` ganham a opção `linhasVisiveis` (opcional; sem ela nada muda). Não há pasta `docs/tecnica/` neste repositório; a descrição técnica fica nos comentários TSDoc dos dois componentes.
