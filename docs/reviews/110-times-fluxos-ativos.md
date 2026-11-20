---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-times-fluxos-ativos
commit: cf237117f8188c8e7e9a5130097a58065fab9aa9
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: times só de workflows habilitados (pedido 110, E2.390)

Esta instância não escreveu a mudança. Lido: `git diff origin/develop...b2e11a94` (base `a80c3d5a`), só leitura, na worktree `times-ativos`. São 11 arquivos (+95/−14) num commit (`b2e11a94 feat(110): ...`). As referências são a DECISÃO DO DONO de 2026-11-19 20:08 (`docs/pedidos/110-ship-to-production.md:511`: só times de workflows habilitados, `is_enabled` guardado em `ref_workflow` com vigência, filtro em `lerTimesOpcoes`, histórico intacto) e a opção A de `docs/architecture/110-times-de-fluxos-ativos.md`.

## Parecer
**Reprovado** por A1 e A2. O resto da mudança segue a opção A.

- **Migração** (`0043_bm_ref_workflow_habilitado.ts`): é uma mudança só, `ADD COLUMN habilitado boolean NULL` com `down` (`DROP COLUMN`), e não reescreve nenhuma linha. O contador estático (546 → 547), o `checksums.json`, o `migracoes.ts` e o snapshot do esquema foram atualizados juntos. O GRANT de `dspd_api` em `ref_workflow` vale para a tabela inteira (`deploy/sql/9000_grants.sql:173`), então a API lê a coluna nova sem GRANT novo. A coluna não é de pessoa. **Numeração:** não colide com o bl1 do lote 2, porque `origin/feature/110-bl1-dim-sprint` só traz documentação (ADR 0035, plano, parecer) e a ADR 0035 não fixa número (`:36`). Colide, porém, com `origin/feature/098-b1-nomes-times`, que tem `server/migrations/0043_bm_nomes_times.ts` e não está na `develop` (A2).
- **Vigência** (`referencia.ts:165`): `habilitado` entra em `valores`, fora de `sem` e `auto`. A mudança é classificada como `rotulo`, fecha a vigência anterior e abre outra, sem marca T2.6. O teste `referencia-businessmap.test.ts:293` prova isso (`fechar.habilitado = true`, `linha.habilitado = false`, `metricasMarcadas = []`). Efeito esperado no primeiro `bm:ref-sync` depois da migração: as vigências estão com nulo e a API passa a trazer o valor, então **todo** workflow ganha vigência nova nesse dia, listada em `mudancas` como `rotulo`. Se algum workflow já tiver vigência aberta no mesmo dia, o `planejar` recusa o lote inteiro (`referencia.ts:247`). Vale avisar quem rodar a primeira coleta.
- **Coleta e diagnóstico:** `habilitadoDe` aceita 1/0 e true/false. Qualquer outra forma vira nulo, ou seja, não lido, sem palpite. `is_enabled` entra na allow-list do diagnóstico, sem campo de pessoa.
- **`is_enabled` não confirmado (risco):** o nome e a semântica vêm da documentação pública (`[INF]` no doc 110). Se o campo não vier com esse nome, ou vier sempre 1, `habilitado` fica nulo ou verdadeiro e o filtro não tira nada. A falha é aberta: o filtro não esvazia, mas também não cumpre a decisão, e nenhum erro aparece. **Como confirmar:** antes do merge, rodar o diagnóstico do BusinessMap (só GET, allow-list já com `is_enabled`) em `/boards/{id}/workflows` de um quadro que tenha um workflow sabidamente desabilitado, e conferir o 0. Depois do primeiro `bm:ref-sync`, rodar `SELECT habilitado, count(*) FROM dspd_bm.ref_workflow WHERE vigente_ate IS NULL GROUP BY 1`. Tudo nulo quer dizer que o campo não foi lido.
- **Filtro em `lerTimesOpcoes`** (`repositorio.ts:45`): `w.habilitado IS DISTINCT FROM false` trata o nulo como habilitado, e o time sem workflow ligado continua aparecendo, porque o `LEFT JOIN` dá nulo. Com dois workflows, um desabilitado e outro habilitado, o time fica e o rótulo vem do habilitado. Correto, e o teste pg cobre os cinco casos. É daí que vêm as opções do filtro na tela (`referencia/servico.ts:29`).
- **Filtro em `lerTimesAtivos`** (`repositorio.ts:17-23`): está fora da decisão, que pede só `lerTimesOpcoes`, e entra no cálculo (A1).
- **Pessoa e setores:** nenhuma coluna de pessoa lida ou gravada. Não existe `lerSetoresDoQuadro` no código. A função de setores, `lerSetoresBM` (`repositorio.ts:63`), está fora do diff, intocada.
- **Testes:** unitários de leitura e vigência, e pg dos dois leitores. O autor diz que o pg não rodou na máquina dele (pedido l.1433). A suíte fica com o CI do PR, que ainda não existe. Não rodei nada por restrição do brief (sem pnpm).
- **Tamanho:** cerca de 30 linhas de código fora testes e docs, um comportamento só, dentro do H1. A mensagem do commit segue Conventional Commits.
- **Ferramenta:** `forge-check docs`, citado nas provas do relatório.

## Delta da volta (E2.397, head cf237117)
Lido só o que `forge-check parecer delta` aponta (intervalo `b2e11a94..cf237117`, 10 arquivos no domínio; `git diff fb419ed2..cf237117`, só leitura). Não rodei teste (brief: sem pnpm); a suíte fica com o CI do PR. A1 a A4 da rodada anterior (repositorio.ts:22, 0043_*.ts:1, checksums.json:44, diagnostico-businessmap.test.ts:124) estão resolvidos e saem do bloco de achados.

**Aprovado.** Fica uma recomendação (A5) sobre a ordem de aplicação das migrações.
- **A1 resolvido** (`repositorio.ts:17-21`): `lerTimesAtivos` voltou a ler só `ref_time` (vigência aberta e `ativo`), sem os JOINs de workflow. O limite do O1 e o histórico ficam como antes. O filtro `w.habilitado IS DISTINCT FROM false` está só em `lerTimesOpcoes` (`:45`), como a decisão pede. O teste pg passou a exigir o time desabilitado em `lerTimesAtivos` (`opcoes-equipes-nome-setor.pg.test.ts:114`) e continua exigindo que ele não apareça nas opções (`:108`).
- **A2 resolvido** (`0044_bm_ref_workflow_habilitado.ts`): o arquivo só foi renomeado, com o mesmo conteúdo e o mesmo checksum. `checksums.json`, `migracoes.ts` e o comentário do contador acompanham a mudança. **A mudança no teste estático é aceitável** (`migracoes.estatico.test.ts:61`): a lista de reservados é explícita e só tem o 43, então qualquer outro buraco continua reprovando. Quando a 098 entrar com a 0043, o teste fica vermelho até alguém tirar o 43 da lista, e essa é a atualização consciente que se quer. O ponto que sobra é a ordem de aplicação (A5).
- **A3 resolvido**: existe `deploy/sql/0044_bm_ref_workflow_habilitado.sql`, e o `consolidado.sql` ganhou o `ALTER` e o `INSERT` de `pgmigrations` depois da 0042. O `9000_grants.sql` ficou igual, e está certo assim: o GRANT de `dspd_api` em `ref_workflow` vale para a tabela inteira (`:173`), e o `dspd_ref` grava pela linha (`:207`).
- **A4 resolvido** (`diagnostico-businessmap.test.ts:131-143`): `reduzir` recebe uma resposta com `is_enabled` 0 e 1 e com `email` e `username` ao lado. O teste prova que o valor fica e que os campos de pessoa saem, também do texto serializado. É um teste de comportamento, não de constante.
- **Tamanho e commit:** o delta de código é de cerca de 6 linhas, mais o renome. `cf237117 fix(110): ...` segue Conventional Commits.

## Achados
- A5 (recomendado) server/tests/migracoes.estatico.test.ts:61 · O runner usa checkOrder: true (migrar.ts:92). Se a 0044 for aplicada numa base persistente (homolog local ou implantação) antes da 0043 da 098, a 0043 recusa ("preceding already run"). Registrar no pedido: a 098 entra antes, ou renumera para 0045.
