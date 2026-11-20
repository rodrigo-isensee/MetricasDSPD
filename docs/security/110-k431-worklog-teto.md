---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k431-worklog-teto
commit: 34166aed38c6f2a50b11ff25e15a871edb1b4ecf
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-20
---
# Review de segurança: 110, K-431 (teto de páginas do worklog e `ctl_coleta_contagem`), revalidação E2.550

Gatilhos: R-SEGURANCA (cliente da integração externa só de leitura; dado de pessoa e texto livre do worklog, regra do CLAUDE.md).

## Delta lido
Revalidação por delta (R-REVIEW): `forge-check parecer delta` sobre `0089d679..34166aed` (um commit, `git show HEAD`). Domínio: nenhum arquivo mudou; fora dele só `server/tests/apontamento-cliente.test.ts`, lido por ser a prova do controle CA-AP-11 (ADR 0025 item 1). Para conferir a troca, relidos `server/src/plataforma/http.ts:11`, `:228`, `:401-409` e `:457`. A rodada anterior (commit 0089d679, E2.463) fica no git.

## Troca no teste CA-AP-11 (E2.550)
- **`paginasLidas` só devolve um contador.** `http.ts:457` expõe `paginasLidas: () => paginasLidas`, leitura do `number` local da closure (`http.ts:228`): não chama `requisitar`, não toca rede, cabeçalho, `apikey`, `urlBase`, log nem corpo de resposta, e não devolve dado de pessoa. Por ser primitivo devolvido por valor, quem chama não zera nem altera o teto (o incremento só ocorre em `contarPagina`, `http.ts:407-408`, interno).
- **Lista do teste continua fechada.** `apontamento-cliente.test.ts:68-71`: `toEqual(['get', 'listarPaginas', 'paginasLidas'])` sobre `Object.keys(c).sort()` é igualdade exata (qualquer método novo reprova), e o laço novo nega `post`, `put`, `patch`, `delete` e `escrever` com `in` (alcança também o protótipo).
- **O caso novo prova que `paginasLidas` não gera pedido.** `apontamento-cliente.test.ts:72-83`: duas leituras do contador num servidor local deixam `s.pedidos` em 0; depois de um `get('/loggedTime')`, `s.pedidos` = 1, e duas leituras mais do contador não o mudam. O valor da contagem após o `get` não é afirmado aqui; essa prova já está em `server/tests/http.test.ts:460-470` (rodada anterior).
- Sem regressão: o commit não muda código de produção, configuração, dependência nem workflow.

## Achados anteriores
- A1 (recomendado, 77c60e41): corrigido em 0089d679 (`http.ts:418`), com teste (`http.test.ts:460-470`); segue fechado.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Suíte: não rodei nada (o brief veda o gerenciador de pacotes); o caso novo e a suíte completa ficam para o CI do PR. Ferramentas de varredura de segredo, SAST e dependências ausentes no PATH (lacuna registrada; o delta não muda dependência nem configuração). `.env` não foi lido.
