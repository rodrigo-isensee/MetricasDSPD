---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l1-env-e-docs
commit: e31d20818351e17c4e61296282fdc7bcd56aa0b3
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-18
---
# Review: 110-ship-to-production, lote 1 (E2.10)

Diff revisado: `git diff ab7c0dae..e31d2081` (só leitura), 5 arquivos, +168 −7: `.env.example`, `server/.env.example`, `docs/devops/110-env-exemplo-proposto.md` (novo), notas de uma linha em `docs/devops/105-implantacao-vm.md:3` e `docs/engineering/fluxo-homologacao.md:3`. Nenhum `.env` real aberto; os `.example` foram lidos por `git show`.

## Achados
- A1 (recomendado) .env.example:51 · ACELERATO_MYSQL_TLS_CERT_PEM documentada sem leitor neste head (git grep no e31d2081: zero ocorrências no server/); a própria proposta diz que entra no lote 2 com o código. Integrar o lote 2 antes ou no mesmo lote do lote 1.
- A2 (recomendado) docs/devops/105-implantacao-vm.md:3 · a nota cita a ADR 0033, que não existe na develop nem neste head (só no commit 92c36481 da branch docs/jarvis-2026-10-23). Integrar a ADR antes ou junto; o mesmo vale para docs/engineering/fluxo-homologacao.md:3.
- A3 (recomendado) server/.env.example:2 · "Todas opcionais, com padrão" contradiz DB_HOST e DB_CA_ARQUIVO (linhas 8 e 11), sem padrão e exigidas pelo docker-compose.prod.yml (.env.example:67); e a linha 1 diz "só o que é do server/", mas DB_* são do Compose. Separar as DB_* com o rótulo da raiz.

## Sondas

## Parecer
**Aprovado.** O lote faz o que a etapa E2.5 pede: as variáveis novas existem no código no head (`config.ts:35-68` para PORT, HOST, DSPD_MODO_MOCK, WORKER_FONTES e WORKER_INTERVALO_MS, com os padrões documentados iguais aos do esquema zod; `vm-preparar.ts:30` e `scripts/db-backup.sh:12` para DSPD_BACKUP_*; `docker-compose.prod.yml:25-66` para DB_*). As sete linhas de teste removidas do topo da raiz voltam idênticas na seção "SÓ DESENVOLVIMENTO", sem perda. Nenhum valor real de segredo: todas as novas ficam comentadas e sem valor; os valores não comentados são os de desenvolvimento que já existiam. `DSPD_MODO_MOCK` traz o aviso "nunca em produção", coerente com o pedido 060. As notas da VM e da homologação marcam os documentos como histórico, conforme a DECISÃO DO DONO P-110-1 (2026-11-18 10:03), sem reescrevê-los.

Os três achados são recomendados (nenhum é defeito com gatilho: linhas comentadas, falha de partida continua explícita). A1 e A2 são de ordem de integração; pela fila (`R-FLUXO`, `forge-check sobreposicao`), o lote 2 toca o mesmo `.env.example` com a linha idêntica, então integrá-lo antes resolve A1 sem conflito.

Prática e commit: um commit `docs(110): ...` em Conventional Commits, mensagem clara; tamanho por item (H1) fora do teto, sem código de aplicação (configuração de exemplo e documentação). Sem guarda mudada, sem mutante a declarar.

Verificadores: não há pipeline no GitDev ainda. Vale a medida do assistente (`fila360-ASSISTENTE-lotes-110.txt`): `docs:check` ok (1775 páginas, 70 métricas, 2 eventos) no e31d2081, nenhuma linha antiga sumida. Não rerrodei. Quando o CI do GitDev existir, ele deve conferir neste tipo de mudança: (1) `pnpm run docs:check`; (2) que todo nome em `.env.example` e `server/.env.example` é lido por `server/src`, `scripts/` ou um `docker-compose*.yml` (pegaria A1); (3) que toda variável do esquema de `config.ts` aparece no `.env.example` da raiz; (4) que nenhuma linha não comentada dos `.example` tem valor fora da lista de valores de desenvolvimento (varredura de segredos, por exemplo gitleaks); (5) que a ADR citada por número existe na árvore (pegaria A2).
