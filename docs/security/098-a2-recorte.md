---
tipo: revisao-seguranca
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: feature/098-a2-recorte-todos-os-times
commit: da131a4392a5b3037b0d1da6a20eab75009891f3
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-19
---
# Review de segurança: 098, lote A2 (recorte do Acelerato com todos os times)

Escopo: diff `d6b64938..da131a43` (9 arquivos: dicionário `acelerato-dominio.json`, apoio do L9-c e a entrada dele, comentários em `coletor.ts` e `sql.ts`, a marca `098:recorte-todos-os-times` em `criterios-acelerato.ts` e três testes). Etapa E1.22.

## Gatilhos
Gatilhos: allow-list da fronteira do Acelerato (dado de pessoa e texto livre), sessão só leitura na origem, mudança de lista de recorte (T2.6, CA-8).

## Verificações
1. **Allow-list sem campo novo.** `server/src/modulos/acelerato/listas-fechadas.ts` (colunas lidas, coluna derivada `com_agente`, campos personalizados por nome exato) não muda no diff. A ampliação mexe só nos valores de `tipo_recorte`, `organizacao_recorte` e `equipe` do dicionário, que entram como parâmetros posicionais (`?`) no `WHERE` (`sql.ts:24`, `sql.ts:82`), nunca na lista de colunas. Nome, e-mail, `usuarioKey`, descrição e título seguem fora do `SELECT`; o `campos_sha256` e o `colunas_sha256` não mudam. As consultas do apoio (`apoio-l9c.ts` CONSULTA_A e CONSULTA_B) devolvem só contagens validadas por esquema fechado (coluna a mais falha fechado, teste existente "B com coluna a mais").
2. **Sessão só leitura.** `cliente-mysql.ts:104` e `:106` (`SET SESSION TRANSACTION READ ONLY` e `START TRANSACTION READ ONLY`) intocados; a entrada do apoio continua por `comSessaoMysql` e o teste "a entrada só lê" passou a exigir também `lerDominio` (`apoio-l9c.test.ts`), mantendo a proibição de pool do PostgreSQL, de escrita e de impressão de configuração. Nenhuma instrução nova de escrita nas consultas (o teste de estrutura barra `INSERT|UPDATE|DELETE|...`).
3. **Expansão de listas sem injeção.** O recorte do apoio deixa de ser constante e vem do arquivo versionado (`entradas/apoio-l9c.ts:12`), convertido por `Number`; vira só contagem de placeholders em `expandir` (`sql.ts:114-119`, tamanho inteiro de 1 a 5000, senão `RangeError`), e os valores vão como parâmetros. Lista vazia ou código não numérico falha fechado ou vira parâmetro inócuo; o arquivo é versionado e revisado, não entrada externa.
4. **Rótulos do dicionário sem nome de pessoa.** As 20 equipes e as 2 organizações novas são nomes de time, área, sistema ou projeto (ex.: SSSC, SEPR, SSVO, TI INFRAESTRUTURA, GOVERNANÇA DE TI, PROJETO NOVA ERA); GUPY e PAYTRACK são nomes de sistema pela regra do dono (decisão de 2026-11-12 15:27 no pedido). Nenhum rótulo é nome próprio de pessoa. Os marcadores REMOVER EQUIPE e 00. Geral ficaram fora (P-110-40), com teste (`dominio-acelerato-real.test.ts`).
5. **Mudança do recorte exige reconhecimento explícito.** O mecanismo não muda no diff: `recorte_sha256` está em `CHAVES_COMPARADAS` (`controle.ts:23`); sem `--reconhecer-mudanca` a coleta é recusada com `parametros-mudaram` antes de abrir conexão (`coletor.ts:212-214`); com ele, `exigirVersaoDasListas` (`controle.ts:84-98`) exige vigência nova em `ref_dominio` (senão `lista-sobrescrita`) e versão `056:ref-dominio:` na data (senão `reconhecimento-sem-versao`), e a coleta incremental vira releitura do recorte inteiro (`coletor.ts:219-224`). Como o hash cobre `campo|codigo|rotulo`, as 17 equipes e a organização 13 novas mudam o `recorte_sha256` e caem nesse caminho. A marca T2.6 `098:recorte-todos-os-times` está registrada (`criterios-acelerato.ts:78-83`).

Testes rodados localmente no head `da131a43` (só os da mudança e os do reconhecimento, sem a suíte): `apoio-l9c`, `dominio-acelerato-real`, `criterios-acelerato`, `acelerato-ca8-listas` e `acelerato-e10-recusa`: 5 arquivos, 72 testes, todos verdes. Os `.pg.test` (`acelerato-ca8-ref-sync`, `acelerato-e10-recusa`) e a suíte inteira ficam para o CI do PR.

## Detalhe dos achados
Sem achado bloqueante nem recomendado. Observação de contexto, sem caminho de ataque: o recorte passa a incluir equipes como SEGURANÇA DA INFORMAÇÃO e TI INFRAESTRUTURA, cujos chamados podem ter texto sensível; o risco é contido porque título, descrição e campos de pessoa não saem da origem (allow-list inalterada).

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas de varredura (varredura de segredos, SAST, auditoria de dependências) ausentes no PATH: lacuna registrada; a varredura do diff foi manual (sem segredo, e-mail ou credencial nos 9 arquivos). Aprovação condicionada ao CI do head verde no PR para a develop; o envio da branch não pôde ser conferido daqui (acesso ao remoto negado no ambiente do revisor).
