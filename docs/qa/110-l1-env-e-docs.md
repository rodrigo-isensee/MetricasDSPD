---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l1-env-e-docs
commit: e31d20818351e17c4e61296282fdc7bcd56aa0b3
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---
# QA: 110-ship-to-production, lote 1 (exemplos de configuração e notas)

Diff lido: `git diff ab7c0dae..e31d2081` (5 arquivos: `.env.example`, `server/.env.example`, `docs/devops/105-implantacao-vm.md`, `docs/engineering/fluxo-homologacao.md`, `docs/devops/110-env-exemplo-proposto.md`). Nenhum `.env` real aberto; nenhum código de produção alterado.

## Achados
- A1 (recomendado) .env.example:51 · `ACELERATO_MYSQL_TLS_CERT_PEM` está documentada, mas neste head `server/src/modulos/acelerato/config.ts:14,31` só lê `_CERT_FILE`; a variável só vale com o lote 2. Mesclar o lote 2 junto ou antes, ou a chave vira letra morta.
- A2 (recomendado) server/.env.example:8 · `DB_HOST/DB_PORT/DB_NOME/DB_CA_ARQUIVO` são lidas só pelo `docker-compose.prod.yml`, não pelo código do server; o cabeçalho "só o que é do server/" induz a erro. Mover ou rotular como "Compose de produção".
- A3 (recomendado) docs/devops/110-env-exemplo-proposto.md:5 · Texto desatualizado: diz que `ACELERATO_MYSQL_TLS_CERT` entra no lote 2, mas a linha aplicada é `_TLS_CERT_PEM` e já está no lote 1. O bloco proposto também não traz a linha.

## Critério → teste → resultado
O pedido não traz `CA-n` para este lote (só mudança de exemplo e nota). Obrigações conferidas por leitura contra o código, sem teste automatizado possível hoje.

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Nenhuma linha antiga some dos `.env.example` (nada é perdido) | CT-01: `git diff` mostra 7 remoções, todas as linhas de teste reaparecem na seção "só desenvolvimento" | n/a | passou |
| PORT, HOST, DSPD_MODO_MOCK, WORKER_FONTES, WORKER_INTERVALO_MS existem com os mesmos padrões do código | CT-02: leitura de `config.ts:35-68` (3000, 0.0.0.0, `homologacao`, businessmap+acelerato, 15000 mín. 1000) | padrão e mínimo | passou |
| DSPD_BACKUP_DIR e DSPD_BACKUP_CONFIRMADO existem e o que a precedência diz confere | CT-03: `vm-preparar.ts:30` (CONFIRMADO vale mais que o arquivo) | n/a | passou |
| Nenhum segredo real nos exemplos | CT-04: leitura do diff; só valores `_dev` já existentes e linhas vazias | credencial | passou |
| Variáveis novas todas comentadas (partida não muda) | CT-05: todas as novas começam com `#` | n/a | passou |
| `PG_TESTE_URL` ativa em `server/.env.example` sem mudar de comportamento | CT-06: linha idêntica à da base; `scripts/test-pg.sh:6-12` ignora PG_TESTE_URL vinda só do `.env` | n/a | passou (herdado) |
| Notas de aposentadoria em 105 e fluxo-homologacao, sem apagar o conteúdo | CT-07: diff com +2 linhas cada, 0 remoções | n/a | passou |

## Cenários e resultado real
- Mutantes que sobreviveriam: o lote não tem lógica de guarda; não há código para mutar (`forge-mutante` não se aplica). O erro que passaria sem ninguém ver é o nome de variável com erro de digitação, ou o padrão divergir do código: nada o pega hoje, ver "CI futuro".
- Vermelho antes do verde: sem teste novo, não se aplica.
- Medida do assistente (fila360/fila363): `docs:check` ok (1775 páginas, 70 métricas, 2 eventos) no lote 1, citado e não repetido; lote 2 verde (63/63, tsc rc 0) fora deste parecer.
- `forge-check docs` na worktree, neste head: sai com erro em `docs/security/107-runs-on-proprio.md: sondas: sonda S4 com mais de 300 caracteres (R-SEGURANCA)`. Esse arquivo não está no diff do lote (0 ocorrências em `--name-only`); falha herdada da base, fora do domínio deste lote, mas o PQ de `forge-check docs` rc=0 não se cumpre por ela.
- Casos que faltam: nenhum bloqueante. Falta teste de aderência entre exemplo e código (abaixo).

## O que o CI deve conferir quando existir (ainda não há pipeline no GitDev)
1. Teste de aderência: extrair os nomes de variável de `config.ts` e de `process.env.*` em `server/src` e exigir que cada um conste em `.env.example` (ativa ou comentada), e que cada chave do exemplo exista no código, no compose ou em `scripts/`, com mínimo de itens afirmado (guarda de suíte vazia). Pega A1 e A2.
2. Padrões: comparar os valores comentados (PORT, HOST, WORKER_*) com os `.default()` do esquema.
3. Segredo: varredura do exemplo por valor não vazio fora da lista `_dev` conhecida.
4. `forge-check docs` limpo no head (corrigir o 107 na origem).
5. Ordem de merge: lote 2 não pode ficar para trás do lote 1 (A1).
