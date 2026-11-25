### Mudanças de critério de cálculo

- O18 (2026-11-24, pedido 113, E18.35): só o bug ativo conta (descartado ou excluído deixa de marcar a entrega, como no O15; decisão 35b), e o bug ligado ao pai e a um relacionado vale o pai, o relacionado só sem pai e, entre iguais, o de menor id (decisão 36b). A janela de 30 dias não muda.

### Ações do dono na base real depois da release 113

- Reprojetar a `origem_bug` para a precedência do pai valer nos bugs já projetados (histórico não se sobrescreve; a projeção regrava a dimensão a partir do staging): no pod da homolog, `node --import tsx src/entradas/projetor-businessmap.ts --reconstruir`; na imagem compilada, `node dist/entradas/projetor-businessmap.js --reconstruir`.
