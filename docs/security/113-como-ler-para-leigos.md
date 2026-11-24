---
tipo: revisao-seguranca
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-aviso-fora-recorte
commit: 2b002d366a7bc2669ebf66c54e95e2040d447c92
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-23
---

# Review de segurança: 113-como-ler-para-leigos (E15.16, K-598 L1)

Escopo: diff `ce224f15..2b002d36` (24 arquivos), consulta Q4 versão 2 da leitura do Acelerato e o campo `foraDoRecorte` do estado de coleta.

## Gatilhos

Gatilhos: consulta nova à fonte externa (leitura do Acelerato), contrato de API novo (`foraDoRecorte`), dado pessoal (regra inviolável de allow-list), privilégio do papel `dspd_api`.

Conferência, item por item do brief:

- **Só leitura na origem.** Q4 continua `SELECT COUNT(*)` (`server/src/modulos/acelerato/sql.ts:84-88`); roda na mesma sessão `SET SESSION TRANSACTION READ ONLY` + `START TRANSACTION READ ONLY`, encerrada por ROLLBACK (`server/src/modulos/acelerato/cliente-mysql.ts:104-114`), sem mudança. Nenhuma escrita nova na origem.
- **Allow-list intacta.** Nenhuma coluna nova no SELECT; `categoria` entra só no WHERE e já é lida pela Q1 (não é coluna de pessoa). `listas-fechadas.ts` e `lgpd.ts` fora do diff. Nada de nome, e-mail, `usuarioKey`, título ou descrição.
- **Só contagem.** A Q4 devolve `n`; o coletor grava só número em `ctl_coleta_contagem` com a entidade nova `fora_recorte_incidente` (`server/src/modulos/acelerato/coletor.ts:318`); o aviso no stderr leva só o número (`server/src/entradas/coleta.ts:39`).
- **SQL parametrizado.** `<prefixos>` expande pela quantidade em `BINARY categoria LIKE CONCAT(?, '%')` (`sql.ts:122-126`, mesmo limite 1..5000 e recusa de lista vazia); os valores vão por placeholder em instrução preparada (`cliente-mysql.ts:101-102`); `%`, `_` e a barra do prefixo são escapados (`sql.ts:91`). Os prefixos vêm de `ref_dominio` (`natureza_prefixo`), escrito só pelo papel de referência, e a falta deles falha fechado (`coletor.ts:102-106`).
- **`foraDoRecorte` sem pessoa.** Esquema `.strict()` com só `chamados` (inteiro >= 0) e `medidoEm` (`packages/contratos/src/coletas.ts:61-68`); o repositório devolve só `lidos` e `finalizado_em` (`server/src/modulos/operacao/repositorio.ts:99-107`), consulta com `$1`/`$2`; BusinessMap devolve `null` sem consultar (domínios não se misturam). Teste T-F4 em `server/tests/coletas.test.ts` cobre a ausência de organização, equipe e pessoa.
- **`dspd_api` sem acesso novo.** Nenhuma migração nem `grants.ts` no diff; a API já lia `ctl_` do esquema do Acelerato (`server/src/plataforma/db/grants.ts:132-136`), e `ctl_coleta_contagem`/`ctl_coleta` não têm coluna de pessoa.
- **Segredos.** Nenhum no diff (busca por padrões de credencial nas linhas adicionadas: vazia); o mock usa valor fictício.

## Achados

- A1 (recomendado) server/src/modulos/acelerato/sql.ts:91 · O escape do LIKE supõe a barra como caractere de escape padrão; com NO_BACKSLASH_ESCAPES no servidor de origem o escape some. Hoje os 4 prefixos não têm % nem _; declarar ESCAPE explícito no modelo deixa a garantia independente do modo.

## Sondas

## Detalhe dos achados

**A1.** Evidência: `sql.ts:91` escapa com barra; `sql.ts:125` gera `LIKE CONCAT(?, '%')` sem cláusula `ESCAPE`. Caminho de ataque: nenhum realista; os prefixos vêm de tabela de referência interna escrita por papel próprio, e os valores atuais (`SSSC-I-`, `SSSC-I `, conforme `docs/architecture/fontes/acelerato-listas.md:161`) não têm curinga. O efeito seria só de exatidão da contagem se um prefixo futuro trouxer `_` ou `%` e o servidor estiver nesse modo. Severidade: informativa. Correção mínima: acrescentar `ESCAPE '\\'` (ou outro caractere fixo, coerente com `prefixoParaLike`) ao trecho gerado em `sql.ts:125` e ao texto versionado `docs/architecture/fontes/acelerato-mysql.sql`. Esforço: P. Dono: `node-backend`.

## Riscos aceitos e ferramentas

Nenhum risco aceito. Ferramentas de varredura de segredo, SAST e auditoria de dependências ausentes no PATH (lacuna registrada; não instaladas, `R-CUSTO`); revisão estática manual do diff. Suíte inteira: só no CI (não citada aqui, o CI deste head ainda não foi conferido); testes focados não rodados, carga da máquina acima de 4 durante toda a revisão.
