---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-equipe-nome
commit: f3a6e5f908fde6ef38e3a3f97be785472027c535
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: equipe pelo nome e setor de cada equipe, lado do back (pedido 110, E2.269, review E2.273)

Branch `fix/110-equipe-nome` contra `develop`, diff `d6b64938..7e94b65d`: 6 arquivos, +94 e -6 linhas. Sem testes, são 43 linhas de código (repositório, serviço e contrato). Fica dentro do teto H1, com um comportamento só: a opção de equipe do filtro.

## Parecer
**Aprovado** no delta `f3a6e5f9` (ver "Delta da volta"). Na primeira rodada (`7e94b65d`), foi reprovado por um bloqueante só (A1): a versão dos pacotes não subiu. A lógica está correta. O que falta é o que permite publicar o contrato que o front precisa para ler `setorId`. A volta é pequena: versão 0.3.0 nos três pacotes e o fragmento do CHANGELOG. Não muda código.

## O que foi conferido
- **`lerTimesOpcoes` (`server/src/modulos/referencia/repositorio.ts:32-43`).**
  - Faz `LEFT JOIN` com a vigência atual de `ref_time_workflow` (`vigente_ate IS NULL AND situacao = 'time'`) e com `ref_workflow` vigente. As chaves batem com a 0018: `ref_workflow (quadro_id, workflow_id)` e `ref_time_workflow.time_id`.
  - O rótulo do workflow entra só quando o nome casa com `^Workflow [0-9]+$`, que é o nome provisório da 0019:11-12. Se o nome do workflow estiver vazio, o rótulo volta a ser o nome do time.
  - O SQL não usa interpolação de valor externo (só `${S.bm}`). Nenhuma coluna de pessoa é lida e `registrado_por` fica fora. O grant da API foi conferido em `grants.ts:43-44`.
  - `painel-real-f6.pg.test.ts:187` exercita a rota com o papel `dspd_api`. Um grant faltante em `ref_workflow` faria essa rota falhar.
- **`equipesDeTimes` (`server/src/modulos/referencia/servico.ts:50-59`).**
  - O id continua sendo `slug(nome gravado)`. É a mesma chave de `dim_card.equipe` e do filtro em `metricas/servico.ts:162`, que segue com `lerTimesAtivos`. Assim, URL e filtro salvo não mudam.
  - `setorId` é o slug do rótulo de `setor_quadro`, o mesmo id que `setoresPorSlug` gera. Front e back casam.
  - Quadro fora do dicionário (o 35, por exemplo) fica sem `setorId`. Não há inferência.
- **Contrato (`packages/contratos/src/referencia.ts:6-13`).** `opcaoEquipe` é `opcao.extend({ setorId: string.min(1).optional() }).strict()`. A mudança é aditiva e opcional, então o servidor antigo continua válido para o contrato novo.
- **Testes.**
  - `opcoes-equipes-nome-setor.test.ts` cobre três casos: rótulo legível com id estável e `setorId` (validado pelo schema), quadro sem setor, e a forma do SQL.
  - Os dois falsos de banco ajustados (`painel-real-f6.test.ts:75`, `qa-f6-painel.test.ts:58`) passaram a devolver o formato novo.
  - Não rodei nada: o brief proíbe `pnpm`. A suíte vale pela prova do autor (E2.269, "testes rc 0") e, depois, pelo CI do PR.
- **Regras invioláveis.** Nenhuma comparação entre times foi introduzida: o `setorId` só restringe a lista do filtro. Também não há mistura de domínios: tudo é BusinessMap.

## Versão e sequência de publicação (decisão do tech-lead)
- **Versão: 0.3.0** nos três pacotes (`contratos`, `metricas`, `mock`). Os três ficam com a mesma versão (K-429). O campo novo e opcional é aditivo, o que em 0.x pede subida de minor. O lote 3 do backlog, que estava previsto para 0.3.0, passa para a **0.4.0**. Pela ADR 0034:31, a estável sai da `homolog` quando a versão muda. Não é preciso rc.
- **Ordem:**
  1. Este item entra na `develop` com 0.3.0 e o fragmento do CHANGELOG, e é promovido à `homolog`. O `publish-homolog` publica `@metricas-dspd/*@0.3.0`.
  2. O front (`fix/110-equipe-nome-front`, `dc6dd4f`) fixa `@metricas-dspd/contratos`, `metricas` e `mock` em `0.3.0` em `web/package.json:24,36,37`. Em `cascataSetor.ts`, troca o `as OpcaoEquipe` local pelo tipo do contrato. Depois, entra e sobe para o ar.
  3. Só então a API 0.3.0 vai para produção.
- **Por que essa ordem:** o front com contrato 0.3.0 funciona contra a API 0.2.0, porque `setorId` está ausente e a cascata não restringe nada. O caminho inverso não funciona: o front 0.2.0 tem `.strict()` e rejeita `setorId` em `HttpFonteMetricas.ts:123`. A tela de filtros quebraria.
- **Janela na homolog:** entre a subida da API 0.3.0 na `homolog` (o passo 1, que também publica os pacotes) e o front fixado (passo 2), os filtros do fluxo falham no ambiente de homologação. Essa janela é aceita e fica curta: o front entra logo em seguida. Ela nunca pode existir em produção.

## Delta da volta (E2.280, `7e94b65d..f3a6e5f9`)
- **Delta lido:** `forge-check parecer delta docs/reviews/110-equipe-nome.md`. No domínio estão `changelog.d/fix-110-equipe-nome.md`, `packages/{contratos,metricas,mock}/package.json` e `server/tests/opcoes-equipes-nome-setor.pg.test.ts`. Não há mudança de código de produção.
- **A1 resolvido.** Os três pacotes passaram de `0.2.0` para `0.3.0`, com a mesma versão (K-429). Os consumidores internos usam `workspace:*` e não precisaram mudar. O fragmento `changelog.d/fix-110-equipe-nome.md` tem o nome da branch, usa a seção `Alterado`, que está na lista fechada, e cita o pedido.
- **A3 atendido pelo caso pg do QA** (`opcoes-equipes-nome-setor.pg.test.ts`). Ele roda no Postgres, com o papel `dspd_api`, o CASE do nome provisório, os joins de vigência (workflow fechado, situação `fora`), os filtros de ativo e vigente, o `DISTINCT ON` (o que confirma o comportamento descrito em A2), o `setorId` pelo `ref_dominio` e a ausência de setor fora do dicionário. O teste é do QA, e o seu aceite fica com ele.
- **Suíte:** não rodei nada, porque o brief proíbe `pnpm`. Ela vale pelo CI do PR.
- **Veredito do delta: aprovado.** Restam A2, A4 e A5, que são recomendados e não bloqueiam.

## Achados
- A2 (recomendado) server/src/modulos/referencia/repositorio.ts:34 · DISTINCT ON (t.nome) com ORDER BY tw.workflow_id: time com mais de um workflow vigente fica com o quadro, e portanto com o setor, do menor workflow_id. Hoje é 1:1 (0019, H-21 = A), mas a tela do 057 pode criar o caso. Vale registrar no comentário ou abrir cartão.
- A4 (recomendado) server/src/modulos/referencia/servico.ts:56 · Se o rótulo de um "Workflow N" for igual ao nome de outro time, o filtro mostra dois nomes iguais com ids diferentes. Sugestão: anexar o id ao rótulo repetido ou registrar como aceito.
- A5 (recomendado) server/src/modulos/referencia/repositorio.ts:29 · O rótulo é uma correção na leitura. A causa raiz são os 47 nomes provisórios em ref_time, que a 0019:11-12 manda corrigir por nova vigência "correcao". Abrir cartão para essa carga, que também alcança qualquer outro lugar que mostre ref_time.nome, e depois remover o CASE.
