### Corrigido

- A entrada `criterios-ac` grava cada marca (D-7 e D-10) com a data de vigência declarada na própria entrada; a data do comando vale só para marca sem data própria (pedido 113, K-571).

### Ações do dono na base real depois da release 113

- Depois da release, rode `node --import tsx src/entradas/criterios-ac.ts` na pasta `server/`: grava as três marcas com as vigências 12/11, 24/11 e 24/11 (2026). A saída traz `vigenteDesdeSemDataPropria` e as referências gravadas; é idempotente (pedido 113, K-571).
