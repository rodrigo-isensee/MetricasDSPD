---
tipo: review
contrato: 1
pedido: 120-zerar-backlog
branch: chore/118-prepush-docs
commit: e3d3fcebd09c388d8c03acc5a9401f2647a328b5
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-28
---
# Review: 120-zerar-backlog, E1.169 (pre-push só de documentos, K-776)

Objeto: commit do dono `e3d3fcebd` sobre `bd47d2441` (develop), na branch `chore/118-prepush-docs`. Ele muda `.githooks/pre-push` (+31/-2) e `scripts/pre-push.test.sh` (+76/-2). A regra é a decisão do dono PRE-PUSH = a (pedido 118, 2026-11-27 21:17): pular lint e typecheck quando o envio só muda `docs/` ou arquivos `.md`, e incluir o K-776. O `.githooks/pre-push` é travado. Só o dono muda esse arquivo, então qualquer defeito nele viraria pedido ao dono com o diff sugerido. Não achei defeito.

## Parecer
**Aprovado.** Os três comportamentos pedidos estão no hook e têm teste:
- Envio com código roda lint e typecheck: casos 1, 2, 3 e 7.
- Envio misto roda lint e typecheck e recusa o erro: caso 6.
- Envio só de docs pula: casos 4 e 5.

## O que foi conferido
- **Alcance do envio:** para uma ref existente, o alcance vai de `remote_sha` até `local_sha`. Para uma ref nova, parte do merge-base com `origin/develop`. Ref nova sem merge-base deixa `so_docs=0` e roda o lint (caso 8). Toda ref com `local_sha` não zerado entra no alcance ou desliga o pulo, então nenhuma ref escapa da conta.
- **Critério "só docs":** os dois `git diff --quiet` exigem nenhuma mudança fora de `docs/` e `*.md` e alguma mudança no total. Erro do git (código maior que 1) desliga o pulo. Alcance vazio também desliga (caso 9: tag no próprio commit da develop). Renomear um `.ts` para `docs/*.md` conta como remoção do `.ts` e não pula (caso 7). Os pathspecs usam `:(top)`, então o resultado não depende da pasta de onde o push sai.
- **K-776:** a árvore só conta como suja com mudança em arquivo rastreado ou com arquivo novo nos padrões que o lint e o typecheck leem. Brief ou relatório não rastreado não transforma mais um erro de lint em simples aviso (caso 2). Um `.ts` novo continua sujando a árvore (caso 3).
- **Ordem:** o pulo vem depois de toda a política de refs (main, não fast-forward, nomes, uma branch por envio). Envio só de docs continua passando pela política inteira. O Siegard continua rodando depois.
- **Teste:** usa um repositório descartável com o hook real lido pela entrada padrão. O `PREPUSH_HOOK` deixa testar um hook proposto sem alterar o travado. Cada guarda nova tem um caso do ramo de falha que testa o comportamento, não o texto da fonte.
- **Regras invioláveis e segredos:** não se aplicam. O diff não tem cálculo, dado de pessoa nem credencial.

## Comandos (teste leve, ordem do dono de 27/11)
- `bash scripts/pre-push.test.sh` no head `e3d3fcebd` (worktree `/home/rodrigoisensee/MetricasDSPD-wt/prepush`): 10 de 10 `ok`, saída 0. Ao começar, a carga estava em 7,02. A memória disponível tinha medido 4,5 GB meio minuto antes, mas caiu para 2,7 GB no instante da execução. O teste é só bash e git num diretório temporário.
- `shellcheck .githooks/pre-push`: limpo. Em `scripts/pre-push.test.sh` sai um único aviso, SC2319 na linha 62, que já existia antes deste diff.
- CI: o projeto `protheus/metricas-dspd` não tem nenhum pipeline (`glab ci list --ref chore/118-prepush-docs`: "No pipelines available"). Não há CI para citar. A prova do comportamento é o teste acima.
