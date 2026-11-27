---
tipo: revisao-seguranca
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-tipos-nome-real
commit: d845b39f210cf53263980fb645f7e8911181eaf9
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-27
---
# Review de segurança: tipos de card com o nome real (K-791; pedido 118, E6.327)

Código revisado: `a4aa2e28c..d845b39f2` (merge-base com a develop até o commit do review); o head `971acb21b` só soma `docs/reviews/113-tipos-nome-real.md`. Sem ameaça nova que peça modelo de ameaças próprio: a entrada nova é uma chave de configuração e um texto de configuração que já existia na base.

Gatilhos: configuração de ambiente (`.env.example:47`, `server/.env.example:3-4`, chave nova `BM_TIPOS_NOME_REAL`).

## Verificação

1. **Chave sem segredo, padrão desligado, valor inválido recusado na partida (A18).** `server/src/plataforma/config.ts:118` aceita só `ligado`/`desligado`, vazio ou ausente vira `desligado`; a mesma constante entra no coletor (`config.ts:127`) e no projetor (`config.ts:158`). A recusa sai por `validar` (`config.ts:160-165`) com o nome da variável e sem o valor. Os modelos (`.env.example:47`, `server/.env.example:4`) trazem só o nome, vazio ou com o padrão. Teste: `server/tests/projetor-tipos-nome-real.test.ts:61-67` (projetor); sonda local no coletor: ausente, `''` e `desligado` dão falso, `ligado` dá verdadeiro, `sim`, `LIGADO`, `true` e `1` dão "Configuração inválida (variáveis: BM_TIPOS_NOME_REAL)".
2. **Nome real é texto de configuração, sem dado de pessoa, com teto de 80.** A origem é o catálogo de tipos de card do BusinessMap, lido só por GET na sincronização de referência e cortado em 80 (`server/src/modulos/businessmap/referencia.ts:111`), gravado em `ref_tipo_card.nome varchar(80) NOT NULL` (`server/migrations/0018_bm_referencia_workflow_tipo_times.ts:39`). A projeção só copia esse nome para `dim_card.tipo` (`varchar(80)`) na categoria `produto` com a chave ligada (`server/src/modulos/businessmap/normalizador.ts:56,426`). Nenhum campo de pessoa, título ou descrição entra no caminho; a allow-list da coleta não muda.
3. **Entrada da API.** O filtro `tipo` da URL passa a aceitar qualquer slug, mas pelo `idSlug` (`^[a-z0-9][a-z0-9-]{0,59}$`, `server/src/modulos/metricas/schemas.ts:46`) e casa só em memória (`packages/metricas/src/businessmap/comum.ts`, `passaTipo`), sem SQL montado com ele. Id sem tipo na base não casa com card algum (sem enumeração útil: os tipos já são públicos nas opções). O schema do contrato limita o rótulo a 80 (`packages/contratos/src/filtros.ts:20`). O front não tem `dangerouslySetInnerHTML` nem `innerHTML` em `web/src` (o nome é texto escapado pelo framework).
4. **Nenhum grant muda.** `deploy/sql/9000_grants.sql` e as migrações estão fora do diff; o coletor já lia `ref_tipo_card` inteira (`9000_grants.sql:129`) e a API continua lendo `dim_card.tipo` pela coluna já concedida.
5. **Acelerato não tocado.** Nenhum arquivo do diff está no módulo, nas métricas ou no coletor do Acelerato; BusinessMap e Acelerato seguem separados.
6. **Segredos.** Varredura de segredos (com redação) nos 18 commits `a4aa2e28c..971acb21b`: nenhum achado.

Risco residual, sem caminho de ataque realista: o nome do tipo é escrito por quem administra o BusinessMap; quem o nomear com o nome de uma pessoa leva esse texto aos painéis. É configuração da ferramenta (WS1), não dado coletado de pessoa; fica como observação, sem achado.

## Suíte

Sem PR e sem CI ainda (o QA registra o mesmo em `docs/qa/113-tipos-nome-real.md`, revalidação E6.326): a suíte inteira fica para o CI do PR. Conferi o PQ local do QA naquele parecer e rodei os testes de abuso da chave: `projetor-tipos-nome-real`, `config-businessmap` e `normalizador-businessmap`, 3 arquivos e 113 testes passando.

## Riscos aceitos e ferramentas

Nenhum risco aceito. Ferramentas: varredura de segredos com redação (histórico da branch). Análise estática e auditoria de dependências não se aplicam a este diff (nenhuma dependência nova nos `package.json` tocados, só versão do pacote).
