# w2f5-01 - Âncora para outro cartão grande não abre o cartão (regressão do A1)
- Severidade: alta
- Responsável sugerido: react-frontend
- Ambiente: feature/118-w2-f5-sustentacao, head 14765d30 (562b04ce), vitest/jsdom

## Passos para reproduzir
1. Abrir `/operacional#t7` (cartão grande abre sozinho, `primeiro`).
2. Clicar num link para outra âncora de cartão grande da mesma página (`#o2`), cartão recolhido.

## Resultado esperado
O cartão O2 abre, rola e recebe o foco (K-715: link do Resumo não cai num "Recolhido.").

## Resultado obtido
O cartão continua recolhido. Em `AbrirPorHash`, `repetido` exige `anterior.current === destino` (o destino mudou) e `primeiro` só é verdadeiro na 1ª âncora tratada; a nova âncora cai em `!(primeiro || repetido)` e é ignorada. Na base 562b04ce^ o teste passa.

## Evidência
Teste do QA (passa na base, falha no head):

```tsx
it('K-715: ir de uma âncora de cartão grande para a de outro cartão grande abre o segundo', async () => {
  Element.prototype.scrollIntoView = vi.fn()
  render(
    <MemoryRouter initialEntries={['/operacional#t7']}>
      <ProvedorRecolhidos painel="operacional">
        <Link to="#o2">Ir ao O2</Link>
        <main>
          <Cartao codigo="T7" titulo="Itens maiores" />
          <Cartao codigo="O2" titulo="Cartao um" />
        </main>
      </ProvedorRecolhidos>
    </MemoryRouter>,
  )
  const u = userEvent.setup()
  expect(await screen.findByText('corpo T7')).toBeInTheDocument()
  expect(screen.queryByText('corpo O2')).toBeNull()
  await u.click(screen.getByRole('link', { name: 'Ir ao O2' }))
  expect(await screen.findByText('corpo O2')).toBeInTheDocument()
})
```

Sugestão: a regra "trocou só o search, hash igual" é a exceção; hash diferente do anterior deve tratar como chegada nova (`primeiro || hashMudou || repetido`).
